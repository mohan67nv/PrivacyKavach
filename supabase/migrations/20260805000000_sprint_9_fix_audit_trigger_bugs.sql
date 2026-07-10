-- Migration: 20260805000000_sprint_9_fix_audit_ledger_device_type_constraint.sql
--
-- Production remediation for a severe, previously-unknown bug found
-- while building Sprint 9's tenant-isolation fuzz test.
--
-- log_to_audit_ledger() (017_security_triggers.sql) hardcodes
-- device_type := 'system' for every trigger-initiated audit entry.
-- 'system' was never in audit_ledger.device_type's CHECK constraint
-- (006_create_audit_ledger.sql), which only allowed 'mobile_app',
-- 'web_portal', 'whatsapp_bot', 'upload_link'. All four of this
-- codebase's "non-bypassable" DPDP audit triggers on its most sensitive
-- tables go through this same function: auto_audit_pii_vault (every
-- vault upload/update/delete), gallery_wipe_audit,
-- consent_artifact_hash_audit, erasure_status_audit. Because Postgres
-- triggers propagate an unhandled exception by rolling back the entire
-- triggering statement, this didn't just fail to log -- it has always
-- aborted the underlying pii_inventory/consent_artifacts/erasure_requests
-- write itself, on any environment where migration 017 ran. Confirmed
-- for real: a plain INSERT INTO pii_inventory against a clean local
-- replay of the full migration chain failed with
-- "violates check constraint audit_ledger_device_type_check" on the
-- very first attempt.
--
-- Idempotent: DROP CONSTRAINT IF EXISTS + re-add, safe to run whether or
-- not a given environment already has the fixed version from
-- 006_create_audit_ledger.sql.

ALTER TABLE audit_ledger DROP CONSTRAINT IF EXISTS audit_ledger_device_type_check;
ALTER TABLE audit_ledger ADD CONSTRAINT audit_ledger_device_type_check
  CHECK (device_type IN ('mobile_app', 'web_portal', 'whatsapp_bot', 'upload_link', 'system'));

-- Separate, unrelated bug hit by the same fuzz-test-seeding pass:
-- trg_log_rights_compliance_event() (20260709000001_evidence_engine.sql)
-- referenced NEW.request_type, but the real rights_requests column is
-- right_type -- every INSERT/status-UPDATE on rights_requests has
-- always violated this trigger and aborted the write. CREATE OR REPLACE
-- FUNCTION fix -- the broken function and its trigger were both created
-- successfully (valid SQL), the failure only happens at
-- INSERT/UPDATE runtime, so replacing the function body here immediately
-- fixes it with no other remediation needed.
CREATE OR REPLACE FUNCTION trg_log_rights_compliance_event()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO compliance_events (tenant_id, event_type, subject_type, subject_id, payload)
    VALUES (NEW.tenant_id, 'RIGHTS_REQUEST_CREATED', 'rights_requests', NEW.id, jsonb_build_object('right_type', NEW.right_type, 'status', NEW.status));
  ELSIF TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO compliance_events (tenant_id, event_type, subject_type, subject_id, payload)
    VALUES (NEW.tenant_id, 'RIGHTS_REQUEST_STATUS_CHANGED', 'rights_requests', NEW.id, jsonb_build_object('right_type', NEW.right_type, 'old_status', OLD.status, 'new_status', NEW.status));
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
