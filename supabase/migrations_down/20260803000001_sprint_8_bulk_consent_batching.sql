-- Down-migration for supabase/migrations/20260803000001_sprint_8_bulk_consent_batching.sql
-- Drops everything the up-migration created, in dependency order.
-- delivery_queues.batch_id has a FK to consent_send_batches, so it's
-- dropped before the table.

DROP FUNCTION IF EXISTS claim_delivery_jobs(TEXT, INT);

DROP INDEX IF EXISTS public.idx_delivery_queues_batch_status;
ALTER TABLE public.delivery_queues DROP COLUMN IF EXISTS batch_id;

-- CASCADE drops the table's RLS policies and updated_at trigger along with it.
DROP TABLE IF EXISTS public.consent_send_batches CASCADE;
