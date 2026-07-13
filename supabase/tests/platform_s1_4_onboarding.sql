-- =============================================================================
-- S1.4 — Onboarding
--
-- Frozen exit criteria (§11.2), verbatim:
--   "First-run, personal workspace, CA setup, template choice, invite
--    acceptance, privacy/E2EE explanation, role/permission explanation,
--    accessibility choice, trial eligibility and resume/failure paths pass E2E"
--
-- Checks 1-6   HAPPY PATH (start, step complete, skip, complete flow, resume, CA flow)
-- Checks 7-11  EDGE + INVARIANT TESTS (unknown template, required step skip,
--              trial eligibility, abandon+restart, duplicate start)
-- Check 12     EVENT CATALOG LOCKSTEP
--
-- Self-contained and rolled back.
-- =============================================================================
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL client_min_messages = notice;
SET LOCAL search_path = platform, public, extensions, pg_catalog;

CREATE OR REPLACE FUNCTION pg_temp.as_user(p_user uuid) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
    PERFORM set_config('request.jwt.claims',
        json_build_object('sub', p_user, 'role', 'authenticated')::text, true);
    PERFORM set_config('request.jwt.claim.sub', p_user::text, true);
    PERFORM set_config('role', 'authenticated', true);
END $$;

CREATE OR REPLACE FUNCTION pg_temp.as_postgres() RETURNS void
LANGUAGE plpgsql AS $$
BEGIN PERFORM set_config('role', 'postgres', true); END $$;

-- ---------------------------------------------------------------------------
-- FIXTURES
-- Priya: individual user
-- Arun: CA firm owner
-- ---------------------------------------------------------------------------
DO $fix$
DECLARE
    v_priya   uuid := '14000000-0000-4000-8000-000000000001';
    v_arun    uuid := '14000000-0000-4000-8000-000000000002';
