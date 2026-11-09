-- =============================================================================
-- FR-2 addendum to S1.3 — list_workspace_invitations
--
-- Checks:
--   1  Owner can list pending invitations with role/channel/expiry attached
--   2  Plain member is denied
--   3  Non-member is denied
--   4  Cross-workspace isolation
--   5  Cancelled invitation still appears (roster shows full lifecycle, not just pending)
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

DO $fix$
DECLARE
    v_priya   uuid := '14000000-0000-4000-8000-000000000001';
    v_mallory uuid := '14000000-0000-4000-8000-000000000002';
    v_zoya    uuid := '14000000-0000-4000-8000-000000000003';
BEGIN
    INSERT INTO auth.users(instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES ('00000000-0000-0000-0000-000000000000', v_priya,   'authenticated','authenticated','priya.fr2inv@test.local','{}','{}',now(),now()),
           ('00000000-0000-0000-0000-000000000000', v_mallory, 'authenticated','authenticated','mallory.fr2inv@test.local','{}','{}',now(),now()),
           ('00000000-0000-0000-0000-000000000000', v_zoya,    'authenticated','authenticated','zoya.fr2inv@test.local','{}','{}',now(),now())
    ON CONFLICT (id) DO NOTHING;

    CREATE TEMP TABLE fx(k text PRIMARY KEY, v uuid) ON COMMIT DROP;
    INSERT INTO fx VALUES ('priya', v_priya), ('mallory', v_mallory), ('zoya', v_zoya);
END $fix$;

GRANT SELECT ON fx TO authenticated;
CREATE OR REPLACE FUNCTION pg_temp.fx(k text) RETURNS uuid
LANGUAGE sql STABLE AS $$ SELECT v FROM fx WHERE fx.k = $1 $$;

-- Setup: Priya creates workspace A (owner) and adds Mallory as a member.
-- Zoya owns an unrelated workspace B.
DO $$
DECLARE
    v_ws_a uuid;
    v_ws_b uuid;
    v_member_role uuid;
    v_inv1 uuid;
    v_inv2 uuid;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    v_ws_a := (public.create_organization('FR2 Invitation Roster Co')->>'workspace_id')::uuid;
    PERFORM pg_temp.as_user(pg_temp.fx('zoya'));
    v_ws_b := (public.create_organization('FR2 Invitation Roster Unrelated Co')->>'workspace_id')::uuid;
    PERFORM pg_temp.as_postgres();

    INSERT INTO public.memberships(workspace_id, user_id, status) VALUES (v_ws_a, pg_temp.fx('mallory'), 'active')
    ON CONFLICT (workspace_id, user_id) DO NOTHING;
    SELECT id INTO v_member_role FROM public.roles WHERE workspace_id = v_ws_a AND name = 'member' AND kind = 'system';
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    PERFORM public.admin_assign_role(v_ws_a, pg_temp.fx('mallory'), v_member_role);

    v_inv1 := (public.create_invitation(v_ws_a, 'email', 'newperson@example.com', 'email')->>'invitation_id')::uuid;
    v_inv2 := (public.create_invitation(v_ws_a, 'link')->>'invitation_id')::uuid;
    PERFORM public.cancel_invitation(v_ws_a, v_inv2);
    PERFORM pg_temp.as_postgres();

    INSERT INTO fx VALUES ('ws_a', v_ws_a), ('ws_b', v_ws_b), ('inv1', v_inv1), ('inv2', v_inv2)
    ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v;
END $$;

-- ============================================= 1 — OWNER LISTS INVITATIONS ==
DO $$
DECLARE
    v_count int;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    SELECT count(*) INTO v_count FROM public.list_workspace_invitations(pg_temp.fx('ws_a'));
    PERFORM pg_temp.as_postgres();

    IF v_count <> 2 THEN
        RAISE EXCEPTION 'FAIL 1: expected 2 invitations, got %', v_count;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM public.list_workspace_invitations(pg_temp.fx('ws_a')) AS i
        WHERE i.invitation_id = pg_temp.fx('inv1') AND i.role_name = 'member' AND i.channel = 'email'
    ) THEN
        RAISE EXCEPTION 'FAIL 1: invitation 1 should be listed with role member, channel email';
    END IF;

    RAISE NOTICE 'ok 1  OWNER LISTS INVITATIONS — 2 invitations, role/channel attached';
END $$;

-- ============================================= 2 — PLAIN MEMBER IS DENIED ==
DO $$
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('mallory'));
    BEGIN
        PERFORM count(*) FROM public.list_workspace_invitations(pg_temp.fx('ws_a'));
        RAISE EXCEPTION 'FAIL 2: a plain member should not be able to list invitations';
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
        PERFORM count(*) FROM public.list_workspace_invitations(pg_temp.fx('ws_a'));
        RAISE EXCEPTION 'FAIL 3: a non-member should not be able to list invitations';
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
    SELECT count(*) INTO v_count FROM public.list_workspace_invitations(pg_temp.fx('ws_b'));
    PERFORM pg_temp.as_postgres();

    IF v_count <> 0 THEN
        RAISE EXCEPTION 'FAIL 4: workspace B should have no invitations, got %', v_count;
    END IF;

    RAISE NOTICE 'ok 4  CROSS-WORKSPACE ISOLATION — workspace B roster empty, unaffected by A';
END $$;

-- ============================================= 5 — CANCELLED INVITATION STILL VISIBLE ==
DO $$
DECLARE
    v_status text;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    SELECT i.status INTO v_status FROM public.list_workspace_invitations(pg_temp.fx('ws_a')) AS i
     WHERE i.invitation_id = pg_temp.fx('inv2');
    PERFORM pg_temp.as_postgres();

    IF v_status IS DISTINCT FROM 'cancelled' THEN
        RAISE EXCEPTION 'FAIL 5: expected inv2 status cancelled, got %', v_status;
    END IF;

    RAISE NOTICE 'ok 5  FULL LIFECYCLE VISIBLE — cancelled invitation still appears with correct status';
END $$;

-- =============================================================================
DO $$ BEGIN RAISE NOTICE '=== FR-2 S1.3 INVITATION ROSTER — ALL 5 CHECKS PASSED ==='; END $$;
ROLLBACK;
