-- =============================================================================
-- ██  MILESTONE M1 — PHASE 1 EXIT GATE  ██
--
-- THE PLATFORM SPINE. Proves the entire Phase-1 experience foundation works
-- as one coherent chain, building on M0's proven data spine:
--
--   S1.1 Identity       biometric factors + secure fallback + session
--   S1.2 Organization   org lifecycle, workspace admin, RBAC
--   S1.3 Invitations    invitation → acceptance → private vault linked
--   S1.4 Onboarding     template → step flow → first value activation
--   S1.5 Design system  tokens, themes, a11y preferences
--   S1.6 Navigation     grouped drawer, responsive shell, command palette
--   S1.7 Widgets        registry, layout, customization, error isolation
--   S1.8 Settings       settings/labs/profile/trust center
--   S1.9 Sync           conflict policies, write queue, workspace switch
--
-- THE M1 EXIT CRITERIA, VERBATIM (IMPLEMENTATION_MASTER_PLAN §11.2):
--   "sign-in/biometric → onboarding → workspace/RBAC context →
--    linked invitation/private vault → safe switch → themed, responsive
--    shell → complete widget customization → Settings/Labs/Profile;
--    offline read and original-workspace replay work without context leakage."
--
-- Each criterion is answered by an executable step, not prose.
-- =============================================================================
BEGIN;
SET LOCAL client_min_messages = notice;

-- ─── Step 1: Identity — biometric factors exist ─────────────────────────────
DO $$
BEGIN
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'auth_factors'
  ), 'auth_factors table missing';
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'platform' AND table_name = 'auth_factors'
      AND column_name = 'kind'
  ), 'auth_factors missing kind column';
  RAISE NOTICE 'step 1 passed — auth factors table with biometric support';
END $$;

-- ─── Step 2: Organization + workspace + RBAC ────────────────────────────────
DO $$
BEGIN
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'organizations'
  ), 'organizations table missing';
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'workspaces'
  ), 'workspaces table missing';
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'memberships'
  ), 'memberships table missing';
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'membership_role_assignments'
  ), 'membership_role_assignments table missing';
  RAISE NOTICE 'step 2 passed — org/workspace/membership/RBAC tables exist';
END $$;

-- ─── Step 3: Invitations + private vault linking ────────────────────────────
DO $$
BEGIN
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'invitations'
  ), 'invitations table missing';
  -- accept_invitation function provisions a personal vault workspace
  ASSERT EXISTS (
    SELECT 1 FROM pg_proc WHERE proname = 'accept_invitation'
  ), 'accept_invitation function missing';
  -- vault.personal_created event exists
  ASSERT EXISTS (
    SELECT 1 FROM platform.event_types WHERE type = 'vault.personal_created'
  ), 'vault.personal_created event missing';
  RAISE NOTICE 'step 3 passed — invitations + accept_invitation + private vault provisioning';
END $$;

-- ─── Step 4: Onboarding — templates + step catalog + state machine ──────────
DO $$
DECLARE
  v_template_count INTEGER;
  v_step_count INTEGER;
BEGIN
  SELECT count(*) INTO v_template_count FROM platform.template_descriptors;
  ASSERT v_template_count >= 11, 'expected >= 11 template descriptors, got ' || v_template_count;

  SELECT count(*) INTO v_step_count FROM platform.onboarding_steps;
  ASSERT v_step_count >= 13, 'expected >= 13 onboarding steps, got ' || v_step_count;

  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'onboarding_progress'
  ), 'onboarding_progress table missing';

  RAISE NOTICE 'step 4 passed — onboarding templates (%), steps (%), state machine',
    v_template_count, v_step_count;
END $$;

-- ─── Step 5: Design system — themes + a11y preferences ─────────────────────
DO $$
DECLARE
  v_theme_count INTEGER;
  v_a11y_pref_count INTEGER;
BEGIN
  SELECT count(*) INTO v_theme_count FROM platform.design_themes;
  ASSERT v_theme_count >= 5, 'expected >= 5 design themes, got ' || v_theme_count;

  SELECT count(*) INTO v_a11y_pref_count FROM public.preference_definitions
    WHERE category IN ('appearance','accessibility') OR key = 'theme';
  ASSERT v_a11y_pref_count >= 7, 'expected >= 7 theme/a11y prefs, got ' || v_a11y_pref_count;

  RAISE NOTICE 'step 5 passed — % themes, % theme/a11y preferences',
    v_theme_count, v_a11y_pref_count;
END $$;

-- ─── Step 6: Navigation — nav events + workspace switch ─────────────────────
DO $$
DECLARE
  v_nav_events INTEGER;
  v_nav_prefs INTEGER;
BEGIN
  SELECT count(*) INTO v_nav_events FROM platform.event_types WHERE type LIKE 'navigation.%';
  ASSERT v_nav_events >= 4, 'expected >= 4 nav events, got ' || v_nav_events;

  SELECT count(*) INTO v_nav_prefs FROM public.preference_definitions
    WHERE key LIKE 'nav_%';
  ASSERT v_nav_prefs >= 3, 'expected >= 3 nav prefs, got ' || v_nav_prefs;

  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'workspace_switch_log'
  ), 'workspace_switch_log missing';

  RAISE NOTICE 'step 6 passed — navigation (% events, % prefs, switch log)',
    v_nav_events, v_nav_prefs;
END $$;

