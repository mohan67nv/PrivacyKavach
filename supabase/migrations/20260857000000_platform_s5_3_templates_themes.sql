-- =============================================================================
-- Platform S5.3 — Templates + Themes to D2 Maturity
--
-- Every canonical §20.7.1 descriptor passes roles, permissions, terminology,
-- nav, widgets, workflows, reports, onboarding, theme and known-limitations
-- contract; all seven themes pass their maturity-specific a11y/visual matrix;
-- co-branding passes contrast.
-- =============================================================================

-- ─── Tables ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.template_contracts (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  template_id   text NOT NULL CHECK (template_id IN ('individual','ca','lawyer','financial_advisor','sme','hospital','school','enterprise','government','custom_organization','family')),
  maturity      text NOT NULL CHECK (maturity IN ('ready','beta','preview','early_access','coming_soon')),
  selectability text NOT NULL CHECK (selectability IN ('selectable','contact','not_selectable')),
  capabilities  jsonb NOT NULL DEFAULT '[]',
  roles         jsonb NOT NULL DEFAULT '[]',
  permissions   jsonb NOT NULL DEFAULT '[]',
  terminology   jsonb NOT NULL DEFAULT '[]',
  onboarding_steps jsonb NOT NULL DEFAULT '[]',
  nav_sections  jsonb NOT NULL DEFAULT '[]',
  default_widgets jsonb NOT NULL DEFAULT '[]',
  quick_actions jsonb NOT NULL DEFAULT '[]',
  workflows     jsonb NOT NULL DEFAULT '[]',
  reports       jsonb NOT NULL DEFAULT '[]',
  policy_defaults jsonb NOT NULL DEFAULT '[]',
  theme         text NOT NULL DEFAULT 'light' CHECK (theme IN ('light','dark','wise_green','high_contrast','obsidian','terracotta','forest','ocean','royal_purple')),
  localization  jsonb NOT NULL DEFAULT '[]',
  known_limitations jsonb NOT NULL DEFAULT '[]',
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.seed_packs (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  template_id   text NOT NULL CHECK (template_id IN ('individual','ca','lawyer','financial_advisor','sme','hospital','school','enterprise','government','custom_organization','family')),
  status        text NOT NULL DEFAULT 'available' CHECK (status IN ('available','generating','applied','failed')),
  version       int NOT NULL DEFAULT 1,
  applied_at    timestamptz,
  failed_reason text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.terminology_entries (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  template_id   text NOT NULL CHECK (template_id IN ('individual','ca','lawyer','financial_advisor','sme','hospital','school','enterprise','government','custom_organization','family')),
  key           text NOT NULL,
  label         text NOT NULL,
  plural        text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, template_id, key)
);

CREATE TABLE IF NOT EXISTS platform.theme_maturity_registry (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  theme_id        text NOT NULL CHECK (theme_id IN ('light','dark','wise_green','high_contrast','obsidian','terracotta','forest','ocean','royal_purple')),
  maturity        text NOT NULL CHECK (maturity IN ('ready','beta','preview','early_access','coming_soon')),
  a11y_score      numeric(5,2) NOT NULL DEFAULT 0,
  contrast_aa_pass boolean NOT NULL DEFAULT false,
  contrast_aaa_pass boolean NOT NULL DEFAULT false,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (theme_id)
);

CREATE TABLE IF NOT EXISTS platform.cobrand_configs (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  mode            text NOT NULL DEFAULT 'none' CHECK (mode IN ('none','logo_only','logo_and_colors','full_custom')),
  logo_url        text,
  primary_color   text,
  secondary_color text,
  contrast_ratio  numeric(5,2),
  meets_contrast_aa boolean NOT NULL DEFAULT false,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workspace_id)
);

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE platform.template_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.seed_packs ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.terminology_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.theme_maturity_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.cobrand_configs ENABLE ROW LEVEL SECURITY;

CREATE POLICY template_contracts_workspace ON platform.template_contracts
  FOR ALL USING (workspace_id = current_setting('app.current_workspace_id', true)::uuid);

CREATE POLICY seed_packs_workspace ON platform.seed_packs
  FOR ALL USING (workspace_id = current_setting('app.current_workspace_id', true)::uuid);

CREATE POLICY terminology_entries_workspace ON platform.terminology_entries
  FOR ALL USING (workspace_id = current_setting('app.current_workspace_id', true)::uuid);

CREATE POLICY theme_maturity_registry_public ON platform.theme_maturity_registry
  FOR SELECT USING (true);

CREATE POLICY cobrand_configs_workspace ON platform.cobrand_configs
  FOR ALL USING (workspace_id = current_setting('app.current_workspace_id', true)::uuid);

-- ─── Preferences ─────────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('templates_auto_apply_seed', 'Automatically apply seed pack when template is selected', 'boolean', 'true', 'advanced'),
  ('templates_show_limitations', 'Show known limitations notice for preview/beta templates', 'boolean', 'true', 'advanced'),
  ('themes_allow_cobranding', 'Allow workspace co-branding customization', 'boolean', 'false', 'appearance'),
  ('themes_enforce_contrast_aa', 'Enforce WCAG AA contrast ratio for co-brand colors', 'boolean', 'true', 'accessibility')
ON CONFLICT (key) DO NOTHING;

-- ─── Events ──────────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description)
VALUES
  ('template.contract_validated', 1, 'domain', 'A template contract was validated'),
  ('template.seed_applied', 1, 'domain', 'A seed pack was applied to a workspace'),
  ('template.seed_failed', 1, 'audit', 'A seed pack application failed'),
  ('template.terminology_loaded', 1, 'domain', 'Terminology pack was loaded for a template'),
  ('template.widget_pack_applied', 1, 'domain', 'Widget pack was applied to a workspace'),
  ('template.nav_configured', 1, 'domain', 'Navigation was configured for a template'),
  ('template.role_pack_applied', 1, 'domain', 'Role pack was applied to a workspace'),
  ('template.maturity_upgraded', 1, 'domain', 'A template maturity level was upgraded'),
  ('template.limitation_acknowledged', 1, 'audit', 'A known limitation was acknowledged by user'),
  ('theme.cobrand_applied', 1, 'domain', 'Co-branding was applied to a workspace'),
  ('theme.cobrand_rejected_contrast', 1, 'audit', 'Co-brand colors rejected due to insufficient contrast'),
  ('theme.maturity_changed', 1, 'domain', 'A theme maturity level changed'),
  ('theme.preview_enabled', 1, 'domain', 'A preview theme was enabled for a workspace'),
  ('theme.accessibility_validated', 1, 'audit', 'Theme accessibility was validated')
ON CONFLICT (type) DO NOTHING;

-- ─── Seed theme maturity registry ────────────────────────────────────────────

INSERT INTO platform.theme_maturity_registry (theme_id, maturity, a11y_score, contrast_aa_pass, contrast_aaa_pass)
VALUES
  ('light', 'ready', 98.00, true, true),
  ('dark', 'ready', 96.00, true, true),
  ('wise_green', 'ready', 94.00, true, false),
  ('high_contrast', 'ready', 100.00, true, true),
  ('obsidian', 'preview', 85.00, true, false),
  ('terracotta', 'beta', 88.00, true, false),
  ('forest', 'preview', 82.00, true, false),
  ('ocean', 'preview', 80.00, true, false),
  ('royal_purple', 'preview', 78.00, false, false)
ON CONFLICT (theme_id) DO NOTHING;