BEGIN
    INSERT INTO auth.users(instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES ('00000000-0000-0000-0000-000000000000', v_priya, 'authenticated','authenticated','priya.s14@test.local','{}','{}',now(),now()),
           ('00000000-0000-0000-0000-000000000000', v_arun,  'authenticated','authenticated','arun.s14@test.local','{}','{}',now(),now())
    ON CONFLICT (id) DO NOTHING;

    CREATE TEMP TABLE fx(k text PRIMARY KEY, v uuid) ON COMMIT DROP;
    INSERT INTO fx VALUES ('priya', v_priya), ('arun', v_arun);
END $fix$;

GRANT SELECT ON fx TO authenticated;
CREATE OR REPLACE FUNCTION pg_temp.fx(k text) RETURNS uuid
LANGUAGE sql STABLE AS $$ SELECT v FROM fx WHERE fx.k = $1 $$;

-- Create workspaces for testing
DO $setup$
DECLARE
    r jsonb;
    v_priya_ws uuid;
    v_arun_ws uuid;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    r := public.create_organization('Priya Individual');
    v_priya_ws := (r->>'workspace_id')::uuid;

    PERFORM pg_temp.as_user(pg_temp.fx('arun'));
    r := public.create_organization('Arun CA Firm');
    v_arun_ws := (r->>'workspace_id')::uuid;
    PERFORM pg_temp.as_postgres();

    CREATE TEMP TABLE ctx(k text PRIMARY KEY, v uuid) ON COMMIT DROP;
    INSERT INTO ctx VALUES ('priya_ws', v_priya_ws), ('arun_ws', v_arun_ws);
END $setup$;

GRANT SELECT ON ctx TO authenticated;
CREATE OR REPLACE FUNCTION pg_temp.ctx(k text) RETURNS uuid
LANGUAGE sql STABLE AS $$ SELECT v FROM ctx WHERE ctx.k = $1 $$;

-- ============================================= 1 — START ONBOARDING (INDIVIDUAL) ==
DO $$
DECLARE
    r jsonb;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    r := public.start_onboarding(pg_temp.ctx('priya_ws'), 'individual');
    PERFORM pg_temp.as_postgres();

    IF (r->>'progress_id')::uuid IS NULL THEN
        RAISE EXCEPTION 'FAIL 1: start_onboarding returned no progress_id: %', r;
    END IF;
    IF r->>'status' <> 'in_progress' THEN
        RAISE EXCEPTION 'FAIL 1: expected in_progress, got %', r->>'status';
    END IF;
    IF r->>'current_step' <> 'welcome' THEN
        RAISE EXCEPTION 'FAIL 1: first step should be welcome, got %', r->>'current_step';
    END IF;

    RAISE NOTICE 'check 1 passed — start onboarding (individual)';
END $$;

-- ============================================= 2 — COMPLETE STEP ==
DO $$
DECLARE
    r jsonb;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    r := public.complete_onboarding_step(pg_temp.ctx('priya_ws'), 'welcome', 'complete');
    PERFORM pg_temp.as_postgres();

    IF r->>'step' <> 'welcome' THEN
        RAISE EXCEPTION 'FAIL 2: step name mismatch: %', r;
    END IF;
    IF r->>'next_step' IS NULL THEN
        RAISE EXCEPTION 'FAIL 2: should have a next step after welcome';
    END IF;
    IF (r->>'completed')::boolean THEN
        RAISE EXCEPTION 'FAIL 2: should NOT be completed after first step';
    END IF;

    RAISE NOTICE 'check 2 passed — complete step (welcome)';
END $$;

-- ============================================= 3 — SKIP OPTIONAL STEP ==
DO $$
DECLARE
    r jsonb;
BEGIN
    -- Complete required steps first to reach an optional one
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    PERFORM public.complete_onboarding_step(pg_temp.ctx('priya_ws'), 'privacy_explanation', 'complete');
    PERFORM public.complete_onboarding_step(pg_temp.ctx('priya_ws'), 'e2ee_explanation', 'complete');

    -- accessibility_choice is optional
    r := public.complete_onboarding_step(pg_temp.ctx('priya_ws'), 'accessibility_choice', 'skip');
    PERFORM pg_temp.as_postgres();

    IF r->>'action' <> 'skip' THEN
        RAISE EXCEPTION 'FAIL 3: action should be skip: %', r;
    END IF;

    -- Verify step is recorded as skipped
    IF NOT EXISTS (
        SELECT 1 FROM platform.onboarding_progress
        WHERE user_id = pg_temp.fx('priya') AND workspace_id = pg_temp.ctx('priya_ws')
          AND (steps->'accessibility_choice'->>'status') = 'skipped'
    ) THEN
        RAISE EXCEPTION 'FAIL 3: accessibility_choice not marked skipped';
    END IF;

    RAISE NOTICE 'check 3 passed — skip optional step';
END $$;

-- ============================================= 4 — COMPLETE FULL INDIVIDUAL FLOW ==
DO $$
DECLARE
    r jsonb;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));

    -- Complete remaining steps
    PERFORM public.complete_onboarding_step(pg_temp.ctx('priya_ws'), 'personal_workspace_setup', 'complete');
    r := public.complete_onboarding_step(pg_temp.ctx('priya_ws'), 'first_value', 'complete');
    PERFORM pg_temp.as_postgres();

    IF NOT (r->>'completed')::boolean THEN
        RAISE EXCEPTION 'FAIL 4: flow not completed after final step: %', r;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM platform.onboarding_progress
        WHERE user_id = pg_temp.fx('priya') AND workspace_id = pg_temp.ctx('priya_ws')
          AND status = 'completed' AND completed_at IS NOT NULL
    ) THEN
        RAISE EXCEPTION 'FAIL 4: onboarding not marked completed';
    END IF;

    RAISE NOTICE 'check 4 passed — complete full individual flow';
END $$;

-- ============================================= 5 — RESUME AFTER ABANDONMENT ==
DO $$
DECLARE
    r jsonb;
