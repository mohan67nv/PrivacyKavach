-- =============================================================================
-- Platform S6.3 — Localization + Telemetry Completion
-- All strings externalized; locale/RTL cascade; D15 schema proves no content,
-- pseudonym rotation, retention/opt-out and published policy.
-- =============================================================================

-- ─── locale_configs ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.locale_configs (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  locale          text NOT NULL DEFAULT 'en_in'
                    CHECK (locale IN ('en_in','hi','mr','ta','te','kn','gu','bn','ml','pa')),
  direction       text NOT NULL DEFAULT 'ltr'
                    CHECK (direction IN ('ltr','rtl')),
  fallback_locale text NOT NULL DEFAULT 'en_in'
                    CHECK (fallback_locale IN ('en_in','hi','mr','ta','te','kn','gu','bn','ml','pa')),
  status          text NOT NULL DEFAULT 'complete'
                    CHECK (status IN ('complete','partial','machine_translated','missing')),
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_locale_configs_workspace ON platform.locale_configs(workspace_id);

ALTER TABLE platform.locale_configs ENABLE ROW LEVEL SECURITY;

-- ─── string_bundles ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.string_bundles (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  locale          text NOT NULL DEFAULT 'en_in'
                    CHECK (locale IN ('en_in','hi','mr','ta','te','kn','gu','bn','ml','pa')),
  category        text NOT NULL DEFAULT 'ui_label'
                    CHECK (category IN ('ui_label','error_message','notification','legal','onboarding','help')),
  key             text NOT NULL,
  value           text NOT NULL DEFAULT '',
  status          text NOT NULL DEFAULT 'complete'
                    CHECK (status IN ('complete','partial','machine_translated','missing')),
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_string_bundles_workspace ON platform.string_bundles(workspace_id);
CREATE INDEX IF NOT EXISTS idx_string_bundles_locale ON platform.string_bundles(locale);

ALTER TABLE platform.string_bundles ENABLE ROW LEVEL SECURITY;

-- ─── telemetry_policies ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.telemetry_policies (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id        uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  schema              text NOT NULL DEFAULT 'interaction'
                        CHECK (schema IN ('interaction','navigation','performance','error','feature_usage')),
  retention           text NOT NULL DEFAULT 'thirty_days'
                        CHECK (retention IN ('session_only','seven_days','thirty_days','ninety_days')),
  pseudonym_strategy  text NOT NULL DEFAULT 'rotating_id'
                        CHECK (pseudonym_strategy IN ('rotating_id','workspace_hash','none')),
  opt_out_level       text NOT NULL DEFAULT 'essential_only'
                        CHECK (opt_out_level IN ('full_opt_out','essential_only','custom')),
  content_blocked     boolean NOT NULL DEFAULT true,
  published           boolean NOT NULL DEFAULT false,
  published_at        timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_telemetry_policies_workspace ON platform.telemetry_policies(workspace_id);

ALTER TABLE platform.telemetry_policies ENABLE ROW LEVEL SECURITY;

-- ─── pseudonym_records ──────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.pseudonym_records (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_hash       text NOT NULL,
  rotating_id     text NOT NULL,
  strategy        text NOT NULL DEFAULT 'rotating_id'
                    CHECK (strategy IN ('rotating_id','workspace_hash','none')),
  rotated_at      timestamptz NOT NULL DEFAULT now(),
  expires_at      timestamptz NOT NULL DEFAULT now() + interval '7 days',
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pseudonym_records_workspace ON platform.pseudonym_records(workspace_id);
CREATE INDEX IF NOT EXISTS idx_pseudonym_records_user_hash ON platform.pseudonym_records(user_hash);

ALTER TABLE platform.pseudonym_records ENABLE ROW LEVEL SECURITY;

-- ─── opt_out_configs ────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.opt_out_configs (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id        uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  level               text NOT NULL DEFAULT 'essential_only'
                        CHECK (level IN ('full_opt_out','essential_only','custom')),
  schemas_opted_out   text[] NOT NULL DEFAULT '{}',
  retention_override  text CHECK (retention_override IS NULL OR retention_override IN ('session_only','seven_days','thirty_days','ninety_days')),
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_opt_out_configs_workspace ON platform.opt_out_configs(workspace_id);

ALTER TABLE platform.opt_out_configs ENABLE ROW LEVEL SECURITY;

-- ─── Preferences ────────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('localization_default_locale', 'Default locale for the workspace', 'text', 'en_in', 'appearance'),
  ('localization_fallback_locale', 'Fallback locale when primary has missing strings', 'text', 'en_in', 'appearance'),
  ('telemetry_retention_default', 'Default telemetry retention period', 'text', 'thirty_days', 'privacy'),
  ('telemetry_pseudonym_rotation_days', 'Days between pseudonym rotation', 'number', '7', 'privacy')
ON CONFLICT (key) DO NOTHING;

-- ─── Events ─────────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description)
VALUES
  ('localization.locale_changed', 1, 'domain', 'User locale was changed'),
  ('localization.strings_loaded', 1, 'domain', 'String bundle was loaded for a locale'),
  ('localization.missing_detected', 1, 'domain', 'Missing strings were detected for a locale'),
  ('localization.bundle_updated', 1, 'domain', 'A string bundle was updated'),
  ('localization.rtl_activated', 1, 'domain', 'RTL layout was activated for a locale'),
  ('telemetry.schema_validated', 1, 'audit', 'Telemetry schema was validated (D15 compliance)'),
  ('telemetry.opt_out_changed', 1, 'audit', 'Telemetry opt-out level was changed'),
  ('telemetry.pseudonym_rotated', 1, 'audit', 'Pseudonym was rotated for a user'),
  ('telemetry.retention_applied', 1, 'audit', 'Telemetry retention policy was applied'),
  ('telemetry.content_violation_blocked', 1, 'audit', 'Content in telemetry was blocked (D15 enforcement)'),
  ('telemetry.policy_published', 1, 'audit', 'Telemetry policy was published'),
  ('telemetry.export_requested', 1, 'audit', 'Telemetry data export was requested'),
  ('telemetry.purge_completed', 1, 'audit', 'Telemetry data purge was completed'),
  ('localization.completeness_updated', 1, 'analytics', 'Locale completeness percentage was updated')
ON CONFLICT (type) DO NOTHING;
