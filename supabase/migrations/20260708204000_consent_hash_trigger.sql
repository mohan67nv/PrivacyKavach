-- Migration: Server-side Consent Hash Chain
-- Implements ADR-0003 with strong concurrency and security guarantees
--
-- Sprint 8 fix (chain_seq): the original version below ordered the
-- per-tenant lock lookup by `created_at DESC`, and set `created_at :=
-- now()`. Postgres's now() is frozen to transaction start, not
-- per-statement or per-row -- so multiple rows inserted in the same
-- transaction (e.g. a single multi-row INSERT, the exact shape a batched
-- bulk-consent-send needs) all get an *identical* created_at. With ties,
-- `ORDER BY created_at DESC LIMIT 1` has no defined winner, and testing
-- this for real (a 5-row batch insert against a clean local Postgres
-- replay) confirmed it actually breaks: rows 2-5 of the batch all looked
-- up the SAME "previous" row instead of chaining off each other, so they
-- ended up with identical, colliding log_hash_sha256 values -- silently
-- corrupting the tamper-evident chain (multiple real, distinct consent
-- events became indistinguishable by hash) rather than erroring loudly.
-- This was latent and harmless before now because nothing ever inserted
-- more than one consent_logs row per transaction. It would have broken
-- silently the moment any batched insert was introduced.
--
-- Fixed by adding a dedicated chain_seq sequence as the ordering key
-- (nextval() is allocated per-row, in trigger-firing order, even within
-- one multi-row statement -- unlike now()) and switching created_at to
-- clock_timestamp() (real per-row wall-clock time, not frozen) so it's
-- an honest timestamp even though it's no longer relied on for ordering.

CREATE SEQUENCE IF NOT EXISTS consent_logs_chain_seq;

ALTER TABLE consent_logs ADD COLUMN IF NOT EXISTS chain_seq BIGINT;

-- Backfill any pre-existing rows in their current (created_at, id) order.
-- Safe because, per the analysis above, no environment has ever produced
-- colliding created_at values in consent_logs (nothing multi-row-inserted
-- before this fix), so this ordering matches what was actually intended.
UPDATE consent_logs SET chain_seq = sub.rn
FROM (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at, id) AS rn
  FROM consent_logs
  WHERE chain_seq IS NULL
) sub
WHERE consent_logs.id = sub.id;

-- Keep chain_seq's sequence ahead of any backfilled values so new rows
-- never collide with them.
SELECT setval('consent_logs_chain_seq', GREATEST(COALESCE((SELECT MAX(chain_seq) FROM consent_logs), 0), 1));

CREATE INDEX IF NOT EXISTS idx_consent_logs_tenant_chain_seq ON consent_logs(tenant_id, chain_seq DESC);

CREATE OR REPLACE FUNCTION compute_consent_hash_chain()
RETURNS TRIGGER AS $$
DECLARE
  previous_hash text;
  new_hash text;
BEGIN
  -- 1. Server-generate the timestamp to prevent client manipulation.
  -- clock_timestamp(), not now(): now() is frozen for the whole
  -- transaction, so a multi-row batch insert would give every row in
  -- the batch an identical created_at. clock_timestamp() advances on
  -- every call, giving each row in the batch its own real timestamp.
  NEW.created_at := clock_timestamp();

  -- 1b. Ordering key for the chain. nextval() is allocated once per row
  -- as the trigger fires, in the exact order rows are processed within
  -- the statement -- unlike created_at, it can never tie, so it's what
  -- the lock lookup below orders by.
  NEW.chain_seq := nextval('consent_logs_chain_seq');

  -- 2. Solve concurrency: SELECT FOR UPDATE to lock the chain per-tenant
  SELECT log_hash_sha256 INTO previous_hash
  FROM consent_logs
  WHERE tenant_id = NEW.tenant_id
  ORDER BY chain_seq DESC
  FOR UPDATE LIMIT 1;

  IF previous_hash IS NULL THEN
    previous_hash := 'GENESIS';
  END IF;

  -- Compute SHA256 of the concatenated string
  new_hash := encode(
    sha256((previous_hash || NEW.action || NEW.created_at::text)::bytea),
    'hex'
  );

  NEW.previous_log_hash := previous_hash;
  NEW.log_hash_sha256 := new_hash;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS consent_log_hash_chain ON consent_logs;

CREATE TRIGGER consent_log_hash_chain
  BEFORE INSERT ON consent_logs
  FOR EACH ROW EXECUTE FUNCTION compute_consent_hash_chain();

-- 3. Lock down permissions: Revoke UPDATE and DELETE on consent_logs for API roles
-- Assuming 'authenticated' and 'anon' are the roles used by the Supabase API
REVOKE UPDATE, DELETE ON consent_logs FROM authenticated;
REVOKE UPDATE, DELETE ON consent_logs FROM anon;

-- 4. Clean legacy rows to start a pure genesis block
-- This is safe to run since we are not yet in production with real data
TRUNCATE TABLE consent_logs;
