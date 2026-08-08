-- Migration: Durable inbound provider webhook idempotency and replay ledger
-- Rollback: DROP TABLE IF EXISTS public.inbound_webhook_events;

CREATE TABLE IF NOT EXISTS public.inbound_webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  event_id text NOT NULL,
  payload_sha256 text NOT NULL,
  provider_occurred_at timestamptz,
  received_at timestamptz NOT NULL DEFAULT now(),
  processed_at timestamptz,
  status text NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'processed', 'ignored', 'failed')),
  UNIQUE (provider, event_id)
);

CREATE INDEX IF NOT EXISTS idx_inbound_webhook_events_received
  ON public.inbound_webhook_events (provider, received_at DESC);

ALTER TABLE public.inbound_webhook_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "inbound_webhook_events_service_role" ON public.inbound_webhook_events;
CREATE POLICY "inbound_webhook_events_service_role" ON public.inbound_webhook_events
  FOR ALL TO service_role USING (true) WITH CHECK (true);

REVOKE ALL ON public.inbound_webhook_events FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.inbound_webhook_events TO service_role;
