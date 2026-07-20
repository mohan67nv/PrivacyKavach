-- Phase 2 (V1 Launch Readiness) Story 2.3: audit_ledger.action_type CHECK
-- constraint was missing 'SLA_BREACH', 'NOMINEE_REGISTERED', and
-- 'PII_CORRECTED' -- every log_to_audit_ledger call using one of these
-- (check-sla-deadlines, process-nomination, process-correction) has been
-- silently failing since none of those call sites checked the RPC's
-- .error. Widening the constraint to match what the application code
-- actually writes.
ALTER TABLE audit_ledger DROP CONSTRAINT audit_ledger_action_type_check;

ALTER TABLE audit_ledger ADD CONSTRAINT audit_ledger_action_type_check CHECK (action_type IN (
  'LOGIN', 'LOGOUT', 'LOGIN_FAILED',
  'FILE_UPLOAD', 'FILE_VIEW', 'FILE_DOWNLOAD', 'FILE_DELETE',
  'CONSENT_REQUESTED', 'CONSENT_GRANTED', 'CONSENT_DENIED', 'CONSENT_REVOKED',
  'ERASURE_REQUESTED', 'ERASURE_APPROVED', 'ERASURE_COMPLETED',
  'STAFF_ADDED', 'STAFF_REMOVED', 'STAFF_PERMISSION_CHANGED',
  'CLIENT_ADDED', 'CLIENT_REMOVED',
  'VAULT_ACCESS', 'REPORT_GENERATED', 'CERTIFICATE_ISSUED',
  'REMOTE_WIPE_TRIGGERED', 'REMOTE_WIPE_COMPLETED',
  '2FA_APPROVED', '2FA_DENIED',
  'SLA_BREACH', 'NOMINEE_REGISTERED', 'PII_CORRECTED'
));
