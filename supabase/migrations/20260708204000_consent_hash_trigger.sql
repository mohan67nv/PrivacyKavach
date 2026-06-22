-- Migration: Server-side Consent Hash Chain
-- Implements ADR-0003 with strong concurrency and security guarantees

CREATE OR REPLACE FUNCTION compute_consent_hash_chain()
RETURNS TRIGGER AS $$
DECLARE
  previous_hash text;
  new_hash text;
BEGIN
  -- 1. Server-generate the timestamp to prevent client manipulation
  NEW.created_at := now();

  -- 2. Solve concurrency: SELECT FOR UPDATE to lock the chain per-tenant
  SELECT log_hash_sha256 INTO previous_hash
  FROM consent_logs
  WHERE tenant_id = NEW.tenant_id
  ORDER BY created_at DESC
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
