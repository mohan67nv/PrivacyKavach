-- =============================================================================
-- Platform S5.4 — EA Surfaces
-- Advanced-automation EA (policy-gated, human-approval); e-sign waitlist card;
-- desktop/extension/relay waitlist cards.
-- =============================================================================

BEGIN;

-- ─── 1. ea_features ──────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.ea_features (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  feature     text NOT NULL CHECK (feature IN ('advanced_automation','e_sign','desktop_agent','browser_extension','on_prem_relay')),
  status      text NOT NULL DEFAULT 'announced' CHECK (status IN ('announced','waitlist_open','limited_access','general_access','sunset')),
  title       text NOT NULL,
  description text NOT NULL DEFAULT '',
  announced_at      timestamptz,
  waitlist_opens_at timestamptz,
  limited_access_at timestamptz,
  general_access_at timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (feature)
);
ALTER TABLE platform.ea_features ENABLE ROW LEVEL SECURITY;

-- ─── 2. waitlist_entries ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.waitlist_entries (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id),
  feature       text NOT NULL CHECK (feature IN ('advanced_automation','e_sign','desktop_agent','browser_extension','on_prem_relay')),
  user_id       uuid NOT NULL,
  status        text NOT NULL DEFAULT 'not_joined' CHECK (status IN ('not_joined','joined','approved','active','declined')),
  position      integer,
  joined_at     timestamptz NOT NULL DEFAULT now(),
  approved_at   timestamptz,
  declined_at   timestamptz,
  UNIQUE (workspace_id, feature, user_id)
);
ALTER TABLE platform.waitlist_entries ENABLE ROW LEVEL SECURITY;

-- ─── 3. automation_rules ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.automation_rules (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id          uuid NOT NULL REFERENCES public.workspaces(id),
  name                  text NOT NULL,
  trigger               text NOT NULL CHECK (trigger IN ('policy_violation','schedule','threshold_breach','manual')),
  action                text NOT NULL CHECK (action IN ('notify','flag','quarantine','escalate','auto_remediate')),
  approval_requirement  text NOT NULL DEFAULT 'single_approver' CHECK (approval_requirement IN ('none','single_approver','multi_approver','admin_only')),
  policy_id             uuid,
  enabled               boolean NOT NULL DEFAULT true,
  created_by            uuid NOT NULL,
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.automation_rules ENABLE ROW LEVEL SECURITY;

-- ─── 4. automation_executions ────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.automation_executions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id),
  rule_id         uuid NOT NULL REFERENCES platform.automation_rules(id),
  trigger_event   text NOT NULL,
  action          text NOT NULL CHECK (action IN ('notify','flag','quarantine','escalate','auto_remediate')),
  status          text NOT NULL DEFAULT 'pending_approval' CHECK (status IN ('pending_approval','approved','rejected','executed','blocked')),
  approved_by     uuid,
  executed_at     timestamptz,
  blocked_reason  text,
  created_at      timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.automation_executions ENABLE ROW LEVEL SECURITY;

-- ─── 5. approval_requests ────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.approval_requests (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id),
  execution_id    uuid NOT NULL REFERENCES platform.automation_executions(id),
  rule_id         uuid NOT NULL REFERENCES platform.automation_rules(id),
  requested_by    uuid NOT NULL,
  approved_by     uuid,
  rejected_by     uuid,
  status          text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','expired')),
  expires_at      timestamptz NOT NULL DEFAULT (now() + interval '24 hours'),
  created_at      timestamptz NOT NULL DEFAULT now(),
  resolved_at     timestamptz
);
ALTER TABLE platform.approval_requests ENABLE ROW LEVEL SECURITY;

-- ─── Preferences ─────────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('ea_show_coming_soon',              'Show coming-soon EA cards in dashboard',        'boolean', 'true',  'advanced'),
  ('ea_automation_require_approval',   'Require approval for automation execution',     'boolean', 'true',  'privacy'),
  ('ea_waitlist_notifications',        'Send notifications for waitlist status changes', 'boolean', 'true',  'notification'),
  ('ea_advanced_automation_enabled',   'Enable advanced automation features',           'boolean', 'false', 'advanced')
ON CONFLICT (key) DO NOTHING;

-- ─── Events ──────────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description) VALUES
  ('ea.feature_announced',    1, 'domain', 'An EA feature was announced'),
  ('ea.waitlist_joined',      1, 'domain', 'A user joined an EA waitlist'),
  ('ea.waitlist_approved',    1, 'domain', 'A waitlist entry was approved'),
  ('ea.waitlist_declined',    1, 'domain', 'A waitlist entry was declined'),
  ('ea.automation_created',   1, 'domain', 'An automation rule was created'),
  ('ea.automation_triggered', 1, 'domain', 'An automation rule was triggered'),
  ('ea.automation_executed',  1, 'audit',  'An automation was executed'),
  ('ea.automation_blocked',   1, 'audit',  'An automation was blocked'),
  ('ea.approval_requested',   1, 'domain', 'An automation approval was requested'),
  ('ea.approval_granted',     1, 'audit',  'An automation approval was granted'),
  ('ea.approval_rejected',    1, 'audit',  'An automation approval was rejected'),
  ('ea.card_viewed',          1, 'analytics', 'An EA card was viewed'),
  ('ea.card_dismissed',       1, 'analytics', 'An EA card was dismissed'),
  ('ea.feature_graduated',    1, 'domain', 'An EA feature graduated to GA')
ON CONFLICT (type) DO NOTHING;

COMMIT;
