-- Migration: 20260803000000_sprint_8_fix_consent_logs_insert_bugs.sql
--
-- Production remediation for two real, previously-unknown bugs in the
-- consent_logs insert path, found while building Sprint 8 Story 2 (bulk
-- consent batching) and confirmed by testing real inserts against a
-- clean local Postgres replay of the full migration chain -- not
-- theoretical.
--
-- Bug 1 (severe, pre-existing, unrelated to batching): the AFTER INSERT
-- trigger on_consent_log_inserted -> trg_log_consent_compliance_event()
-- (20260709000001_evidence_engine.sql) referenced NEW.purpose_code and
-- NEW.channel, neither of which is a column on consent_logs. Every
-- single INSERT into consent_logs has always raised an error here on
-- any environment where this trigger is active -- and every caller
-- (trigger-consent-bot/index.ts) never checks this insert's error, so
-- the failure was silently swallowed: the caller reports success and
-- the WhatsApp message sends, but the consent audit-trail row is never
-- actually written. This is a CREATE OR REPLACE FUNCTION fix -- the
-- broken function and its trigger were both created successfully
-- (valid SQL), the failure only happens at INSERT runtime, so replacing
-- the function body here immediately fixes it for all future inserts
-- with no other remediation needed.
--
-- Bug 2 (surfaced by attempting to batch): compute_consent_hash_chain()
-- ordered its per-tenant lock lookup by created_at DESC and set
-- created_at := now(). Postgres's now() is frozen to transaction start,
-- so multiple consent_logs rows inserted in the same transaction (e.g.
-- one multi-row batch INSERT) all get an identical created_at. With
-- ties, "ORDER BY created_at DESC LIMIT 1" has no defined winner --
-- verified for real that this actually breaks: in a 5-row batch insert
-- test, rows 2-5 all looked up the same "previous" row instead of
-- chaining off each other, producing identical, colliding
-- log_hash_sha256 values across multiple real, distinct consent events.
-- This was harmless until now because nothing has ever inserted more
-- than one consent_logs row per transaction.
--
-- Both fixes are idempotent (CREATE OR REPLACE FUNCTION, ADD COLUMN IF
-- NOT EXISTS) so safe to run regardless of whether a given environment
-- already has the source-fixed migrations
-- (20260708204000_consent_hash_trigger.sql,
-- 20260709000001_evidence_engine.sql) or the original broken versions.

-- ---- Bug 1 fix ----
CREATE OR REPLACE FUNCTION trg_log_consent_compliance_event()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO compliance_events (
    tenant_id, event_type, subject_type, subject_id, payload
  ) VALUES (
    NEW.tenant_id,
    'CONSENT_' || UPPER(NEW.action),
    'consent_logs',
    NEW.id,
    jsonb_build_object(
      'data_principal_phone_hash', NEW.data_principal_phone_hash,
      'consent_method', NEW.consent_method,
      'log_hash_sha256', NEW.log_hash_sha256
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ---- Bug 2 fix ----
CREATE SEQUENCE IF NOT EXISTS consent_logs_chain_seq;

ALTER TABLE consent_logs ADD COLUMN IF NOT EXISTS chain_seq BIGINT;

UPDATE consent_logs SET chain_seq = sub.rn
FROM (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at, id) AS rn
  FROM consent_logs
  WHERE chain_seq IS NULL
) sub
WHERE consent_logs.id = sub.id;

SELECT setval('consent_logs_chain_seq', GREATEST(COALESCE((SELECT MAX(chain_seq) FROM consent_logs), 0), 1));

CREATE INDEX IF NOT EXISTS idx_consent_logs_tenant_chain_seq ON consent_logs(tenant_id, chain_seq DESC);

CREATE OR REPLACE FUNCTION compute_consent_hash_chain()
RETURNS TRIGGER AS $$
DECLARE
  previous_hash text;
  new_hash text;
BEGIN
  NEW.created_at := clock_timestamp();
  NEW.chain_seq := nextval('consent_logs_chain_seq');

  SELECT log_hash_sha256 INTO previous_hash
  FROM consent_logs
  WHERE tenant_id = NEW.tenant_id
  ORDER BY chain_seq DESC
  FOR UPDATE LIMIT 1;

  IF previous_hash IS NULL THEN
    previous_hash := 'GENESIS';
  END IF;

  new_hash := encode(
    sha256((previous_hash || NEW.action || NEW.created_at::text)::bytea),
    'hex'
  );

  NEW.previous_log_hash := previous_hash;
  NEW.log_hash_sha256 := new_hash;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger itself doesn't need recreating -- CREATE OR REPLACE FUNCTION
-- updates the body of the function it already points to.
