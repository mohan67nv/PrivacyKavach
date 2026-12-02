-- =============================================================================
-- Platform S6.5 — Accessibility + Launch (GA)
-- Independent WCAG 2.2 AA audit; High Contrast AAA; screen-reader/keyboard/zoom/
-- reduced-motion/real-device matrices; release waves + rollback; M6=GA.
-- =============================================================================

BEGIN;

-- ─── 1. a11y_audits ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.a11y_audits (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id),
  audit_type      text NOT NULL CHECK (audit_type IN ('automated','manual','screen_reader','keyboard','zoom','reduced_motion','real_device')),
  wcag_level      text NOT NULL DEFAULT 'aa' CHECK (wcag_level IN ('a','aa','aaa')),
  client          text NOT NULL CHECK (client IN ('mobile_ios','mobile_android','web_dashboard','web_pwa')),
  status          text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','in_progress','passed','failed','remediated')),
  findings_count  integer DEFAULT 0,
  critical_count  integer DEFAULT 0,
  report_url      text,
  started_at      timestamptz,
  completed_at    timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.a11y_audits ENABLE ROW LEVEL SECURITY;

-- ─── 2. contrast_results ────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.contrast_results (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id),
  target          text NOT NULL CHECK (target IN ('aa_4_5','aaa_7_0')),
  foreground      text NOT NULL,
  background      text NOT NULL,
  ratio           numeric(5,2) NOT NULL,
  passes          boolean NOT NULL DEFAULT false,
  client          text NOT NULL CHECK (client IN ('mobile_ios','mobile_android','web_dashboard','web_pwa')),
  tested_at       timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.contrast_results ENABLE ROW LEVEL SECURITY;

-- ─── 3. assistive_tech_results ──────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.assistive_tech_results (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id),
  technology      text NOT NULL CHECK (technology IN ('voiceover','talkback','nvda','jaws','switch_control')),
  client          text NOT NULL CHECK (client IN ('mobile_ios','mobile_android','web_dashboard','web_pwa')),
  passed          boolean NOT NULL DEFAULT false,
  issues_found    integer NOT NULL DEFAULT 0,
  notes           text,
  tested_at       timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.assistive_tech_results ENABLE ROW LEVEL SECURITY;

-- ─── 4. release_waves ───────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.release_waves (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id        uuid NOT NULL REFERENCES public.workspaces(id),
  stage               text NOT NULL CHECK (stage IN ('canary','beta','staged_rollout','general_availability','rollback')),
  percentage          text NOT NULL DEFAULT 'ten' CHECK (percentage IN ('ten','twenty_five','fifty','seventy_five','hundred')),
  client              text NOT NULL CHECK (client IN ('mobile_ios','mobile_android','web_dashboard','web_pwa')),
  started_at          timestamptz NOT NULL DEFAULT now(),
  completed_at        timestamptz,
  error_count         integer NOT NULL DEFAULT 0,
  rollback_triggered  boolean NOT NULL DEFAULT false
);
ALTER TABLE platform.release_waves ENABLE ROW LEVEL SECURITY;

-- ─── 5. launch_checklists ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.launch_checklists (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id),
  ga_readiness    jsonb NOT NULL DEFAULT '{}'::jsonb,
  signed_off_by   uuid,
  signed_off_at   timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.launch_checklists ENABLE ROW LEVEL SECURITY;

-- ─── Preferences ────────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('accessibility_target_level',           'Target WCAG conformance level (a, aa, aaa)',          'text',    'aa',   'accessibility'),
  ('accessibility_auto_audit_on_deploy',   'Automatically run a11y audit on each deploy',        'boolean', 'true', 'accessibility'),
  ('launch_canary_duration_hours',         'Hours to hold canary before promoting',              'number',  '24',   'advanced'),
  ('launch_rollback_threshold_errors',     'Error count threshold that triggers auto-rollback',  'number',  '10',   'advanced')
ON CONFLICT (key) DO NOTHING;

-- ─── Events ─────────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description) VALUES
  ('accessibility.audit_started',       1, 'domain', 'An accessibility audit was started'),
  ('accessibility.audit_passed',        1, 'domain', 'An accessibility audit passed'),
  ('accessibility.audit_failed',        1, 'domain', 'An accessibility audit failed'),
  ('accessibility.contrast_validated',  1, 'domain', 'A contrast check validated successfully'),
  ('accessibility.contrast_failed',     1, 'domain', 'A contrast check failed'),
  ('accessibility.assistive_tech_passed', 1, 'domain', 'An assistive technology test passed'),
  ('accessibility.real_device_tested',  1, 'domain', 'A real device test was completed'),
  ('launch.canary_started',             1, 'domain', 'A canary release was started'),
  ('launch.staged_rollout',             1, 'domain', 'A staged rollout was advanced'),
  ('launch.promoted',                   1, 'domain', 'A release was promoted to next stage'),
  ('launch.rollback_triggered',         1, 'audit',  'A rollback was triggered'),
  ('launch.ga_reached',                 1, 'domain', 'General availability was reached'),
  ('launch.checklist_signed',           1, 'audit',  'A launch checklist was signed off'),
  ('launch.rollback_completed',         1, 'audit',  'A rollback was completed')
ON CONFLICT (type) DO NOTHING;

COMMIT;
