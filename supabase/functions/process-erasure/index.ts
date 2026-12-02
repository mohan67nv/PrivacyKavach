// Process data erasure requests (DPDP Section 11 - Right to Erasure)
//
// Trust model: this function has two legitimate callers.
// 1. Internal service-to-service calls (e.g. whatsapp-webhook's triggerErasure),
//    which present the real service-role key and have already resolved
//    pii_inventory_id/tenant_id via their own trusted DB lookup.
// 2. External calls from a data principal who completed OTP verification via
//    submit-rights-request -> verify-rights-request, presenting the resulting
//    rights_request_id. tenant_id is derived from that verified row server-side,
//    never trusted from the request body.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { S3Client, DeleteObjectCommand } from "https://esm.sh/@aws-sdk/client-s3";
import { hashPhone } from "../_shared/phone_hash.ts";
import { parseJsonBody, ValidationError, validationErrorResponse } from "../_shared/validation.ts";
import { processErasureSchema } from "../_shared/schemas.ts";

const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            SERVICE_ROLE_KEY
        );

        // Initialize R2/S3 client
        const s3Client = new S3Client({
            region: "auto",
            endpoint: Deno.env.get("R2_ENDPOINT")!,
            credentials: {
                accessKeyId: Deno.env.get("R2_ACCESS_KEY")!,
                secretAccessKey: Deno.env.get("R2_SECRET_KEY")!,
            },
        });

        const bucket = Deno.env.get("R2_BUCKET")!;

        const body: any = await parseJsonBody(req, processErasureSchema);

        const authHeader = req.headers.get('Authorization') || '';
        const bearerToken = authHeader.replace('Bearer ', '');
        const isInternalCall = bearerToken === SERVICE_ROLE_KEY;

        let pii_inventory_id: string;
        let tenant_id: string;
        let reason: string | undefined;
        let fulfilledRightsRequestId: string | null = null;

        if (isInternalCall) {
            // Trusted internal caller (e.g. whatsapp-webhook) already resolved these.
            if (!body.pii_inventory_id || !body.tenant_id) {
                return new Response(
                    JSON.stringify({ error: "Missing required fields: pii_inventory_id, tenant_id required for internal calls" }),
                    { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
                );
            }
            pii_inventory_id = body.pii_inventory_id;
            tenant_id = body.tenant_id;
            reason = body.reason;
        } else {
            // External caller: require proof of a completed OTP verification.
            if (!body.rights_request_id || !body.pii_inventory_id) {
                return new Response(
                    JSON.stringify({ error: "Missing required fields: rights_request_id, pii_inventory_id required for external calls" }),
                    { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
                );
            }
            const rights_request_id = body.rights_request_id;
            const requestedInventoryId = body.pii_inventory_id;

            const { data: rightsRequest, error: rrError } = await supabase
                .from("rights_requests")
                .select("id, tenant_id, data_principal_phone, right_type, status")
                .eq("id", rights_request_id)
                .eq("status", "verified")
                .eq("right_type", "erasure")
                .single();

            if (rrError || !rightsRequest) {
                return new Response(
                    JSON.stringify({ error: "No verified erasure request found for this id" }),
                    { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
                );
            }

            // Confirm the target inventory row actually belongs to this verified principal + tenant.
            const { data: ownedInventory } = await supabase
                .from("pii_inventory")
                .select("id")
                .eq("id", requestedInventoryId)
                .eq("tenant_id", rightsRequest.tenant_id)
                .eq("data_principal_phone", rightsRequest.data_principal_phone)
                .maybeSingle();

            if (!ownedInventory) {
                return new Response(
                    JSON.stringify({ error: "Inventory record does not belong to the verified requester" }),
                    { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
                );
            }

            pii_inventory_id = requestedInventoryId;
            tenant_id = rightsRequest.tenant_id;
            reason = "Data principal exercised right to erasure";
            fulfilledRightsRequestId = rightsRequest.id;
        }

        // Get inventory record
        const { data: inventory, error: inventoryError } = await supabase
            .from("pii_inventory")
            .select("*")
            .eq("id", pii_inventory_id)
            .eq("tenant_id", tenant_id)
            .single();

        if (inventoryError || !inventory) {
            return new Response(
                JSON.stringify({ error: "Inventory not found" }),
                { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        // Check if already deleted
        if (inventory.deleted_at) {
            return new Response(
                JSON.stringify({ error: "Already deleted" }),
                { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
        }

        // Delete from R2
        try {
            await s3Client.send(
                new DeleteObjectCommand({
                    Bucket: bucket,
                    Key: inventory.s3_key,
                })
            );
            console.log(`Deleted from R2: ${inventory.s3_key}`);
        } catch (s3Error) {
            console.error("R2 deletion error:", s3Error);
            // Log but don't fail - file might not exist
        }

        // Mark as deleted in database
        await supabase
            .from("pii_inventory")
            .update({
                deleted_at: new Date().toISOString(),
                consent_status: "revoked",
                updated_at: new Date().toISOString(),
            })
            .eq("id", pii_inventory_id);

        // Create consent log for erasure
        const phoneHash = inventory.data_principal_phone
            ? await hashPhone(inventory.data_principal_phone, tenant_id)
            : "unknown";

        await supabase.from("consent_logs").insert({
            tenant_id,
            pii_inventory_id,
            data_principal_phone_hash: phoneHash,
            action: "erasure_completed",
            consent_method: "automated",
            device_info: { reason: reason || "User requested deletion" },
        });

        // Recalculate compliance score
        await supabase.rpc("calculate_compliance_score", {
            p_tenant_id: tenant_id,
        });

        // Generate erasure certificate (could trigger PDF generation)
        const certificateId = crypto.randomUUID();
        await supabase.from("compliance_reports").insert({
            tenant_id,
            report_type: "erasure_certificate",
            report_data: {
                pii_inventory_id,
                document_type: inventory.document_type,
                file_hash: inventory.file_hash_sha256,
                deleted_at: new Date().toISOString(),
                certificate_id: certificateId,
            },
        });

        // If this fulfilled a verified rights request, close it out.
        if (fulfilledRightsRequestId) {
            await supabase
                .from("rights_requests")
                .update({ status: "completed", resolved_at: new Date().toISOString() })
                .eq("id", fulfilledRightsRequestId);
        }

        return new Response(
            JSON.stringify({
                success: true,
                message: "Data erased successfully",
                certificate_id: certificateId,
            }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    } catch (error) {
        if (error instanceof ValidationError) {
            return validationErrorResponse(error, corsHeaders);
        }
        console.error("Erasure error:", error);
        return new Response(JSON.stringify({ error: String(error) }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});
