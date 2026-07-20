-- =============================================================================
-- Platform S4.4 — Compliance Center
-- Grievance, breach, RoPA, policy docs, consent templates, statutory timers.
-- =============================================================================

CREATE TABLE IF NOT EXISTS platform.grievances (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id      uuid NOT NULL REFERENCES public.workspaces(id),
  status            text NOT NULL DEFAULT 'submitted'
                    CHECK (status IN ('submitted','acknowledged','investigating','resolved','escalated','closed')),
  submitter_email   text NOT NULL,
  subject           text NOT NULL,
  description       text NOT NULL DEFAULT '',
  acknowledged_at   timestamptz,
  resolved_at       timestamptz,
  deadline_at       timestamptz NOT NULL,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.breach_assessments (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id          uuid NOT NULL REFERENCES public.workspaces(id),
  severity              text NOT NULL DEFAULT 'medium'
                        CHECK (severity IN ('low','medium','high','critical')),
  status                text NOT NULL DEFAULT 'detected'
                        CHECK (status IN ('detected','assessing','contained','notifying','notified','remediated','closed')),
  affected_count        int NOT NULL DEFAULT 0,
  data_categories       text[] NOT NULL DEFAULT '{}',
  detected_at           timestamptz NOT NULL DEFAULT now(),
  contained_at          timestamptz,
  notified_at           timestamptz,
  notification_channels text[] NOT NULL DEFAULT '{}',
  regulator_notified    boolean NOT NULL DEFAULT false,
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.ropa_entries (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id      uuid NOT NULL REFERENCES public.workspaces(id),
  category          text NOT NULL
                    CHECK (category IN ('collection','storage','processing','sharing','deletion','cross_border')),
  purpose           text NOT NULL,
  data_categories   text[] NOT NULL DEFAULT '{}',
  legal_basis       text NOT NULL DEFAULT '',
  retention_days    int NOT NULL DEFAULT 365,
  cross_border      boolean NOT NULL DEFAULT false,
  last_reviewed_at  timestamptz NOT NULL DEFAULT now(),
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.policy_documents (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id      uuid NOT NULL REFERENCES public.workspaces(id),
  title             text NOT NULL,
  version           int NOT NULL DEFAULT 1,
  status            text NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft','under_review','approved','published','archived')),
  language          text NOT NULL DEFAULT 'en'
                    CHECK (language IN ('en','hi','ta','te','mr','bn','gu','kn')),
  content_hash      text NOT NULL DEFAULT '',
  published_at      timestamptz,
  approved_by       uuid,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.consent_templates (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id        uuid NOT NULL REFERENCES public.workspaces(id),
  channel             text NOT NULL
                      CHECK (channel IN ('web_form','whatsapp','sms','in_app','guardian','verbal_recorded')),
  language            text NOT NULL DEFAULT 'en'
                      CHECK (language IN ('en','hi','ta','te','mr','bn','gu','kn')),
  purpose             text NOT NULL,
  template_body       text NOT NULL DEFAULT '',
  guardian_required   boolean NOT NULL DEFAULT false,
  version             int NOT NULL DEFAULT 1,
  created_at          timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.statutory_timers (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id      uuid NOT NULL REFERENCES public.workspaces(id),
  timer_type        text NOT NULL
                    CHECK (timer_type IN ('breach_notification_72h','dsar_response_30d','grievance_acknowledgement_48h','grievance_resolution_30d','consent_withdrawal_7d','data_retention_expiry')),
  entity_id         uuid NOT NULL,
  started_at        timestamptz NOT NULL DEFAULT now(),
  deadline_at       timestamptz NOT NULL,
  completed_at      timestamptz,
  breached          boolean NOT NULL DEFAULT false,
  created_at        timestamptz NOT NULL DEFAULT now()
);

-- ─── Indexes ─────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_grievances_workspace ON platform.grievances(workspace_id);
CREATE INDEX IF NOT EXISTS idx_grievances_status ON platform.grievances(status);
CREATE INDEX IF NOT EXISTS idx_breach_workspace ON platform.breach_assessments(workspace_id);
CREATE INDEX IF NOT EXISTS idx_breach_severity ON platform.breach_assessments(severity);
CREATE INDEX IF NOT EXISTS idx_ropa_workspace ON platform.ropa_entries(workspace_id);
CREATE INDEX IF NOT EXISTS idx_policy_docs_workspace ON platform.policy_documents(workspace_id);
CREATE INDEX IF NOT EXISTS idx_consent_templates_workspace ON platform.consent_templates(workspace_id);
CREATE INDEX IF NOT EXISTS idx_statutory_timers_workspace ON platform.statutory_timers(workspace_id);
CREATE INDEX IF NOT EXISTS idx_statutory_timers_deadline ON platform.statutory_timers(deadline_at);

-- ─── Preferences ─────────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('compliance_grievance_deadline_hours', 'Grievance acknowledgement deadline hours', 'number', '48', 'privacy'),
  ('compliance_breach_auto_notify', 'Auto-notify on critical breach', 'boolean', 'true', 'notification'),
  ('compliance_ropa_review_days', 'Days between RoPA reviews', 'number', '90', 'advanced'),
  ('compliance_default_language', 'Default template language', 'text', '"en"', 'advanced')
ON CONFLICT (key) DO NOTHING;

-- ─── Event types ─────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description)
VALUES
  ('compliance.grievance_submitted', 1, 'domain', 'A grievance was submitted'),
  ('compliance.grievance_acknowledged', 1, 'domain', 'A grievance was acknowledged'),
  ('compliance.grievance_resolved', 1, 'domain', 'A grievance was resolved'),
  ('compliance.grievance_escalated', 1, 'audit', 'A grievance was escalated'),
  ('compliance.breach_detected', 1, 'audit', 'A data breach was detected'),
  ('compliance.breach_assessed', 1, 'audit', 'A breach severity was assessed'),
  ('compliance.breach_contained', 1, 'audit', 'A breach was contained'),
  ('compliance.breach_notified', 1, 'audit', 'Affected parties were notified of breach'),
  ('compliance.regulator_notified', 1, 'audit', 'Regulator was notified of breach'),
  ('compliance.ropa_updated', 1, 'domain', 'RoPA entry was updated'),
  ('compliance.policy_published', 1, 'domain', 'Privacy policy was published'),
  ('compliance.policy_versioned', 1, 'domain', 'Privacy policy version was created'),
  ('compliance.consent_template_created', 1, 'domain', 'Consent template was created'),
  ('compliance.timer_started', 1, 'domain', 'A statutory timer was started'),
  ('compliance.timer_completed', 1, 'domain', 'A statutory timer was completed'),
  ('compliance.timer_breached', 1, 'audit', 'A statutory timer was breached')
ON CONFLICT (type) DO NOTHING;

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE platform.grievances ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.breach_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.ropa_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.policy_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.consent_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.statutory_timers ENABLE ROW LEVEL SECURITY;

CREATE POLICY grievances_workspace ON platform.grievances
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY breach_workspace ON platform.breach_assessments
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY ropa_workspace ON platform.ropa_entries
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY policy_docs_workspace ON platform.policy_documents
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY consent_templates_workspace ON platform.consent_templates
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY statutory_timers_workspace ON platform.statutory_timers
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
