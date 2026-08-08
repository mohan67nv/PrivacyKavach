// Webhook handler for WhatsApp consent responses
// This receives callbacks from Gupshup when user responds to consent bot

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { hashPhone } from "../_shared/phone_hash.ts";
import { createLogger } from "../_shared/logger.ts";
import { PostgresRateLimiter } from "../_shared/rate_limiter.ts";
import { verifyWebhookSignature } from "../_shared/webhook_hmac.ts";
import { parseJsonValue, ValidationError, validationErrorResponse } from "../_shared/validation.ts";
import { whatsappWebhookPayloadSchema } from "../_shared/schemas.ts";

const WEBHOOK_VERIFY_TOKEN = Deno.env.get("WEBHOOK_VERIFY_TOKEN")!;
const WEBHOOK_SECRET = Deno.env.get("WHATSAPP_WEBHOOK_SECRET");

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

            // The shared secret above proves the caller knows a static
            // value -- it doesn't prove this specific request body came
            // from the BSP unmodified. Require a real HMAC-SHA256
            // signature over the raw body too (WEBHOOK_SECRET doubles as
            // the HMAC key), so a valid shared secret with a missing or
            // wrong signature is still rejected.
            const { valid: signatureValid, rawBody } = await verifyWebhookSignature(req, WEBHOOK_SECRET!);
            if (!signatureValid) {
                return new Response(JSON.stringify({ error: "Invalid signature" }), {
                    status: 401,
                    headers: { "Content-Type": "application/json" },
                });
            }

            let rawPayload: unknown;
            try {
                rawPayload = JSON.parse(rawBody);
            } catch {
                return new Response(JSON.stringify({ error: "Request body is not valid JSON" }), {
                    status: 400,
                    headers: { "Content-Type": "application/json" },
                });
            }
            const payload = parseJsonValue(rawPayload, whatsappWebhookPayloadSchema);
            console.log("Webhook payload:", JSON.stringify(payload));

            // Gupshup webhook format
            const phone = payload.mobile || payload.source;
            const messageText = payload.text || payload.message?.text || "";
            const messageId = payload.messageId;

            if (!messageId) {
                return new Response(JSON.stringify({ error: "Missing provider event ID" }), {
                    status: 400,
                    headers: { "Content-Type": "application/json" },
                });
            }
            const providerTimestamp = extractProviderTimestamp(payload);
            if (providerTimestamp && Math.abs(Date.now() - providerTimestamp.getTime()) > 10 * 60 * 1000) {
                return new Response(JSON.stringify({ error: "Webhook is outside the replay window" }), {
                    status: 401,
                    headers: { "Content-Type": "application/json" },
                });
            }
            const payloadHash = await sha256Hex(rawBody);
            const { error: eventInsertError } = await supabase.from("inbound_webhook_events").insert({
                provider: "whatsapp",
                event_id: messageId,
                payload_sha256: payloadHash,
                provider_occurred_at: providerTimestamp?.toISOString() ?? null,
            });
            if (eventInsertError?.code === "23505") {
                return new Response(JSON.stringify({ status: "duplicate_ignored" }), {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                });
            }
            if (eventInsertError) throw eventInsertError;

            if (!phone || !messageText) {
                return new Response(JSON.stringify({ status: "ignored" }), {
                    status: 200,
                    headers: { "Content-Type": "application/json" },
                });
            }

            // Normalize phone number
            const normalizedPhone = phone.replace(/[^0-9]/g, "");

            // Rate limit per phone -- same fail-closed pattern used across
            // this codebase's other public/webhook-facing endpoints.
            const logger = createLogger(req);
            const rateLimiter = new PostgresRateLimiter(supabase, logger);
            const isAllowed = await rateLimiter.checkLimit(normalizedPhone, "whatsapp-webhook", 20, 600);
            if (!isAllowed) {
                return new Response(JSON.stringify({ status: "rate_limited" }), {
                    status: 429,
                    headers: { "Content-Type": "application/json", "Retry-After": "600" },
                });
            }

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
                console.log("No pending consent found for this phone");
                return new Response(
                    JSON.stringify({ status: "no_pending_consent" }),
                    {
                        status: 200,
                        headers: { "Content-Type": "application/json" },
                    }
                );
            }

            // Only known once a matching tenant record is found -- the hash is
            // salted per-tenant, so it can't be derived without a tenant_id.
            const phoneHash = await hashPhone(normalizedPhone, inventory.tenant_id);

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
                    // Sprint 12: this used to call process-erasure directly --
                    // a single keyword-matched WhatsApp reply ("delete", "no",
                    // "reject", etc. via .includes(), so even a substring match
                    // in an unrelated reply could trigger it) causing an
                    // immediate, real, permanent deletion with zero OTP
                    // verification and zero human review. That's exactly the
                    // "keyword-based intent parsing feeding directly toward
                    // rights fulfillment with no confirmed human-in-the-loop
                    // step" pattern PRODUCT_OS.md forbids. Now it only queues
                    // a rights request for the same human-approval gate every
                    // other channel goes through (see
                    // autonomous-compliance-agent and approve-rights-request).
                    await queueErasureForReview(supabase, inventory, normalizedPhone);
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

            await supabase.from("inbound_webhook_events").update({
                status: "processed",
                processed_at: new Date().toISOString(),
            }).eq("provider", "whatsapp").eq("event_id", messageId);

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
            if (error instanceof ValidationError) {
                return validationErrorResponse(error);
            }
            console.error("Webhook error:", error);
            return new Response(JSON.stringify({ error: String(error) }), {
                status: 500,
                headers: { "Content-Type": "application/json" },
            });
        }
    }

    return new Response("Method not allowed", { status: 405 });
});

function extractProviderTimestamp(payload: Record<string, unknown>): Date | null {
    const raw = payload.timestamp ?? payload.eventTime ?? payload.createdAt;
    if (typeof raw !== "string" && typeof raw !== "number") return null;
    const numeric = Number(raw);
    const date = Number.isFinite(numeric)
        ? new Date(numeric < 10_000_000_000 ? numeric * 1000 : numeric)
        : new Date(String(raw));
    return Number.isNaN(date.getTime()) ? null : date;
}

async function sha256Hex(value: string): Promise<string> {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
    return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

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

// Queue an erasure for human review rather than executing it directly.
// This channel has no OTP proof of the requester's identity beyond
// "replied to a consent message sent to this phone number" -- weaker
// than the OTP-verified web/WhatsApp-agent paths -- so it's flagged with
// source_channel: 'whatsapp_consent_reply' for reviewers to see and
// weigh accordingly. Either way, it always lands in the same
// approve-rights-request-gated queue; it can never execute on its own.
async function queueErasureForReview(
    supabase: any,
    inventory: { id: string; tenant_id: string; document_type?: string },
    phone: string
) {
    const { data: request, error } = await supabase
        .from("rights_requests")
        .insert({
            tenant_id: inventory.tenant_id,
            data_principal_phone: phone,
            right_type: "erasure",
            status: "verified",
            details: { source: "whatsapp_consent_reply", pii_inventory_id: inventory.id },
            source_channel: "whatsapp_consent_reply",
        })
        .select()
        .single();

    if (error || !request) {
        console.error("Failed to queue erasure for review:", error);
        return;
    }

    await supabase.from("compliance_events").insert({
        tenant_id: inventory.tenant_id,
        event_type: "RIGHTS_REQUEST_QUEUED_FOR_REVIEW",
        subject_type: "rights_requests",
        subject_id: request.id,
        payload: { source: "whatsapp_consent_reply", pii_inventory_id: inventory.id },
    });
}
