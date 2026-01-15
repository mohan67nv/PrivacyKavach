// Process data erasure requests (DPDP Section 11 - Right to Erasure)

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { S3Client, DeleteObjectCommand } from "https://esm.sh/@aws-sdk/client-s3";

const HASH_SALT = Deno.env.get("HASH_SALT") || "kavach-default-salt";

serve(async (req) => {
    try {
        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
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

        const { pii_inventory_id, tenant_id, reason } = await req.json();

        if (!pii_inventory_id || !tenant_id) {
            return new Response(
                JSON.stringify({ error: "Missing required fields" }),
                {
                    status: 400,
                    headers: { "Content-Type": "application/json" },
                }
            );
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
                {
                    status: 404,
                    headers: { "Content-Type": "application/json" },
                }
            );
        }

        // Check if already deleted
        if (inventory.deleted_at) {
            return new Response(
                JSON.stringify({ error: "Already deleted" }),
                {
                    status: 400,
                    headers: { "Content-Type": "application/json" },
                }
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
            ? await hashPhone(inventory.data_principal_phone)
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

        return new Response(
            JSON.stringify({
                success: true,
                message: "Data erased successfully",
                certificate_id: certificateId,
            }),
            {
                headers: { "Content-Type": "application/json" },
            }
        );
    } catch (error) {
        console.error("Erasure error:", error);
        return new Response(JSON.stringify({ error: String(error) }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
        });
    }
});

async function hashPhone(phone: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(phone + HASH_SALT);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
}
