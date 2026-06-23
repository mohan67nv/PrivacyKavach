-- Migration: 20260803000001_sprint_8_bulk_consent_batching.sql
-- Sprint 8 Story 2: bulk consent batching.
--
-- Today's single-recipient consent-send path (trigger-consent-bot) does
-- everything synchronously inside one HTTP request: an awaited WhatsApp
-- API call, then an awaited pii_inventory update, then an awaited
-- consent_logs insert (which itself waits on the per-tenant hash-chain
-- FOR UPDATE lock). Sending to 1,200 recipients by calling that function
-- 1,200 times means 1,200 requests each separately paying WhatsApp
-- network latency *while* contending for the same per-tenant lock --
-- that's the "queuing collapse" this story exists to prevent, not the
-- lock itself (the lock is cheap; it only becomes a bottleneck when slow
-- network I/O happens while holding/waiting on it).
--
-- Fix: decouple sending from logging. bulk-consent-send (new edge
-- function) enqueues one delivery_queues row per recipient and returns
-- immediately -- no network calls on the request path at all.
-- consent-notification-worker (new edge function, cron-invoked) claims a
-- batch, sends WhatsApp concurrently (network-bound work, no DB lock
-- held), then inserts every successful recipient's consent_logs row in
-- ONE multi-row INSERT statement -- the hash-chain trigger still fires
-- once per row (unavoidable and correct for a tamper-evident chain), but
-- now back-to-back inside one transaction with zero network latency
-- between lock acquisitions, instead of once per separate HTTP request.
-- (compute_consent_hash_chain() had to be fixed first for this to be
-- safe at all -- see 20260803000000_sprint_8_fix_consent_logs_insert_bugs.sql.)

-- consent_send_batches: lets a tenant see progress of a bulk send
-- ("1,187/1,200 sent, 13 failed") instead of it happening invisibly.
-- Created before delivery_queues.batch_id below since that column has a
-- FK to this table.
CREATE TABLE IF NOT EXISTS public.consent_send_batches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    requested_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    channel TEXT NOT NULL DEFAULT 'whatsapp',
    language_code TEXT NOT NULL DEFAULT 'en',
    total_recipients INTEGER NOT NULL,
    sent_count INTEGER NOT NULL DEFAULT 0,
    failed_count INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'processing', 'completed', 'completed_with_errors', 'failed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.consent_send_batches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view consent batches in their tenant" ON public.consent_send_batches
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Service role can manage all consent batches" ON public.consent_send_batches
    FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE TRIGGER handle_consent_send_batches_updated_at
    BEFORE UPDATE ON public.consent_send_batches
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE INDEX IF NOT EXISTS idx_consent_send_batches_tenant_created ON public.consent_send_batches(tenant_id, created_at DESC);

-- Real column on delivery_queues, not a payload->>'batch_id' JSONB-path
-- filter: consent-notification-worker needs to query "how many jobs for
-- this batch are still pending/processing" to detect batch completion,
-- and a real indexed column is unambiguous/verifiable in a way a JSON
-- path filter string typed into supabase-js isn't (this repo has no
-- local Deno/PostgREST runtime to test that filter syntax against).
-- Nullable: only consent_notification jobs populate it, other
-- delivery_queues consumers (queue-consumer's other branches) don't use it.
ALTER TABLE public.delivery_queues ADD COLUMN IF NOT EXISTS batch_id UUID REFERENCES public.consent_send_batches(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_delivery_queues_batch_status ON public.delivery_queues(batch_id, status) WHERE batch_id IS NOT NULL;

-- claim_delivery_jobs: SKIP LOCKED batch-claim for delivery_queues,
-- generalized by queue_name. Mirrors the established claim_webhook_jobs
-- pattern (20260708214500_tenant_settings_and_webhooks.sql) rather than
-- queue-consumer/index.ts's plain SELECT+UPDATE, which has a documented
-- race condition under concurrent/overlapping invocations (its own
-- comment: "SKIP LOCKED would be ideal ... using simple query for Edge
-- Function prototype"). queue-consumer's consent_notification branch is
-- a permanent no-op stub and is superseded by consent-notification-worker
-- for this queue -- see docs/Audit/KNOWN_GAPS.md.
CREATE OR REPLACE FUNCTION claim_delivery_jobs(p_queue_name TEXT, p_batch_size INT DEFAULT 50)
RETURNS TABLE (id UUID, tenant_id UUID, payload JSONB, attempts INTEGER, batch_id UUID) AS $$
BEGIN
    RETURN QUERY
    WITH claimed AS (
        SELECT q.id FROM public.delivery_queues q
        WHERE q.queue_name = p_queue_name
          AND q.status IN ('pending', 'failed')
          AND q.next_retry_at <= now()
        ORDER BY q.next_retry_at ASC, q.id ASC
        FOR UPDATE SKIP LOCKED
        LIMIT p_batch_size
    )
    UPDATE public.delivery_queues d SET status = 'processing', updated_at = now()
    FROM claimed c
    WHERE d.id = c.id
    RETURNING d.id, d.tenant_id, d.payload, d.attempts, d.batch_id;
END;
$$ LANGUAGE plpgsql;