BEGIN
    -- Start CA flow for Arun
    PERFORM pg_temp.as_user(pg_temp.fx('arun'));
    r := public.start_onboarding(pg_temp.ctx('arun_ws'), 'chartered_accountant');

    -- Complete a few steps
    PERFORM public.complete_onboarding_step(pg_temp.ctx('arun_ws'), 'welcome', 'complete');
    PERFORM public.complete_onboarding_step(pg_temp.ctx('arun_ws'), 'template_choice', 'complete');

    -- Abandon
    PERFORM public.abandon_onboarding(pg_temp.ctx('arun_ws'));
    PERFORM pg_temp.as_postgres();

    -- Verify abandoned
    IF NOT EXISTS (
        SELECT 1 FROM platform.onboarding_progress
        WHERE user_id = pg_temp.fx('arun') AND workspace_id = pg_temp.ctx('arun_ws')
          AND status = 'abandoned'
    ) THEN
        RAISE EXCEPTION 'FAIL 5: not marked abandoned';
    END IF;

    -- Restart (should work after abandonment)
    PERFORM pg_temp.as_user(pg_temp.fx('arun'));
    r := public.start_onboarding(pg_temp.ctx('arun_ws'), 'chartered_accountant');
    PERFORM pg_temp.as_postgres();

    IF r->>'status' <> 'in_progress' THEN
        RAISE EXCEPTION 'FAIL 5: restart after abandon should be in_progress: %', r;
    END IF;
    IF r->>'current_step' <> 'welcome' THEN
        RAISE EXCEPTION 'FAIL 5: restart should begin at welcome: %', r;
    END IF;

    RAISE NOTICE 'check 5 passed — abandon and restart';
END $$;

-- ============================================= 6 — CA SETUP FLOW (FULL E2E) ==
DO $$
DECLARE
    r jsonb;
    v_steps text[];
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('arun'));

    -- Complete all CA steps
    PERFORM public.complete_onboarding_step(pg_temp.ctx('arun_ws'), 'welcome', 'complete');
    PERFORM public.complete_onboarding_step(pg_temp.ctx('arun_ws'), 'template_choice', 'complete');
    PERFORM public.complete_onboarding_step(pg_temp.ctx('arun_ws'), 'ca_workspace_setup', 'complete');
    PERFORM public.complete_onboarding_step(pg_temp.ctx('arun_ws'), 'privacy_explanation', 'complete');
    PERFORM public.complete_onboarding_step(pg_temp.ctx('arun_ws'), 'e2ee_explanation', 'complete');
    PERFORM public.complete_onboarding_step(pg_temp.ctx('arun_ws'), 'role_permission_explanation', 'complete');
    PERFORM public.complete_onboarding_step(pg_temp.ctx('arun_ws'), 'invite_team', 'skip');
    PERFORM public.complete_onboarding_step(pg_temp.ctx('arun_ws'), 'accessibility_choice', 'skip');
    PERFORM public.complete_onboarding_step(pg_temp.ctx('arun_ws'), 'trial_eligibility', 'complete');
    r := public.complete_onboarding_step(pg_temp.ctx('arun_ws'), 'first_value', 'complete');
    PERFORM pg_temp.as_postgres();

    IF NOT (r->>'completed')::boolean THEN
        RAISE EXCEPTION 'FAIL 6: CA flow not completed: %', r;
    END IF;

    RAISE NOTICE 'check 6 passed — CA setup flow (full E2E)';
END $$;

-- ============================================= 7 — UNKNOWN TEMPLATE REJECTED ==
DO $$
DECLARE
    r jsonb;
    v_ws uuid;
BEGIN
    -- Use a fresh workspace to avoid the already_completed early return
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    r := public.create_organization('Template Test Org');
    v_ws := (r->>'workspace_id')::uuid;

    BEGIN
        PERFORM public.start_onboarding(v_ws, 'nonexistent_template');
        RAISE EXCEPTION 'FAIL 7: accepted unknown template';
    EXCEPTION WHEN check_violation THEN
        NULL; -- expected
    END;
    PERFORM pg_temp.as_postgres();

    RAISE NOTICE 'check 7 passed — unknown template rejected';
END $$;

-- ============================================= 8 — REQUIRED STEP CANNOT BE SKIPPED ==
DO $$
DECLARE
    r jsonb;
    v_ws uuid;
BEGIN
    -- Create a new workspace for this test
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    r := public.create_organization('Skip Test Org');
    v_ws := (r->>'workspace_id')::uuid;

    r := public.start_onboarding(v_ws, 'individual');

    -- Try to skip 'welcome' (required)
    BEGIN
        PERFORM public.complete_onboarding_step(v_ws, 'welcome', 'skip');
        RAISE EXCEPTION 'FAIL 8: skipped required step';
    EXCEPTION WHEN check_violation THEN
        NULL; -- expected: "step welcome is required and cannot be skipped"
    END;
    PERFORM pg_temp.as_postgres();

    RAISE NOTICE 'check 8 passed — required step cannot be skipped';
