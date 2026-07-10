// Sprint 8 Story 2: bulk consent send.
//
// Accepts a list of pii_inventory rows already owned by the caller's
// tenant and enqueues one consent-request job per recipient into
// delivery_queues (queue_name = 'consent_notification'). Does NOT send
// any WhatsApp message or write to consent_logs itself -- that's
// consent-notification-worker's job, running off a cron tick. This
// function's entire job is to return fast: no network calls, no
// per-tenant hash-chain lock contention, regardless of how many
// recipients are in the request (tested for a 1,200-recipient batch).
//
// pii_inventory-based, not a raw phone-number list, deliberately: it
// reuses trigger-consent-bot's existing ownership model (a pii_inventory
// row already belongs to the tenant, already has a document_type and
// data_principal_phone) instead of accepting arbitrary phone numbers
// with no ownership check.
//
// Scope note: unlike trigger-consent-bot, this endpoint does not accept
// a per-recipient guardian_phone override -- bulk sends use whatever
// phone is already on the pii_inventory row. A batch containing minors
// needing guardian consent should go through the existing single-send
// path per recipient. Logged as a known limitation, not silently
// dropped.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { requireAuth } from "../_shared/auth.ts";
import { createLogger } from "../_shared/logger.ts";
import { PostgresRateLimiter } from "../_shared/rate_limiter.ts";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const MAX_RECIPIENTS_PER_BATCH = 5000;
// Per-tenant abuse guard: a real school-scale send is a rare, deliberate
// action, not something a tenant does dozens of times an hour.
const MAX_BATCHES_PER_HOUR = 10;

serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    const logger = createLogger(req);

    try {
        const auth = await requireAuth(req);
        const tenant_id = auth.tenant_id;

        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        const rateLimiter = new PostgresRateLimiter(supabase, logger);
        const allowed = await rateLimiter.checkLimit(
            tenant_id,
            "bulk-consent-send",
            MAX_BATCHES_PER_HOUR,
            3600
        );
        if (!allowed) {
            return new Response(JSON.stringify({ error: "Too many bulk sends in the last hour. Try again later." }), {
                status: 429,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        const { pii_inventory_ids, language = "en" } = await req.json();

        if (!Array.isArray(pii_inventory_ids) || pii_inventory_ids.length === 0) {
            return new Response(JSON.stringify({ error: "pii_inventory_ids must be a non-empty array" }), {
                status: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }
        if (pii_inventory_ids.length > MAX_RECIPIENTS_PER_BATCH) {
            return new Response(JSON.stringify({ error: `Cannot send to more than ${MAX_RECIPIENTS_PER_BATCH} recipients in one batch` }), {
                status: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        // Bulk ownership check: every requested row must belong to this
        // tenant. Anything not returned here is either not found or not
        // owned -- reported back rather than silently dropped.
        const { data: ownedRows, error: ownedError } = await supabase
            .from("pii_inventory")
            .select("id, document_type, data_principal_phone")
            .eq("tenant_id", tenant_id)
            .in("id", pii_inventory_ids);

        if (ownedError) throw ownedError;

        const ownedIds = new Set((ownedRows || []).map((r: any) => r.id));
        const rejectedIds = pii_inventory_ids.filter((id: string) => !ownedIds.has(id));
        const sendable = (ownedRows || []).filter((r: any) => !!r.data_principal_phone);
        const noPhoneIds = (ownedRows || []).filter((r: any) => !r.data_principal_phone).map((r: any) => r.id);

        if (sendable.length === 0) {
            return new Response(JSON.stringify({
                error: "No sendable recipients (all rejected: not owned by tenant, or missing a phone number)",
                rejected_ids: rejectedIds,
                no_phone_ids: noPhoneIds,
            }), {
                status: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        const { data: batch, error: batchError } = await supabase
            .from("consent_send_batches")
            .insert({
                tenant_id,
                requested_by: auth.user_id,
                channel: "whatsapp",
                language_code: language,
                total_recipients: sendable.length,
                status: "queued",
            })
            .select("id")
            .single();

        if (batchError) throw batchError;

        const jobs = sendable.map((row: any) => ({
            queue_name: "consent_notification",
            tenant_id,
            batch_id: batch.id,
            payload: {
                pii_inventory_id: row.id,
                phone: row.data_principal_phone,
                document_type: row.document_type,
                language,
            },
            status: "pending",
        }));

        // Single multi-row INSERT for the whole batch -- one round trip
        // regardless of recipient count.
        const { error: enqueueError } = await supabase.from("delivery_queues").insert(jobs);
        if (enqueueError) throw enqueueError;

        // Single multi-row UPDATE to mark all sendable inventory rows as
        // having a consent request in flight.
        await supabase
            .from("pii_inventory")
            .update({ consent_status: "pending", consent_requested_at: new Date().toISOString() })
            .in("id", sendable.map((r: any) => r.id));

        logger.info("bulk_consent_send_queued", {
            tenant_id,
            batch_id: batch.id,
            queued: sendable.length,
            rejected: rejectedIds.length,
            no_phone: noPhoneIds.length,
        });

        return new Response(JSON.stringify({
            success: true,
            batch_id: batch.id,
            queued: sendable.length,
            rejected_ids: rejectedIds,
            no_phone_ids: noPhoneIds,
        }), {
            status: 202,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    } catch (error: any) {
        logger.error("bulk_consent_send_error", error);
        const status = error?.name === "UnauthorizedError" ? 401 : 500;
        return new Response(JSON.stringify({ error: error.message || String(error) }), {
            status,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});
