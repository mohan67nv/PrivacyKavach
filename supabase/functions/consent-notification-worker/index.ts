// Sprint 8 Story 2: bulk consent batching -- the worker half.
//
// Cron-invoked (CRON_SECRET header, same pattern as
// compute-daily-trend-snapshot). Each run:
//   1. Claims a batch of pending 'consent_notification' jobs via
//      claim_delivery_jobs() (FOR UPDATE SKIP LOCKED -- safe against
//      overlapping cron invocations, unlike queue-consumer/index.ts's
//      plain SELECT+UPDATE claim).
//   2. Sends WhatsApp for each job CONCURRENTLY, in small chunks -- this
//      is the network-bound work, and none of it touches consent_logs or
//      holds any DB lock while it's happening.
//   3. Inserts every successful send's consent_logs row in ONE multi-row
//      INSERT for the whole claimed batch. The hash-chain trigger still
//      fires once per row (BEFORE ROW, unavoidable and correct for a
//      tamper-evident chain), but now back-to-back inside one statement
//      with zero network latency between lock acquisitions -- instead of
//      once per separate HTTP request the way trigger-consent-bot does
//      it. This is the actual "batch inserts instead of serializing
//      one-by-one" the story asks for.
//   4. Updates delivery_queues job status (completed / retry with
//      backoff / dead-lettered) and rolls up consent_send_batches
//      counters so the dashboard can show real progress.
//
// Run repeatedly (every 1 minute, matching the existing pgmq/audit-ledger
// cron precedent in 20260707_pgmq_ledger.sql) until the queue drains.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { createLogger } from "../_shared/logger.ts";
import { hashPhone } from "../_shared/phone_hash.ts";
import { buildConsentRequestMessage } from "../_shared/consent_templates.ts";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GUPSHUP_API_URL = "https://api.gupshup.io/sm/api/v1/msg";
const GUPSHUP_API_KEY = Deno.env.get("GUPSHUP_API_KEY")!;
const WHATSAPP_BUSINESS_NUMBER = Deno.env.get("WHATSAPP_BUSINESS_NUMBER")!;

const BATCH_SIZE = 50;
const SEND_CONCURRENCY = 10;
const MAX_RETRIES = 5;
// Exponential backoff intervals in minutes, same scale as
// queue-consumer/index.ts's existing convention.
const BACKOFF_MINUTES = [1, 5, 15, 60, 240];

async function sendWhatsapp(phone: string, message: string): Promise<{ ok: boolean; error?: string }> {
    try {
        const formData = new URLSearchParams();
        formData.append("channel", "whatsapp");
        formData.append("source", WHATSAPP_BUSINESS_NUMBER);
        formData.append("destination", phone);
        formData.append("message", JSON.stringify({ type: "text", text: message }));
        formData.append("src.name", "Kavach");

        const response = await fetch(GUPSHUP_API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                apikey: GUPSHUP_API_KEY,
            },
            body: formData,
        });

        if (!response.ok) {
            return { ok: false, error: `Gupshup HTTP ${response.status}` };
        }
        return { ok: true };
    } catch (err: any) {
        return { ok: false, error: String(err) };
    }
}

async function chunkedConcurrent<T, R>(items: T[], concurrency: number, fn: (item: T) => Promise<R>): Promise<R[]> {
    const results: R[] = [];
    for (let i = 0; i < items.length; i += concurrency) {
        const chunk = items.slice(i, i + concurrency);
        const chunkResults = await Promise.all(chunk.map(fn));
        results.push(...chunkResults);
    }
    return results;
}

serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    const logger = createLogger(req, undefined, "cron");

    const cronSecret = Deno.env.get("CRON_SECRET");
    const providedSecret = req.headers.get("x-cron-secret");
    if (!cronSecret || providedSecret !== cronSecret) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }

    try {
        const supabase = createClient(
            Deno.env.get("SUPABASE_URL")!,
            Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
        );

        const { data: jobs, error: claimError } = await supabase.rpc("claim_delivery_jobs", {
            p_queue_name: "consent_notification",
            p_batch_size: BATCH_SIZE,
        });
        if (claimError) throw claimError;

        if (!jobs || jobs.length === 0) {
            return new Response(JSON.stringify({ success: true, processed: 0 }), {
                status: 200,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }

        logger.info("consent_notification_worker_claimed", { count: jobs.length });

        // Batch-fetch tenant business names for message templates.
        const tenantIds = [...new Set(jobs.map((j: any) => j.tenant_id))];
        const { data: tenants, error: tenantsError } = await supabase
            .from("tenants")
            .select("id, business_name")
            .in("id", tenantIds);
        if (tenantsError) throw tenantsError;
        const tenantMap = new Map((tenants || []).map((t: any) => [t.id, t.business_name]));

        const sendResults = await chunkedConcurrent(jobs, SEND_CONCURRENCY, async (job: any) => {
            const businessName = tenantMap.get(job.tenant_id) || "Kavach";
            const message = buildConsentRequestMessage({
                language: job.payload.language || "en",
                documentType: job.payload.document_type,
                businessName,
                isMinorConsent: false,
            });
            const result = await sendWhatsapp(job.payload.phone, message);
            return { job, ...result };
        });

        const successes = sendResults.filter((r) => r.ok);
        const failures = sendResults.filter((r) => !r.ok);

        // One multi-row INSERT for the whole successful set of this batch.
        if (successes.length > 0) {
            const consentLogRows = await Promise.all(successes.map(async (r) => ({
                tenant_id: r.job.tenant_id,
                pii_inventory_id: r.job.payload.pii_inventory_id,
                data_principal_phone_hash: await hashPhone(r.job.payload.phone, r.job.tenant_id),
                action: "consent_requested",
                consent_method: "whatsapp",
                language_code: r.job.payload.language || "en",
            })));

            const { error: insertError } = await supabase.from("consent_logs").insert(consentLogRows);
            if (insertError) {
                // If the batch insert itself fails, treat every job in it as
                // failed rather than silently reporting success -- retried
                // next tick like any other failure.
                logger.error("consent_logs_batch_insert_failed", insertError, { count: consentLogRows.length });
                failures.push(...successes.map((r) => ({ ...r, ok: false, error: "batch consent_logs insert failed" })));
                successes.length = 0;
            } else {
                await supabase
                    .from("delivery_queues")
                    .update({ status: "completed", updated_at: new Date().toISOString() })
                    .in("id", successes.map((r) => r.job.id));
            }
        }

        for (const r of failures) {
            const nextAttempt = (r.job.attempts || 0) + 1;
            const hasExceeded = nextAttempt >= MAX_RETRIES;
            const backoffMinutes = BACKOFF_MINUTES[Math.min(nextAttempt - 1, BACKOFF_MINUTES.length - 1)];
            await supabase
                .from("delivery_queues")
                .update({
                    status: hasExceeded ? "dead_letter" : "failed",
                    attempts: nextAttempt,
                    next_retry_at: new Date(Date.now() + backoffMinutes * 60000).toISOString(),
                    last_error: r.error || "unknown error",
                    updated_at: new Date().toISOString(),
                })
                .eq("id", r.job.id);
        }

        // Roll up consent_send_batches counters for every batch touched
        // by this run.
        const batchIds = [...new Set(jobs.map((j: any) => j.batch_id).filter(Boolean))];
        for (const batchId of batchIds) {
            const batchSuccesses = successes.filter((r) => r.job.batch_id === batchId).length;
            const batchFailures = failures.filter((r) => r.job.batch_id === batchId).length;

            const { data: currentBatch } = await supabase
                .from("consent_send_batches")
                .select("sent_count, failed_count, total_recipients")
                .eq("id", batchId)
                .single();
            if (!currentBatch) continue;

            const newSent = currentBatch.sent_count + batchSuccesses;
            const newFailed = currentBatch.failed_count + batchFailures;

            const { count: remaining } = await supabase
                .from("delivery_queues")
                .select("id", { count: "exact", head: true })
                .eq("batch_id", batchId)
                .in("status", ["pending", "processing"]);

            const isDone = (remaining || 0) === 0 && (newSent + newFailed) >= currentBatch.total_recipients;
            const status = !isDone ? "processing" : (newFailed > 0 ? "completed_with_errors" : "completed");

            await supabase
                .from("consent_send_batches")
                .update({ sent_count: newSent, failed_count: newFailed, status })
                .eq("id", batchId);
        }

        logger.info("consent_notification_worker_completed", {
            processed: jobs.length,
            sent: successes.length,
            failed: failures.length,
        });

        return new Response(JSON.stringify({
            success: true,
            processed: jobs.length,
            sent: successes.length,
            failed: failures.length,
        }), {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    } catch (error: any) {
        logger.error("consent_notification_worker_error", error);
        return new Response(JSON.stringify({ error: error.message || String(error) }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});
