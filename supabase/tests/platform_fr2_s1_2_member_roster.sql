-- =============================================================================
-- FR-2 addendum to S1.2 — list_workspace_members
--
-- Checks:
--   1  Owner can list all active members with names/roles
--   2  Plain member is denied (insufficient_privilege)
--   3  Non-member is denied
--   4  Cross-workspace isolation: listing workspace A never returns workspace B rows
--   5  A removed member does not appear in the roster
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

-- Fixture: Priya owns workspace A (with Arun=admin, Mallory=member). Zoya owns
-- an unrelated workspace B, with no membership in A at all.
DO $fix$
DECLARE
    v_priya   uuid := '13000000-0000-4000-8000-000000000001';
    v_arun    uuid := '13000000-0000-4000-8000-000000000002';
    v_mallory uuid := '13000000-0000-4000-8000-000000000003';
    v_zoya    uuid := '13000000-0000-4000-8000-000000000004';
BEGIN
    INSERT INTO auth.users(instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES ('00000000-0000-0000-0000-000000000000', v_priya,   'authenticated','authenticated','priya.fr2@test.local','{}','{}',now(),now()),
           ('00000000-0000-0000-0000-000000000000', v_arun,    'authenticated','authenticated','arun.fr2@test.local','{}','{}',now(),now()),
           ('00000000-0000-0000-0000-000000000000', v_mallory, 'authenticated','authenticated','mallory.fr2@test.local','{}','{}',now(),now()),
           ('00000000-0000-0000-0000-000000000000', v_zoya,    'authenticated','authenticated','zoya.fr2@test.local','{}','{}',now(),now())
    ON CONFLICT (id) DO NOTHING;

    CREATE TEMP TABLE fx(k text PRIMARY KEY, v uuid) ON COMMIT DROP;
    INSERT INTO fx VALUES ('priya', v_priya), ('arun', v_arun), ('mallory', v_mallory), ('zoya', v_zoya);
END $fix$;

GRANT SELECT ON fx TO authenticated;
CREATE OR REPLACE FUNCTION pg_temp.fx(k text) RETURNS uuid
LANGUAGE sql STABLE AS $$ SELECT v FROM fx WHERE fx.k = $1 $$;

-- Setup: Priya creates workspace A, adds Arun (admin) and Mallory (member).
-- Zoya creates an unrelated workspace B and is its sole owner.
DO $$
DECLARE
    v_ws_a uuid;
    v_ws_b uuid;
    v_admin_role uuid;
    v_member_role uuid;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    v_ws_a := (public.create_organization('FR2 Roster Test Co')->>'workspace_id')::uuid;
    PERFORM pg_temp.as_user(pg_temp.fx('zoya'));
    v_ws_b := (public.create_organization('FR2 Roster Unrelated Co')->>'workspace_id')::uuid;
    PERFORM pg_temp.as_postgres();

    INSERT INTO public.memberships(workspace_id, user_id, status) VALUES
        (v_ws_a, pg_temp.fx('arun'),    'active'),
        (v_ws_a, pg_temp.fx('mallory'), 'active')
    ON CONFLICT (workspace_id, user_id) DO NOTHING;

    SELECT id INTO v_admin_role FROM public.roles WHERE workspace_id = v_ws_a AND name = 'admin' AND kind = 'system';
    SELECT id INTO v_member_role FROM public.roles WHERE workspace_id = v_ws_a AND name = 'member' AND kind = 'system';

    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    PERFORM public.admin_assign_role(v_ws_a, pg_temp.fx('arun'), v_admin_role);
    PERFORM public.admin_assign_role(v_ws_a, pg_temp.fx('mallory'), v_member_role);
    PERFORM pg_temp.as_postgres();

    INSERT INTO fx VALUES ('ws_a', v_ws_a), ('ws_b', v_ws_b) ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v;
END $$;

-- ============================================= 1 — OWNER LISTS THE FULL ROSTER ==
DO $$
DECLARE
    v_count int;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    SELECT count(*) INTO v_count FROM public.list_workspace_members(pg_temp.fx('ws_a'));
    PERFORM pg_temp.as_postgres();

    IF v_count <> 3 THEN
        RAISE EXCEPTION 'FAIL 1: expected 3 members (priya, arun, mallory), got %', v_count;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM public.list_workspace_members(pg_temp.fx('ws_a')) AS m
        WHERE m.user_id = pg_temp.fx('arun') AND m.role_names @> ARRAY['admin']
    ) THEN
        RAISE EXCEPTION 'FAIL 1: arun should be listed with role admin';
    END IF;

    RAISE NOTICE 'ok 1  OWNER LISTS THE FULL ROSTER — 3 members, roles attached';
END $$;

-- ============================================= 2 — PLAIN MEMBER IS DENIED ==
DO $$
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('mallory'));
    BEGIN
        PERFORM count(*) FROM public.list_workspace_members(pg_temp.fx('ws_a'));
        RAISE EXCEPTION 'FAIL 2: a plain member should not be able to list the roster';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    PERFORM pg_temp.as_postgres();
    RAISE NOTICE 'ok 2  PLAIN MEMBER IS DENIED — insufficient_privilege';
END $$;

-- ============================================= 3 — NON-MEMBER IS DENIED ==
DO $$
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('zoya'));
    BEGIN
        PERFORM count(*) FROM public.list_workspace_members(pg_temp.fx('ws_a'));
        RAISE EXCEPTION 'FAIL 3: a non-member should not be able to list the roster';
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    PERFORM pg_temp.as_postgres();
    RAISE NOTICE 'ok 3  NON-MEMBER IS DENIED — insufficient_privilege';
END $$;

-- ============================================= 4 — CROSS-WORKSPACE ISOLATION ==
DO $$
DECLARE
    v_count int;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('zoya'));
    SELECT count(*) INTO v_count FROM public.list_workspace_members(pg_temp.fx('ws_b'));
    PERFORM pg_temp.as_postgres();

    IF v_count <> 1 THEN
        RAISE EXCEPTION 'FAIL 4: workspace B should list exactly its own owner (zoya), got %', v_count;
    END IF;

    RAISE NOTICE 'ok 4  CROSS-WORKSPACE ISOLATION — workspace B roster contains only its own member';
END $$;

-- ============================================= 5 — REMOVED MEMBER EXCLUDED ==
DO $$
DECLARE
    v_count int;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    PERFORM public.admin_remove_member(pg_temp.fx('ws_a'), pg_temp.fx('mallory'));

    SELECT count(*) INTO v_count FROM public.list_workspace_members(pg_temp.fx('ws_a'))
     WHERE user_id = pg_temp.fx('mallory');
    PERFORM pg_temp.as_postgres();

    IF v_count <> 0 THEN
        RAISE EXCEPTION 'FAIL 5: removed member should not appear in the roster';
    END IF;

    RAISE NOTICE 'ok 5  REMOVED MEMBER EXCLUDED — offboarded member no longer in the roster';
END $$;

-- =============================================================================
DO $$ BEGIN RAISE NOTICE '=== FR-2 S1.2 MEMBER ROSTER — ALL 5 CHECKS PASSED ==='; END $$;
ROLLBACK;
