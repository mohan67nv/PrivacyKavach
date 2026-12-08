-- =============================================================================
-- S1.6 — Navigation, shells + responsive web
--
-- Frozen exit criteria (§11.2), verbatim:
--   "Grouped drawer, top/bottom bars, contextual FAB and non-AI Cmd-K
--    commands render capability/maturity filtered; responsive dashboard
--    viewport/browser matrix and workspace switch under 300 ms pass"
--
-- DB-side checks (navigation is primarily client-side):
--   Check 1   4 navigation events registered
--   Check 2   3 nav preference keys defined
--   Check 3   workspace_switch_log table exists with correct columns
--   Check 4   switch log RLS: user can only see own switches
--   Check 5   switch log records workspace switch with duration
--   Check 6   nav preference write/read (drawer order)
--   Check 7   nav_show_preview preference defaults to false
--   Check 8   event catalog lockstep (>= 124)
--
-- Self-contained, rolled back.
-- =============================================================================
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL client_min_messages = notice;
SET LOCAL search_path = platform, public, extensions, pg_catalog;

-- ─── helpers ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION pg_temp.ok(cond boolean, msg text) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
    IF cond THEN RAISE NOTICE 'ok — %', msg;
    ELSE RAISE EXCEPTION 'FAIL — %', msg;
    END IF;
END $$;

-- ─── fixture ────────────────────────────────────────────────────────────
INSERT INTO auth.users(instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
VALUES ('00000000-0000-0000-0000-000000000000',
        'a0a0a0a0-0000-0000-0000-000000000016'::uuid,
        'authenticated','authenticated','nav_test@test.local','{}','{}',now(),now()),
       ('00000000-0000-0000-0000-000000000000',
        'a0a0a0a0-0000-0000-0000-000000000017'::uuid,
        'authenticated','authenticated','nav_other@test.local','{}','{}',now(),now())
ON CONFLICT (id) DO NOTHING;

-- Create workspaces via create_organization
DO $$
DECLARE r jsonb; v_ws1 uuid; v_ws2 uuid;
BEGIN
    PERFORM set_config('request.jwt.claims',
        json_build_object('sub', 'a0a0a0a0-0000-0000-0000-000000000016', 'role', 'authenticated')::text, true);
    PERFORM set_config('request.jwt.claim.sub', 'a0a0a0a0-0000-0000-0000-000000000016', true);
    PERFORM set_config('role', 'authenticated', true);
    r := public.create_organization('Nav Test Org 1');
    v_ws1 := (r->>'workspace_id')::uuid;

    r := public.create_organization('Nav Test Org 2');
    v_ws2 := (r->>'workspace_id')::uuid;

    CREATE TEMP TABLE IF NOT EXISTS pg_temp.ctx_tbl(k text PRIMARY KEY, v uuid) ON COMMIT DROP;
    INSERT INTO pg_temp.ctx_tbl(k, v) VALUES ('ws1', v_ws1), ('ws2', v_ws2)
    ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v;
    PERFORM set_config('role', 'postgres', true);
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 1: 4 navigation events registered
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int = 4 FROM platform.event_types WHERE type LIKE 'navigation.%'),
        'check 1: 4 navigation events registered'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 2: 3 nav preference keys defined
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int = 3 FROM public.preference_definitions WHERE key LIKE 'nav_%'),
        'check 2: 3 nav preference keys defined'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 3: workspace_switch_log table exists with correct columns
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int >= 6 FROM information_schema.columns
         WHERE table_schema = 'platform' AND table_name = 'workspace_switch_log'),
        'check 3: workspace_switch_log has >= 6 columns'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 4: switch log RLS — user can only see own switches
-- ═══════════════════════════════════════════════════════════════════════════
DO $$
DECLARE v_ws1 uuid; v_ws2 uuid;
BEGIN
    SELECT v INTO v_ws1 FROM pg_temp.ctx_tbl WHERE k = 'ws1';
    SELECT v INTO v_ws2 FROM pg_temp.ctx_tbl WHERE k = 'ws2';

    -- Insert as user 16
    INSERT INTO platform.workspace_switch_log(user_id, from_workspace, to_workspace, duration_ms)
    VALUES ('a0a0a0a0-0000-0000-0000-000000000016'::uuid, v_ws1, v_ws2, 180);

    -- Insert as user 17
    INSERT INTO platform.workspace_switch_log(user_id, from_workspace, to_workspace, duration_ms)
    VALUES ('a0a0a0a0-0000-0000-0000-000000000017'::uuid, v_ws1, v_ws2, 250);

    -- Switch to user 16 context
    PERFORM set_config('request.jwt.claims',
        json_build_object('sub', 'a0a0a0a0-0000-0000-0000-000000000016', 'role', 'authenticated')::text, true);
    PERFORM set_config('request.jwt.claim.sub', 'a0a0a0a0-0000-0000-0000-000000000016', true);
    PERFORM set_config('role', 'authenticated', true);

    -- User 16 should only see their own log
    PERFORM pg_temp.ok(
        (SELECT count(*)::int = 1 FROM platform.workspace_switch_log),
        'check 4: RLS limits switch log to own entries'
    );

    PERFORM set_config('role', 'postgres', true);
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 5: switch log records with duration
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT duration_ms = 180 FROM platform.workspace_switch_log
         WHERE user_id = 'a0a0a0a0-0000-0000-0000-000000000016'::uuid LIMIT 1),
        'check 5: switch log recorded 180ms duration'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 6: nav preference write/read (drawer order)
-- ═══════════════════════════════════════════════════════════════════════════
DO $$
DECLARE v_ws1 uuid;
BEGIN
    SELECT v INTO v_ws1 FROM pg_temp.ctx_tbl WHERE k = 'ws1';
    INSERT INTO public.preference_values(workspace_id, layer, subject_id, preference_key, preference_value, updated_by)
    VALUES (v_ws1, 'user', 'a0a0a0a0-0000-0000-0000-000000000016',
            'nav_drawer_order', '["vault","home","scanner"]'::jsonb,
            'a0a0a0a0-0000-0000-0000-000000000016'::uuid);
    PERFORM pg_temp.ok(
        (SELECT preference_value = '["vault","home","scanner"]'::jsonb
         FROM public.preference_values
         WHERE preference_key = 'nav_drawer_order'
           AND subject_id = 'a0a0a0a0-0000-0000-0000-000000000016'),
        'check 6: nav drawer order preference stored'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 7: nav_show_preview defaults to false
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT default_value = 'false' FROM public.preference_definitions WHERE key = 'nav_show_preview'),
        'check 7: nav_show_preview defaults to false'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 8: event catalog lockstep (>= 124)
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int >= 124 FROM platform.event_types),
        'check 8: event_types lockstep (>= 124)'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN RAISE NOTICE '✅ S1.6 navigation: all 8 checks passed'; END $$;
ROLLBACK;
