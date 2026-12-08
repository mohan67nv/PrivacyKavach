-- =============================================================================
-- Platform S4.3 — Rights + Complete DSAR
-- Full pipeline: intake→verify→locate→review→package→export→delete/reject→respond→certificate
-- Legal holds/exemptions; erasure propagates to all projections.
-- =============================================================================

CREATE TABLE IF NOT EXISTS platform.dsar_requests (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id          uuid NOT NULL REFERENCES public.workspaces(id),
  request_type          text NOT NULL
                        CHECK (request_type IN ('access','rectification','erasure','portability','restriction','objection','withdrawal')),
  stage                 text NOT NULL DEFAULT 'intake'
                        CHECK (stage IN ('intake','identity_verification','locate','review','package','export','delete','reject','respond','certificate','closed')),
  subject_email         text NOT NULL,
  subject_name          text NOT NULL,
  verification_method   text CHECK (verification_method IN ('email_otp','phone_otp','government_id','knowledge_based','in_person')),
  verified_at           timestamptz,
  legal_hold            text CHECK (legal_hold IN ('litigation','regulatory_investigation','audit_requirement','tax_retention','contractual_obligation')),
  exemption             text CHECK (exemption IN ('legal_obligation','public_interest','legitimate_interest','contractual_necessity','vital_interest','manifestly_unfounded')),
  exemption_explanation text,
  deadline_at           timestamptz NOT NULL,
  submitted_at          timestamptz NOT NULL DEFAULT now(),
  completed_at          timestamptz,
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.erasure_propagations (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dsar_id               uuid NOT NULL REFERENCES platform.dsar_requests(id),
  target                text NOT NULL
                        CHECK (target IN ('search_index','knowledge_graph','ai_training','reports','connectors','device_cache','vault','backups')),
  status                text NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending','in_progress','completed','failed','held')),
  item_count            int NOT NULL DEFAULT 0,
  erased_count          int NOT NULL DEFAULT 0,
  held_reason           text,
  started_at            timestamptz,
  completed_at          timestamptz,
  created_at            timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.dsar_certificates (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  dsar_id               uuid NOT NULL REFERENCES platform.dsar_requests(id),
  workspace_id          uuid NOT NULL REFERENCES public.workspaces(id),
  request_type          text NOT NULL,
  subject_name          text NOT NULL,
  completed_stages      text[] NOT NULL DEFAULT '{}',
  erasure_targets       text[] NOT NULL DEFAULT '{}',
  all_propagations_complete boolean NOT NULL DEFAULT false,
  issued_at             timestamptz NOT NULL DEFAULT now(),
  expires_at            timestamptz,
  signature_hash        text NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS platform.legal_holds (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id          uuid NOT NULL REFERENCES public.workspaces(id),
  reason                text NOT NULL
                        CHECK (reason IN ('litigation','regulatory_investigation','audit_requirement','tax_retention','contractual_obligation')),
  document_ids          uuid[] NOT NULL DEFAULT '{}',
  hold_started_at       timestamptz NOT NULL DEFAULT now(),
  hold_expires_at       timestamptz,
  created_by            uuid NOT NULL,
  explanation           text NOT NULL DEFAULT '',
  created_at            timestamptz NOT NULL DEFAULT now()
);

-- ─── Indexes ─────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_dsar_requests_workspace ON platform.dsar_requests(workspace_id);
CREATE INDEX IF NOT EXISTS idx_dsar_requests_stage ON platform.dsar_requests(stage);
CREATE INDEX IF NOT EXISTS idx_dsar_requests_deadline ON platform.dsar_requests(deadline_at);
CREATE INDEX IF NOT EXISTS idx_erasure_propagations_dsar ON platform.erasure_propagations(dsar_id);
CREATE INDEX IF NOT EXISTS idx_erasure_propagations_status ON platform.erasure_propagations(status);
CREATE INDEX IF NOT EXISTS idx_legal_holds_workspace ON platform.legal_holds(workspace_id);

-- ─── Preferences ─────────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('rights_default_deadline_days', 'Default DSAR deadline in days', 'number', '30', 'privacy'),
  ('rights_auto_verify_email', 'Auto-verify if subject email matches', 'boolean', 'false', 'privacy'),
  ('rights_require_certificate', 'Require certificate for closure', 'boolean', 'true', 'privacy'),
  ('rights_erasure_batch_size', 'Max items per erasure batch', 'number', '100', 'advanced')
ON CONFLICT (key) DO NOTHING;

-- ─── Event types ─────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description)
VALUES
  ('rights.request_submitted', 1, 'domain', 'A DSAR request was submitted'),
  ('rights.identity_verified', 1, 'audit', 'Subject identity was verified'),
  ('rights.identity_failed', 1, 'audit', 'Subject identity verification failed'),
  ('rights.data_located', 1, 'domain', 'Subject data was located across systems'),
  ('rights.data_reviewed', 1, 'domain', 'Located data was reviewed for response'),
  ('rights.export_packaged', 1, 'domain', 'Data export package was created'),
  ('rights.erasure_started', 1, 'audit', 'Erasure propagation started'),
  ('rights.erasure_completed', 1, 'audit', 'Erasure propagation completed for a target'),
  ('rights.erasure_held', 1, 'audit', 'Erasure was held due to legal hold'),
  ('rights.request_rejected', 1, 'domain', 'A DSAR request was rejected'),
  ('rights.response_sent', 1, 'domain', 'Response was sent to the data subject'),
  ('rights.certificate_issued', 1, 'audit', 'Completion certificate was issued'),
  ('rights.legal_hold_created', 1, 'audit', 'A legal hold was placed on documents'),
  ('rights.legal_hold_released', 1, 'audit', 'A legal hold was released'),
  ('rights.exemption_applied', 1, 'audit', 'An exemption was applied to a request'),
  ('rights.deadline_approaching', 1, 'domain', 'DSAR deadline is approaching')
ON CONFLICT (type) DO NOTHING;

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE platform.dsar_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.erasure_propagations ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.dsar_certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.legal_holds ENABLE ROW LEVEL SECURITY;

CREATE POLICY dsar_requests_workspace ON platform.dsar_requests
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY erasure_propagations_dsar ON platform.erasure_propagations
  USING (dsar_id IN (
    SELECT id FROM platform.dsar_requests
    WHERE workspace_id = current_setting('app.workspace_id', true)::uuid
  ));
CREATE POLICY dsar_certificates_workspace ON platform.dsar_certificates
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY legal_holds_workspace ON platform.legal_holds
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
