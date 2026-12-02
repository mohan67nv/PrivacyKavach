// Follow this setup guide to integrate the Deno language server with your editor:
// https://deno.land/manual/getting_started/setup_your_environment
// This enables autocomplete, go to definition, etc.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { requireAuth } from "../_shared/auth.ts";
import { hashPhone } from "../_shared/phone_hash.ts";
import { buildConsentRequestMessage } from "../_shared/consent_templates.ts";

const GUPSHUP_API_URL = "https://api.gupshup.io/sm/api/v1/msg";
const GUPSHUP_API_KEY = Deno.env.get("GUPSHUP_API_KEY")!;
const WHATSAPP_BUSINESS_NUMBER = Deno.env.get("WHATSAPP_BUSINESS_NUMBER")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

serve(async (req) => {
    try {
        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        const {
            pii_inventory_id,
            tenant_id: requestedTenantId,
            customer_phone,
            guardian_phone,       // DPDP §17: phone of parent/guardian for minors
            language = "hi",
        } = await req.json();

        // Trusted caller: either an internal service-role call (e.g. after upload),
        // or an authenticated dashboard/CA user acting on their own tenant.
        const authHeader = req.headers.get('Authorization') || '';
        const isInternalCall = authHeader.replace('Bearer ', '') === SERVICE_ROLE_KEY;

        let tenant_id: string;
        if (isInternalCall) {
            if (!requestedTenantId) {
                return new Response(JSON.stringify({ error: "Missing tenant_id" }), {
                    status: 400,
                    headers: { "Content-Type": "application/json" },
                });
            }
            tenant_id = requestedTenantId;
        } else {
            const auth = await requireAuth(req);
            tenant_id = auth.tenant_id;
        }

        // Confirm the target inventory row actually belongs to this tenant before
        // doing anything -- closes the cross-tenant "rebind to arbitrary phone" gap.
        const { data: ownedInventory } = await supabase
            .from("pii_inventory")
            .select("id")
            .eq("id", pii_inventory_id)
            .eq("tenant_id", tenant_id)
            .maybeSingle();

        if (!ownedInventory) {
            return new Response(JSON.stringify({ error: "Inventory record not found for this tenant" }), {
                status: 404,
                headers: { "Content-Type": "application/json" },
            });
        }

        // Get tenant details
        const { data: tenant, error: tenantError } = await supabase
            .from("tenants")
            .select("business_name, industry")
            .eq("id", tenant_id)
            .single();

        if (tenantError || !tenant) {
            return new Response(JSON.stringify({ error: "Tenant not found" }), {
                status: 404,
                headers: { "Content-Type": "application/json" },
            });
        }

        // Get inventory details
        const { data: inventory, error: inventoryError } = await supabase
            .from("pii_inventory")
            .select("document_type, data_principal_phone")
            .eq("id", pii_inventory_id)
            .single();

        if (inventoryError || !inventory) {
            return new Response(JSON.stringify({ error: "Inventory not found" }), {
                status: 404,
                headers: { "Content-Type": "application/json" },
            });
        }

        // Determine phone to send to
        // If guardian_phone is provided (minor), send to guardian instead
        const isMinorConsent = !!guardian_phone;
        const phone = guardian_phone || customer_phone || inventory.data_principal_phone;

        if (!phone) {
            return new Response(
                JSON.stringify({ error: "No phone number available" }),
                {
                    status: 400,
                    headers: { "Content-Type": "application/json" },
                }
            );
        }

        const fullMessage = buildConsentRequestMessage({
            language,
            documentType: inventory.document_type,
            businessName: tenant.business_name,
            isMinorConsent,
        });

        // Send via Gupshup
        const formData = new URLSearchParams();
        formData.append("channel", "whatsapp");
        formData.append("source", WHATSAPP_BUSINESS_NUMBER);
        formData.append("destination", phone);
        formData.append(
            "message",
            JSON.stringify({ type: "text", text: fullMessage })
        );
        formData.append("src.name", "Kavach");

        const response = await fetch(GUPSHUP_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                apikey: GUPSHUP_API_KEY,
            },
            body: formData,
        });

        const responseData = await response.json();

        // Update inventory with consent requested
        await supabase
            .from("pii_inventory")
            .update({
                consent_status: "pending",
                consent_requested_at: new Date().toISOString(),
                data_principal_phone: phone,
            })
            .eq("id", pii_inventory_id);

        // Create consent log. Checking the error here matters: a bug in
        // the hash-chain/compliance-event triggers on this exact insert
        // (fixed in 20260803000000_sprint_8_fix_consent_logs_insert_bugs.sql)
        // previously made every one of these inserts fail silently --
        // the WhatsApp message still sent and this endpoint still
        // reported success, but the audit-trail row was never written.
        const phoneHash = await hashPhone(phone, tenant_id);
        const { error: consentLogError } = await supabase.from("consent_logs").insert({
            tenant_id,
            pii_inventory_id,
            data_principal_phone_hash: phoneHash,
            action: "consent_requested",
            consent_method: "whatsapp",
            language_code: language,
            guardian_phone: isMinorConsent ? phone : null,
            is_guardian_consent: isMinorConsent,
        });
        if (consentLogError) {
            console.error("Failed to write consent_logs audit row:", consentLogError);
        }

        return new Response(
            JSON.stringify({
                success: true,
                message_id: responseData.messageId,
            }),
            {
                headers: { "Content-Type": "application/json" },
            }
        );
    } catch (error) {
        console.error("Error:", error);
        return new Response(JSON.stringify({ error: String(error) }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
        });
    }
});