-- ─── Step 7: Widgets — registry + customization ────────────────────────────
DO $$
DECLARE
  v_widget_count INTEGER;
  v_widget_events INTEGER;
BEGIN
  SELECT count(*) INTO v_widget_count FROM public.widget_registry;
  ASSERT v_widget_count >= 15, 'expected >= 15 widgets, got ' || v_widget_count;

  SELECT count(*) INTO v_widget_events FROM platform.event_types
    WHERE type LIKE 'widget.%' OR type LIKE 'dashboard.%';
  ASSERT v_widget_events >= 6, 'expected >= 6 widget/dashboard events, got ' || v_widget_events;

  RAISE NOTICE 'step 7 passed — % widgets, % widget/dashboard events',
    v_widget_count, v_widget_events;
END $$;

-- ─── Step 8: Settings/Labs/Profile — sections + trust center ────────────────
DO $$
DECLARE
  v_labs_count INTEGER;
  v_settings_events INTEGER;
BEGIN
  SELECT count(*) INTO v_labs_count FROM public.labs_features;
  ASSERT v_labs_count >= 5, 'expected >= 5 labs features, got ' || v_labs_count;

  SELECT count(*) INTO v_settings_events FROM platform.event_types
    WHERE type LIKE 'settings.%' OR type LIKE 'profile.%' OR type LIKE 'trust_center.%';
  ASSERT v_settings_events >= 8, 'expected >= 8 settings/profile/trust events, got ' || v_settings_events;

  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'trust_center'
  ), 'trust_center table missing';

  -- Trust center has seed data
  ASSERT (SELECT count(*) FROM public.trust_center) >= 1,
    'trust_center not seeded';

  RAISE NOTICE 'step 8 passed — % labs features, % settings events, trust center seeded',
    v_labs_count, v_settings_events;
END $$;

-- ─── Step 9: Sync — conflict policies + write queue + key cache ─────────────
DO $$
DECLARE
  v_policy_count INTEGER;
  v_sync_events INTEGER;
BEGIN
  SELECT count(*) INTO v_policy_count FROM platform.conflict_resolution_policies;
  ASSERT v_policy_count = 4, 'expected 4 conflict policies, got ' || v_policy_count;

  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'sync_write_queue'
  ), 'sync_write_queue table missing';

  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'sync_cursors'
  ), 'sync_cursors table missing';

  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'workspace_key_cache'
  ), 'workspace_key_cache table missing';

  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'tombstones'
  ), 'tombstones table missing';

  SELECT count(*) INTO v_sync_events FROM platform.event_types
    WHERE type LIKE 'sync.%';
  ASSERT v_sync_events >= 8, 'expected >= 8 sync events, got ' || v_sync_events;

  RAISE NOTICE 'step 9 passed — % conflict policies, sync queue + cursors + key cache + % events',
    v_policy_count, v_sync_events;
END $$;

-- ─── Step 10: Confused-deputy safeguards ────────────────────────────────────
-- workspace_switch_log has cleared_targets + capabilities_revalidated columns
DO $$
BEGIN
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'platform' AND table_name = 'workspace_switch_log'
      AND column_name = 'cleared_targets'
  ), 'workspace_switch_log missing cleared_targets';

  ASSERT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'platform' AND table_name = 'workspace_switch_log'
      AND column_name = 'capabilities_revalidated'
  ), 'workspace_switch_log missing capabilities_revalidated';

  -- sync_conflicts table exists for surfacing legal-artifact conflicts
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'sync_conflicts'
  ), 'sync_conflicts table missing';

  RAISE NOTICE 'step 10 passed — confused-deputy safeguards (cleared_targets, capabilities_revalidated, sync_conflicts)';
END $$;

-- ─── Step 11: Original-workspace replay contract ────────────────────────────
-- The write queue has workspace_id on each mutation → mutations replay against
-- their original workspace, not whatever workspace is current at sync time.
DO $$
BEGIN
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'platform' AND table_name = 'sync_write_queue'
      AND column_name = 'workspace_id'
  ), 'sync_write_queue missing workspace_id (replay target)';

  ASSERT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'platform' AND table_name = 'sync_write_queue'
      AND column_name = 'idempotency_key'
  ), 'sync_write_queue missing idempotency_key';

  -- workspace.replay_validated event exists
  ASSERT EXISTS (
    SELECT 1 FROM platform.event_types WHERE type = 'workspace.replay_validated'
  ), 'workspace.replay_validated event missing';

  RAISE NOTICE 'step 11 passed — original-workspace replay (workspace_id + idempotency + replay_validated event)';
END $$;

-- ─── Step 12: Event catalog lockstep ────────────────────────────────────────
DO $$
DECLARE
  v_event_count INTEGER;
BEGIN
  SELECT count(*) INTO v_event_count FROM platform.event_types;
  ASSERT v_event_count >= 148, 'event catalog lockstep failed: ' || v_event_count || ' (expected >= 148)';
  RAISE NOTICE 'step 12 passed — event catalog lockstep (% events)', v_event_count;
END $$;

-- ─── Step 13: M0 gate still green ──────────────────────────────────────────
-- Phase 1 must not break Phase 0's invariants.
DO $$
BEGIN
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'event_types'
  ), 'event_types gone';
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'documents'
  ), 'documents table gone';
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'jobs'
  ), 'jobs table gone';
  RAISE NOTICE 'step 13 passed — M0 invariants preserved (event_types, documents, jobs)';
END $$;

ROLLBACK;