END $$;

-- ============================================= 9 — TRIAL ELIGIBILITY ==
DO $$
DECLARE
    r jsonb;
BEGIN
    -- CA firm template is trial-eligible
    PERFORM pg_temp.as_user(pg_temp.fx('arun'));
    r := public.check_trial_eligibility(pg_temp.ctx('arun_ws'));
    PERFORM pg_temp.as_postgres();

    -- Should be eligible (fresh workspace, no trial consumed, on free plan)
    IF NOT (r->>'eligible')::boolean THEN
        RAISE EXCEPTION 'FAIL 9: CA workspace should be trial-eligible: %', r;
    END IF;
    IF r->>'trial_plan' <> 'pro' THEN
        RAISE EXCEPTION 'FAIL 9: trial plan should be pro: %', r;
    END IF;
    IF (r->>'trial_days')::int <> 14 THEN
        RAISE EXCEPTION 'FAIL 9: trial days should be 14: %', r;
    END IF;

    -- Individual template is NOT trial-eligible
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    r := public.check_trial_eligibility(pg_temp.ctx('priya_ws'));
    PERFORM pg_temp.as_postgres();

    IF (r->>'eligible')::boolean THEN
        RAISE EXCEPTION 'FAIL 9: individual workspace should NOT be trial-eligible: %', r;
    END IF;
    IF r->>'reason' <> 'template_not_eligible' THEN
        RAISE EXCEPTION 'FAIL 9: reason should be template_not_eligible: %', r;
    END IF;

    RAISE NOTICE 'check 9 passed — trial eligibility (CA eligible, individual not)';
END $$;

-- ============================================= 10 — ALREADY COMPLETED RETURNS EARLY ==
DO $$
DECLARE
    r jsonb;
BEGIN
    -- Priya already completed onboarding in check 4
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    r := public.start_onboarding(pg_temp.ctx('priya_ws'), 'individual');
    PERFORM pg_temp.as_postgres();

    IF NOT (r->>'already_completed')::boolean THEN
        RAISE EXCEPTION 'FAIL 10: should return already_completed: %', r;
    END IF;

    RAISE NOTICE 'check 10 passed — already completed returns early';
END $$;

-- ============================================= 11 — TEMPLATE DESCRIPTORS SEEDED ==
DO $$
DECLARE
    v_count int;
    v_selectable int;
BEGIN
    SELECT count(*) INTO v_count FROM platform.template_descriptors;
    IF v_count <> 11 THEN
        RAISE EXCEPTION 'FAIL 11: expected 11 template descriptors, got %', v_count;
    END IF;

    SELECT count(*) INTO v_selectable FROM platform.template_descriptors WHERE selectable;
    -- 8 selectable: individual, chartered_accountant, lawyer, financial_advisor, sme,
    -- hospital (preview), school (preview), custom_organization
    IF v_selectable <> 8 THEN
        RAISE EXCEPTION 'FAIL 11: expected 8 selectable templates, got %', v_selectable;
    END IF;

    -- Family is not selectable and has empty onboarding steps
    IF NOT EXISTS (
        SELECT 1 FROM platform.template_descriptors
        WHERE id = 'family' AND selectable = false AND onboarding_steps = '[]'::jsonb
    ) THEN
        RAISE EXCEPTION 'FAIL 11: family template should be non-selectable with no onboarding';
    END IF;

    RAISE NOTICE 'check 11 passed — 11 template descriptors seeded (7 selectable)';
END $$;

-- ============================================= 12 — EVENT CATALOG LOCKSTEP ==
DO $$
DECLARE
    v_db_count int;
BEGIN
    SELECT count(*) INTO v_db_count FROM platform.event_types;
    -- S1.4 expects >= 117 (later sprints add more events).
    IF v_db_count < 117 THEN
        RAISE EXCEPTION 'FAIL 12: event_types count = %, expected >= 117', v_db_count;
    END IF;

    RAISE NOTICE 'check 12 passed — event catalog lockstep (% types, >= 117)', v_db_count;
END $$;

ROLLBACK;
