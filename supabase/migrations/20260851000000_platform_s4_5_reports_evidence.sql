-- =============================================================================
-- Platform S4.5 — Reports & Evidence
-- =============================================================================

-- platform.reports already exists from S0.7 with seal-chain columns.
-- Add S4.5 columns if not already present.
ALTER TABLE platform.reports ADD COLUMN IF NOT EXISTS type text;
ALTER TABLE platform.reports ADD COLUMN IF NOT EXISTS status text;
ALTER TABLE platform.reports ADD COLUMN IF NOT EXISTS version int DEFAULT 1;
ALTER TABLE platform.reports ADD COLUMN IF NOT EXISTS title text DEFAULT '';
ALTER TABLE platform.reports ADD COLUMN IF NOT EXISTS generated_at timestamptz;
ALTER TABLE platform.reports ADD COLUMN IF NOT EXISTS expires_at timestamptz;
ALTER TABLE platform.reports ADD COLUMN IF NOT EXISTS size_bytes bigint;

CREATE TABLE IF NOT EXISTS platform.report_schedules (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id),
  report_type     text NOT NULL CHECK (report_type IN ('privacy_summary','dpdp_compliance','client_portfolio','audit_trail','breach_incident','ropa_register','consent_status','rights_fulfillment')),
  format          text NOT NULL DEFAULT 'pdf' CHECK (format IN ('pdf','csv','excel','json')),
  frequency       text NOT NULL CHECK (frequency IN ('once','daily','weekly','monthly','quarterly','annually')),
  next_run_at     timestamptz NOT NULL,
  recipient_ids   uuid[] NOT NULL DEFAULT '{}',
  purpose_scope   text NOT NULL DEFAULT '',
  enabled         boolean NOT NULL DEFAULT true,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.evidence_bundles (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id),
  bundle_type     text NOT NULL CHECK (bundle_type IN ('dsar_completion','breach_notification','consent_proof','audit_export','compliance_certificate','grievance_resolution')),
  entity_id       uuid NOT NULL,
  status          text NOT NULL DEFAULT 'collecting' CHECK (status IN ('collecting','sealed','verified','tampered','expired')),
  artifacts       text[] NOT NULL DEFAULT '{}',
  seal_hash       text NOT NULL DEFAULT '',
  sealed_at       timestamptz,
  verified_at     timestamptz,
  tampered_at     timestamptz,
  expires_at      timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.evidence_certificates (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bundle_id           uuid NOT NULL REFERENCES platform.evidence_bundles(id),
  workspace_id        uuid NOT NULL REFERENCES public.workspaces(id),
  issuer_fingerprint  text NOT NULL,
  signature_hash      text NOT NULL,
  issued_at           timestamptz NOT NULL DEFAULT now(),
  valid_until         timestamptz NOT NULL,
  chain_of_custody    text[] NOT NULL DEFAULT '{}',
  created_at          timestamptz NOT NULL DEFAULT now()
);

-- ─── Indexes ─────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_reports_type ON platform.reports(type) WHERE type IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_report_schedules_workspace ON platform.report_schedules(workspace_id);
CREATE INDEX IF NOT EXISTS idx_report_schedules_next ON platform.report_schedules(next_run_at) WHERE enabled;
CREATE INDEX IF NOT EXISTS idx_evidence_bundles_workspace ON platform.evidence_bundles(workspace_id);
CREATE INDEX IF NOT EXISTS idx_evidence_bundles_status ON platform.evidence_bundles(status);
CREATE INDEX IF NOT EXISTS idx_evidence_certs_bundle ON platform.evidence_certificates(bundle_id);

-- ─── Preferences ─────────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('reports_default_format', 'Default report output format', 'text', '"pdf"', 'advanced'),
  ('reports_retention_days', 'Days to retain generated reports', 'number', '90', 'privacy'),
  ('evidence_auto_seal', 'Auto-seal evidence bundles on completion', 'boolean', 'true', 'privacy'),
  ('evidence_expiry_days', 'Days before evidence bundles expire', 'number', '365', 'advanced')
ON CONFLICT (key) DO NOTHING;

-- ─── Event types ─────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description)
VALUES
  ('report.generated', 1, 'domain', 'A report was generated'),
  ('report.delivered', 1, 'domain', 'A report was delivered to recipients'),
  ('report.expired', 1, 'domain', 'A report expired'),
  ('report.failed', 1, 'domain', 'Report generation failed'),
  ('report.schedule_created', 1, 'domain', 'A report schedule was created'),
  ('report.schedule_triggered', 1, 'domain', 'A scheduled report was triggered'),
  ('report.downloaded', 1, 'audit', 'A report was downloaded'),
  ('evidence.bundle_created', 1, 'audit', 'An evidence bundle was created'),
  ('evidence.bundle_sealed', 1, 'audit', 'An evidence bundle was sealed'),
  ('evidence.bundle_verified', 1, 'audit', 'An evidence bundle was verified'),
  ('evidence.tamper_detected', 1, 'audit', 'Tampering was detected in evidence bundle'),
  ('evidence.certificate_issued', 1, 'audit', 'An evidence certificate was issued'),
  ('evidence.certificate_verified', 1, 'audit', 'An evidence certificate was verified'),
  ('evidence.bundle_expired', 1, 'domain', 'An evidence bundle expired')
ON CONFLICT (type) DO NOTHING;

-- ─── RLS ─────────────────────────────────────────────────────────────────────

-- reports table RLS already from S0.7
ALTER TABLE platform.report_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.evidence_bundles ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.evidence_certificates ENABLE ROW LEVEL SECURITY;

CREATE POLICY report_schedules_workspace ON platform.report_schedules
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY evidence_bundles_workspace ON platform.evidence_bundles
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY evidence_certs_workspace ON platform.evidence_certificates
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
