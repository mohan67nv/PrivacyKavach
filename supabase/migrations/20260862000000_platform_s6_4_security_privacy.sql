-- =============================================================================
-- Platform S6.4 — Security + Privacy Gate Completion
-- Per-capability reviews, E2EE reviews, pen test findings, comprehensive security
-- testing (RLS, privilege, offboarding, etc.), legal determinations, and SBOMs.
-- =============================================================================

-- ─── security_reviews ───────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.security_reviews (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  review_type     text NOT NULL DEFAULT 'capability_review'
                    CHECK (review_type IN ('capability_review','external_e2ee_review','pen_test','surety_tabletop')),
  target_name     text NOT NULL,
  status          text NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','in_progress','remediation_required','signed_off')),
  reviewer_id     uuid REFERENCES auth.users(id),
  signed_off_at   timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_security_reviews_workspace ON platform.security_reviews(workspace_id);

ALTER TABLE platform.security_reviews ENABLE ROW LEVEL SECURITY;

-- ─── security_findings ──────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.security_findings (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id         uuid NOT NULL REFERENCES platform.security_reviews(id) ON DELETE CASCADE,
  workspace_id      uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  severity          text NOT NULL DEFAULT 'low'
                      CHECK (severity IN ('low','medium','high','critical')),
  description       text NOT NULL,
  status            text NOT NULL DEFAULT 'open'
                      CHECK (status IN ('open','acknowledged','remediated','risk_accepted')),
  remediation_notes text,
  remediated_at     timestamptz,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_security_findings_review ON platform.security_findings(review_id);
CREATE INDEX IF NOT EXISTS idx_security_findings_workspace ON platform.security_findings(workspace_id);

ALTER TABLE platform.security_findings ENABLE ROW LEVEL SECURITY;

-- ─── security_test_results ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.security_test_results (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  category        text NOT NULL
                    CHECK (category IN ('rls','privilege_escalation','offboarding','class_boundary','metadata_leakage','rate_limit','secret_scanning','signed_url','upload_malware','webhook_ssrf','signature_verification','idempotency','mfa_bypass','supply_chain')),
  passed          boolean NOT NULL DEFAULT false,
  test_runner     text NOT NULL,
  execution_log   text,
  executed_at     timestamptz NOT NULL DEFAULT now(),
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_security_test_results_workspace ON platform.security_test_results(workspace_id);

ALTER TABLE platform.security_test_results ENABLE ROW LEVEL SECURITY;

-- ─── legal_determinations ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.legal_determinations (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id        uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  jurisdiction        text NOT NULL,
  topic               text NOT NULL,
  status              text NOT NULL DEFAULT 'under_review'
                        CHECK (status IN ('under_review','cleared','blocked','conditional_clearance')),
  counsel_name        text NOT NULL,
  determination_notes text,
  cleared_at          timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_legal_determinations_workspace ON platform.legal_determinations(workspace_id);

ALTER TABLE platform.legal_determinations ENABLE ROW LEVEL SECURITY;

-- ─── sbom_entries ───────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.sbom_entries (
  id                            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id                  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  package_name                  text NOT NULL,
  version                       text NOT NULL,
  license_type                  text NOT NULL,
  vulnerability_count           integer NOT NULL DEFAULT 0,
  critical_vulnerability_count  integer NOT NULL DEFAULT 0,
  last_scanned_at               timestamptz NOT NULL DEFAULT now(),
  created_at                    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sbom_entries_workspace ON platform.sbom_entries(workspace_id);

ALTER TABLE platform.sbom_entries ENABLE ROW LEVEL SECURITY;

-- ─── Preferences ────────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('security_review_required_level', 'Minimum severity requiring review', 'text', 'medium', 'security'),
  ('legal_clearance_default_jurisdiction', 'Default jurisdiction for legal checks', 'text', 'in', 'legal'),
  ('sbom_scan_frequency_days', 'Frequency of SBOM vulnerability scanning', 'number', '1', 'security'),
  ('pen_test_remediation_sla_days', 'SLA for remediating critical findings', 'number', '7', 'security')
ON CONFLICT (key) DO NOTHING;

-- ─── Events ─────────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description)
VALUES
  ('security.review_created', 1, 'domain', 'A security review was created'),
  ('security.review_signed_off', 1, 'audit', 'A security review was formally signed off'),
  ('security.finding_reported', 1, 'audit', 'A security finding was reported'),
  ('security.finding_remediated', 1, 'audit', 'A security finding was remediated'),
  ('security.finding_risk_accepted', 1, 'audit', 'A security finding risk was accepted'),
  ('security.test_executed', 1, 'domain', 'A security test was executed'),
  ('security.test_failed', 1, 'audit', 'A security test failed'),
  ('security.legal_determination_cleared', 1, 'audit', 'A legal determination was cleared'),
  ('security.legal_determination_blocked', 1, 'audit', 'A legal determination was blocked'),
  ('security.sbom_scanned', 1, 'analytics', 'An SBOM scan was completed'),
  ('security.vulnerability_detected', 1, 'audit', 'A vulnerability was detected in SBOM'),
  ('security.surety_tabletop_started', 1, 'domain', 'A surety incident tabletop started'),
  ('security.surety_tabletop_completed', 1, 'audit', 'A surety incident tabletop completed'),
  ('security.gate_passed', 1, 'audit', 'The full security gate was passed')
ON CONFLICT (type) DO NOTHING;
