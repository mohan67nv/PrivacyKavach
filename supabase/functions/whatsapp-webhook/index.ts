// Webhook handler for WhatsApp consent responses
// This receives callbacks from Gupshup when user responds to consent bot

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const WEBHOOK_VERIFY_TOKEN = Deno.env.get("WEBHOOK_VERIFY_TOKEN")!;
const WEBHOOK_SECRET = Deno.env.get("WHATSAPP_WEBHOOK_SECRET");
const HASH_SALT = Deno.env.get("HASH_SALT") || "kavach-default-salt";

serve(async (req) => {
    const supabase = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Handle webhook verification (GET request)
    if (req.method === "GET") {
        const url = new URL(req.url);
        const mode = url.searchParams.get("hub.mode");
        const token = url.searchParams.get("hub.verify_token");
        const challenge = url.searchParams.get("hub.challenge");

        if (mode === "subscribe" && token === WEBHOOK_VERIFY_TOKEN) {
            return new Response(challenge, { status: 200 });
        }
        return new Response("Forbidden", { status: 403 });
    }

    // Handle incoming messages (POST request)
    if (req.method === "POST") {
        try {
            const providedSecret = req.headers.get("x-webhook-secret") || new URL(req.url).searchParams.get("secret");
            if (!WEBHOOK_SECRET || providedSecret !== WEBHOOK_SECRET) {
                return new Response(JSON.stringify({ error: "Unauthorized" }), {
                    status: 401,
                    headers: { "Content-Type": "application/json" },
                });
            }

            const payload = await req.json();
            console.log("Webhook payload:", JSON.stringify(payload));

            // Gupshup webhook format
            const phone = payload.mobile || payload.source;
            const messageText = payload.text || payload.message?.text || "";
            const messageId = payload.messageId;

            if (!phone || !messageText) {
                return new Response(JSON.stringify({ status: "ignored" }), {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                });
            }

            // Normalize phone number
            const normalizedPhone = phone.replace(/[^0-9]/g, "");
            const phoneHash = await hashPhone(normalizedPhone);

            // Parse user response
            const response = parseConsentResponse(messageText);

            if (!response) {
                return new Response(
                    JSON.stringify({ status: "unrecognized_response" }),
                    {
                        status: 200,
                        headers: { "Content-Type": "application/json" },
                    }
                );
            }

            // Find pending consent for this phone
            const { data: inventory, error: inventoryError } = await supabase
                .from("pii_inventory")
                .select("id, tenant_id, document_type")
                .eq("data_principal_phone", normalizedPhone)
                .eq("consent_status", "pending")
                .order("consent_requested_at", { ascending: false })
                .limit(1)
                .maybeSingle();

            if (inventoryError || !inventory) {
                console.log("No pending consent found for phone:", phoneHash);
                return new Response(
                    JSON.stringify({ status: "no_pending_consent" }),
                    {
                        status: 200,
                        headers: { "Content-Type": "application/json" },
                    }
                );
            }

            // Process the consent response
            let consentStatus: string;
            let action: string;

            switch (response.type) {
                case "agree":
                    consentStatus = "granted";
                    action = "consent_granted";
                    break;
                case "deny":
                    consentStatus = "denied";
                    action = "consent_denied";
                    break;
                case "delete":
                    consentStatus = "revoked";
                    action = "consent_withdrawn";
                    // Trigger erasure
                    await triggerErasure(supabase, inventory.id, inventory.tenant_id);
                    break;
                default:
                    consentStatus = "pending";
                    action = "consent_requested";
            }

            // Update inventory
            await supabase
                .from("pii_inventory")
                .update({
                    consent_status: consentStatus,
                    consent_responded_at: new Date().toISOString(),
                })
                .eq("id", inventory.id);

            // Create consent log
            await supabase.from("consent_logs").insert({
                tenant_id: inventory.tenant_id,
                pii_inventory_id: inventory.id,
                data_principal_phone_hash: phoneHash,
                action: action,
                consent_method: "whatsapp",
                device_info: { message_id: messageId },
            });

            // Increment consent count if granted
            if (consentStatus === "granted") {
                await supabase.rpc("increment_consent_count", {
                    p_tenant_id: inventory.tenant_id,
                });
            }

            // Recalculate compliance score
            await supabase.rpc("calculate_compliance_score", {
                p_tenant_id: inventory.tenant_id,
            });

            return new Response(
                JSON.stringify({
                    status: "processed",
                    consent_status: consentStatus,
                    inventory_id: inventory.id,
                }),
                {
                    headers: { "Content-Type": "application/json" },
                }
            );
        } catch (error) {
            console.error("Webhook error:", error);
            return new Response(JSON.stringify({ error: String(error) }), {
                status: 500,
                headers: { "Content-Type": "application/json" },
            });
        }
    }

    return new Response("Method not allowed", { status: 405 });
});

// Parse user's consent response
function parseConsentResponse(
    text: string
): { type: "agree" | "deny" | "delete" | "info" } | null {
    const normalized = text.toLowerCase().trim();

    // Check for agreement
    const agreePatterns = [
        "1",
        "agree",
        "yes",
        "हां",
        "सहमत",
        "ಒಪ್ಪುತ್ತೇನೆ",
        "ஒப்புக்கொள்கிறேன்",
        "అంగీకరిస్తున్నాను",
        "accept",
        "ok",
        "confirm",
    ];

    // Check for details/info
    const infoPatterns = ["2", "details", "विवरण", "info", "more"];

    // Check for delete/deny
    const deletePatterns = [
        "3",
        "delete",
        "remove",
        "हटाएं",
        "deny",
        "reject",
        "no",
        "नहीं",
        "erase",
    ];

    for (const pattern of agreePatterns) {
        if (normalized.includes(pattern)) {
            return { type: "agree" };
        }
    }

    for (const pattern of infoPatterns) {
        if (normalized.includes(pattern)) {
            return { type: "info" };
        }
    }

    for (const pattern of deletePatterns) {
        if (normalized.includes(pattern)) {
            return { type: "delete" };
        }
    }

    return null;
}

// Trigger data erasure
async function triggerErasure(
    supabase: any,
    inventoryId: string,
    tenantId: string
) {
    await supabase.functions.invoke("process-erasure", {
        body: {
            pii_inventory_id: inventoryId,
            tenant_id: tenantId,
        },
    });
}

async function hashPhone(phone: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(phone + HASH_SALT);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
}
