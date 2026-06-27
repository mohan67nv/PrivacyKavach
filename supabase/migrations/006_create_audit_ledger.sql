-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 006
-- Create Immutable Audit Ledger with Hash Chain
-- ================================================================================

-- THE IMMUTABLE AUDIT LEDGER
-- This table is APPEND-ONLY. No updates, no deletes allowed.

CREATE TABLE audit_ledger (
  -- Identity
  log_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sequence_number BIGSERIAL NOT NULL,  -- Auto-increment for ordering
  
  -- WHO (The 5W Principle)
  actor_id UUID NOT NULL REFERENCES profiles(id),
  actor_type TEXT NOT NULL CHECK (actor_type IN ('ca', 'staff', 'business_owner', 'system', 'end_customer')),
  
  -- WHAT
  action_type TEXT NOT NULL CHECK (action_type IN (
    'LOGIN', 'LOGOUT', 'LOGIN_FAILED',
    'FILE_UPLOAD', 'FILE_VIEW', 'FILE_DOWNLOAD', 'FILE_DELETE',
    'CONSENT_REQUESTED', 'CONSENT_GRANTED', 'CONSENT_DENIED', 'CONSENT_REVOKED',
    'ERASURE_REQUESTED', 'ERASURE_APPROVED', 'ERASURE_COMPLETED',
    'STAFF_ADDED', 'STAFF_REMOVED', 'STAFF_PERMISSION_CHANGED',
    'CLIENT_ADDED', 'CLIENT_REMOVED',
    'VAULT_ACCESS', 'REPORT_GENERATED', 'CERTIFICATE_ISSUED',
    'REMOTE_WIPE_TRIGGERED', 'REMOTE_WIPE_COMPLETED',
    '2FA_APPROVED', '2FA_DENIED'
  )),
  
  -- WHERE
  ip_address INET,
  device_fingerprint TEXT,
  -- Sprint 9 fix: log_to_audit_ledger() (017_security_triggers.sql)
  -- hardcodes device_type := 'system' for every trigger-initiated audit
  -- entry -- 'system' was missing from this list, so all four
  -- "non-bypassable" audit triggers on this codebase's most sensitive
  -- tables (auto_audit_pii_vault, gallery_wipe_audit,
  -- consent_artifact_hash_audit, erasure_status_audit) have always
  -- violated this CHECK constraint and aborted the write they were
  -- attached to -- not just failed to log, the underlying INSERT/UPDATE
  -- itself never completed. Found for real: building Sprint 9's tenant-
  -- isolation fuzz test seed data hit this on the very first
  -- pii_inventory insert against a clean local replay.
  device_type TEXT CHECK (device_type IN ('mobile_app', 'web_portal', 'whatsapp_bot', 'upload_link', 'system')),
  app_version TEXT,
  geo_location JSONB,  -- {city, state, country} if available
  
  -- WHEN
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  -- WHY (Purpose Justification)
  purpose_code TEXT,  -- 'GST_FILING', 'INCOME_TAX', 'GOVT_AUDIT', 'CLIENT_REQUEST', etc.
  purpose_description TEXT,
  
  -- TARGET (What was affected)
  target_type TEXT CHECK (target_type IN ('document', 'profile', 'consent', 'tenant', 'system')),
  target_id UUID,
  target_phone TEXT,  -- For end customer actions (normalized +91XXXXXXXXXX)
  target_metadata JSONB,  -- Additional context
  
  -- RESULT
  action_status TEXT DEFAULT 'success' CHECK (action_status IN ('success', 'failed', 'pending')),
  error_message TEXT,
  
  -- HASH CHAIN (Immutability)
  previous_hash TEXT NOT NULL,  -- SHA-256 of previous row
  current_hash TEXT NOT NULL,   -- SHA-256 of this row
  
  -- Tenant isolation
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  
  -- Biometric verification reference
  auth_token_ref TEXT,  -- Reference to 2FA approval token
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- CRITICAL: Make this table append-only via RLS
ALTER TABLE audit_ledger ENABLE ROW LEVEL SECURITY;

-- Only allow INSERT, never UPDATE or DELETE
CREATE POLICY "audit_ledger_insert_only" ON audit_ledger
  FOR INSERT WITH CHECK (true);

CREATE POLICY "audit_ledger_select_own_tenant" ON audit_ledger
  FOR SELECT USING (
    tenant_id IN (
      SELECT id FROM tenants WHERE id IN (
        SELECT tenant_id FROM profiles WHERE id = auth.uid()
      )
    )
  );

-- NO UPDATE OR DELETE POLICIES = Truly immutable

-- Indexes for fast lookups
CREATE INDEX idx_audit_ledger_actor ON audit_ledger(actor_id, timestamp DESC);
CREATE INDEX idx_audit_ledger_target ON audit_ledger(target_id, timestamp DESC);
CREATE INDEX idx_audit_ledger_target_phone ON audit_ledger(target_phone);
CREATE INDEX idx_audit_ledger_sequence ON audit_ledger(sequence_number);
CREATE INDEX idx_audit_ledger_action ON audit_ledger(action_type, timestamp DESC);
CREATE INDEX idx_audit_ledger_tenant ON audit_ledger(tenant_id, timestamp DESC);

COMMENT ON TABLE audit_ledger IS 'Immutable hash-chain audit log for DPDP compliance';
COMMENT ON COLUMN audit_ledger.previous_hash IS 'SHA-256 hash of previous row for chain integrity';
COMMENT ON COLUMN audit_ledger.current_hash IS 'SHA-256 hash of this row for verification';
