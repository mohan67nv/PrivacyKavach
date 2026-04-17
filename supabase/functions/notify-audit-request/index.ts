// Notify business of audit access request from Data Protection Board.
//
// This is triggered by Kavach staff (super_admin) after a regulator contacts
// Kavach directly (email/phone) and the request has been manually verified -- it is
// NOT a public self-service form, since there is no way to verify an anonymous
// caller's claim of being an actual Data Protection Board official.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { requireAuth } from "../_shared/auth.ts";

const GUPSHUP_API_URL = "https://api.gupshup.io/sm/api/v1/msg";
const GUPSHUP_API_KEY = Deno.env.get("GUPSHUP_API_KEY")!;
const WHATSAPP_BUSINESS_NUMBER = Deno.env.get("WHATSAPP_BUSINESS_NUMBER")!;

serve(async (req) => {
    try {
        const { role } = await requireAuth(req);
        if (role !== "super_admin") {
            return new Response(
                JSON.stringify({ error: "Forbidden" }),
                { status: 403, headers: { "Content-Type": "application/json" } }
            );
        }

        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        const {
            tenant_id,
            request_type,
            requester_name,
            requester_organization,
            documents_requested,
            deadline,
            reference_number,
        } = await req.json();

        if (!tenant_id) {
            return new Response(
                JSON.stringify({ error: "Missing tenant_id" }),
                { status: 400, headers: { "Content-Type": "application/json" } }
            );
        }

        // Get tenant info
        const { data: tenant, error: tenantError } = await supabase
            .from("tenants")
            .select("business_name, primary_phone, primary_email")
            .eq("id", tenant_id)
            .single();

        if (tenantError || !tenant) {
            return new Response(
                JSON.stringify({ error: "Tenant not found" }),
                { status: 404, headers: { "Content-Type": "application/json" } }
            );
        }

        // Get owner profile
        const { data: owner } = await supabase
            .from("profiles")
            .select("phone, full_name, fcm_token")
            .eq("tenant_id", tenant_id)
            .in("role", ["enterprise_owner", "solo_owner"])
            .single();

        // Create audit access request record
        const { data: auditRequest, error: auditError } = await supabase
            .from("audit_access_requests")
            .insert({
                tenant_id,
                requester_name,
                requester_organization: requester_organization || "Data Protection Board",
                documents_requested: documents_requested || ["all_pii_inventory"],
                deadline,
                reference_number,
                status: "pending",
            })
            .select()
            .single();

        if (auditError) {
            console.error("Failed to create audit request:", auditError);
        }

        // Send WhatsApp notification to owner
        const notifyPhone = owner?.phone || tenant.primary_phone;

        const message = `🚨 *Audit Access Request*

Dear ${owner?.full_name || "Business Owner"},

You have received an official audit access request:

📋 Reference: ${reference_number || "N/A"}
🏛️ From: ${requester_organization || "Data Protection Board"}
👤 Requester: ${requester_name}
📅 Deadline: ${deadline || "Not specified"}

*Action Required:*
Please review and respond within 48 hours.

Open Kavach app to review → ${Deno.env.get("NEXT_PUBLIC_APP_URL") || "https://kavach.app"}/audit/${auditRequest?.id}

Reply:
1️⃣ APPROVE - Grant access
2️⃣ REVIEW - Need more info
3️⃣ DENY - Reject request`;

        // Send via Gupshup
        if (notifyPhone && GUPSHUP_API_KEY) {
            const formData = new URLSearchParams();
            formData.append("channel", "whatsapp");
            formData.append("source", WHATSAPP_BUSINESS_NUMBER);
            formData.append("destination", notifyPhone);
            formData.append(
                "message",
                JSON.stringify({ type: "text", text: message })
            );
            formData.append("src.name", "Kavach");

            try {
                await fetch(GUPSHUP_API_URL, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                        apikey: GUPSHUP_API_KEY,
                    },
                    body: formData,
                });
            } catch (e) {
                console.error("WhatsApp notification failed:", e);
            }
        }

        // Create consent log entry for audit trail
        await supabase.from("consent_logs").insert({
            tenant_id,
            data_principal_phone_hash: "system_audit",
            action: "audit_request_received",
            actor_role: "regulator",
            device_info: {
                reference_number,
                requester_organization,
                requester_name,
            },
        });

        // Send push notification if FCM token available
        if (owner?.fcm_token) {
            // TODO: Send FCM push notification
        }

        return new Response(
            JSON.stringify({
                success: true,
                audit_request_id: auditRequest?.id,
                message: "Audit notification sent successfully",
            }),
            { headers: { "Content-Type": "application/json" } }
        );
    } catch (error) {
        console.error("Audit notification error:", error);
        return new Response(JSON.stringify({ error: String(error) }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
        });
    }
});
