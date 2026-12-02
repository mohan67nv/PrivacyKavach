-- =============================================================================
-- S1.2 — Organization, workspace + RBAC administration
--
-- Frozen exit criteria (§11.2), verbatim:
--   "Org/default workspace auto-created; custom roles, permission sets, members,
--    groups/departments/teams and scoped assignments are CRUD-capable; admin
--    cannot self-promote; last-owner and offboarding safeguards pass"
--
-- Checks 1-6   CRUD happy paths (org creation, roles, groups, members, assignments)
-- Checks 7-12  THE ATTACK TESTS (self-promote, last-owner, privilege escalation,
--              offboarding cascade)
-- Check 13     effective-permission inspector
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

-- Fixture: three users. Priya is the org creator (will be owner). Arun is an admin.
-- Mallory is a regular member who will attempt privilege escalation.
DO $fix$
DECLARE
    v_priya   uuid := '12000000-0000-4000-8000-000000000001';
    v_arun    uuid := '12000000-0000-4000-8000-000000000002';
    v_mallory uuid := '12000000-0000-4000-8000-000000000003';
BEGIN
    INSERT INTO auth.users(instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES ('00000000-0000-0000-0000-000000000000', v_priya,   'authenticated','authenticated','priya.s12@test.local','{}','{}',now(),now()),
           ('00000000-0000-0000-0000-000000000000', v_arun,    'authenticated','authenticated','arun.s12@test.local','{}','{}',now(),now()),
           ('00000000-0000-0000-0000-000000000000', v_mallory, 'authenticated','authenticated','mallory.s12@test.local','{}','{}',now(),now())
    ON CONFLICT (id) DO NOTHING;

    CREATE TEMP TABLE fx(k text PRIMARY KEY, v uuid) ON COMMIT DROP;
    INSERT INTO fx VALUES ('priya', v_priya), ('arun', v_arun), ('mallory', v_mallory);
END $fix$;

GRANT SELECT ON fx TO authenticated;
CREATE OR REPLACE FUNCTION pg_temp.fx(k text) RETURNS uuid
LANGUAGE sql STABLE AS $$ SELECT v FROM fx WHERE fx.k = $1 $$;

-- ============================================= 1 — ORG/DEFAULT WORKSPACE AUTO-CREATED ==
DO $$
DECLARE
    r jsonb;
    v_org_id uuid;
    v_ws_id uuid;
    v_role_count int;
    v_owner_assigned boolean;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    r := public.create_organization('Priya''s CA Firm');
    PERFORM pg_temp.as_postgres();

    v_org_id := (r->>'organization_id')::uuid;
    v_ws_id  := (r->>'workspace_id')::uuid;

    IF v_org_id IS NULL OR v_ws_id IS NULL THEN
        RAISE EXCEPTION 'FAIL 1: create_organization returned nulls: %', r;
    END IF;

    -- Verify default workspace exists and is_default
    IF NOT EXISTS (SELECT 1 FROM public.workspaces WHERE id = v_ws_id AND is_default AND organization_id = v_org_id) THEN
        RAISE EXCEPTION 'FAIL 1: default workspace not found or not marked is_default';
    END IF;

    -- Verify template roles were seeded
    SELECT count(*) INTO v_role_count FROM public.roles WHERE workspace_id = v_ws_id AND kind = 'system';
    IF v_role_count < 5 THEN
        RAISE EXCEPTION 'FAIL 1: expected 5 template roles, got %', v_role_count;
    END IF;

    -- Verify Priya is assigned owner
    v_owner_assigned := EXISTS (
        SELECT 1 FROM public.membership_role_assignments mra
        JOIN public.roles r ON r.id = mra.role_id
        JOIN public.memberships m ON m.id = mra.membership_id
        WHERE m.workspace_id = v_ws_id AND m.user_id = pg_temp.fx('priya')
          AND r.name = 'owner' AND r.kind = 'system'
    );
    IF NOT v_owner_assigned THEN
        RAISE EXCEPTION 'FAIL 1: creator was not assigned the owner role';
    END IF;

    -- Store workspace for later tests
    INSERT INTO fx VALUES ('ws', v_ws_id), ('org', v_org_id) ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v;

    RAISE NOTICE 'ok 1  ORG/DEFAULT WORKSPACE AUTO-CREATED — org + default workspace + 5 template roles seeded + creator is owner';
END $$;

-- ============================================= 2 — ADD MEMBERS + ASSIGN ROLES ==
DO $$
DECLARE
    v_ws uuid;
    v_admin_role uuid;
    v_member_role uuid;
BEGIN
    v_ws := pg_temp.fx('ws');

    -- Owner (Priya) adds Arun and Mallory as members
    INSERT INTO public.memberships(workspace_id, user_id, status) VALUES
        (v_ws, pg_temp.fx('arun'),    'active'),
        (v_ws, pg_temp.fx('mallory'), 'active')
    ON CONFLICT (workspace_id, user_id) DO NOTHING;

    SELECT id INTO v_admin_role FROM public.roles WHERE workspace_id = v_ws AND name = 'admin' AND kind = 'system';
    SELECT id INTO v_member_role FROM public.roles WHERE workspace_id = v_ws AND name = 'member' AND kind = 'system';

    -- Priya assigns Arun as admin, Mallory as member
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    PERFORM public.admin_assign_role(v_ws, pg_temp.fx('arun'), v_admin_role);
    PERFORM public.admin_assign_role(v_ws, pg_temp.fx('mallory'), v_member_role);
    PERFORM pg_temp.as_postgres();

    -- Verify
    IF platform.actor_workspace_role(v_ws, pg_temp.fx('arun')) <> 'admin' THEN
        RAISE EXCEPTION 'FAIL 2: Arun should be admin';
    END IF;
    IF platform.actor_workspace_role(v_ws, pg_temp.fx('mallory')) <> 'member' THEN
        RAISE EXCEPTION 'FAIL 2: Mallory should be member';
    END IF;

    INSERT INTO fx VALUES ('admin_role', v_admin_role), ('member_role', v_member_role)
    ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v;

    RAISE NOTICE 'ok 2  ADD MEMBERS + ASSIGN ROLES — Arun=admin, Mallory=member, scoped to workspace';
END $$;

-- ============================================= 3 — CUSTOM ROLE CRUD ==
DO $$
DECLARE
    v_ws uuid;
    v_role_id uuid;
    v_role_exists boolean;
BEGIN
    v_ws := pg_temp.fx('ws');
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));

    -- Create
    v_role_id := public.admin_create_role(v_ws, 'Analyst');
    IF v_role_id IS NULL THEN RAISE EXCEPTION 'FAIL 3: create returned null'; END IF;

    -- Rename
    PERFORM public.admin_update_role(v_ws, v_role_id, 'Senior Analyst');
    IF NOT EXISTS (SELECT 1 FROM public.roles WHERE id = v_role_id AND name = 'Senior Analyst') THEN
        RAISE EXCEPTION 'FAIL 3: rename did not take effect';
    END IF;

    -- Delete
    PERFORM public.admin_delete_role(v_ws, v_role_id);
    v_role_exists := EXISTS (SELECT 1 FROM public.roles WHERE id = v_role_id);
    IF v_role_exists THEN
        RAISE EXCEPTION 'FAIL 3: delete did not remove the role';
    END IF;

    PERFORM pg_temp.as_postgres();
    RAISE NOTICE 'ok 3  CUSTOM ROLE CRUD — create, rename, delete all work; system roles left untouched';
END $$;

-- ============================================= 4 — GROUP CRUD + MEMBERSHIP ==
DO $$
DECLARE
    v_ws uuid;
    v_group_id uuid;
    v_gm_id uuid;
    v_gm_count int;
BEGIN
    v_ws := pg_temp.fx('ws');
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));

    -- Create group
    v_group_id := public.admin_create_group(v_ws, 'Compliance Team', 'team');
    IF v_group_id IS NULL THEN RAISE EXCEPTION 'FAIL 4: create_group returned null'; END IF;

    -- Rename group
    PERFORM public.admin_update_group(v_ws, v_group_id, 'Compliance & Audit Team', NULL);
    IF NOT EXISTS (SELECT 1 FROM public.groups WHERE id = v_group_id AND name = 'Compliance & Audit Team') THEN
        RAISE EXCEPTION 'FAIL 4: rename did not take effect';
    END IF;

    -- Add members to group
    v_gm_id := public.admin_add_group_member(v_ws, v_group_id, pg_temp.fx('arun'));
    PERFORM public.admin_add_group_member(v_ws, v_group_id, pg_temp.fx('mallory'));

    SELECT count(*) INTO v_gm_count FROM public.group_memberships WHERE group_id = v_group_id;
    IF v_gm_count <> 2 THEN
        RAISE EXCEPTION 'FAIL 4: expected 2 group members, got %', v_gm_count;
    END IF;

    -- Remove one member
    PERFORM public.admin_remove_group_member(v_ws, v_group_id, pg_temp.fx('mallory'));
    SELECT count(*) INTO v_gm_count FROM public.group_memberships WHERE group_id = v_group_id;
    IF v_gm_count <> 1 THEN
        RAISE EXCEPTION 'FAIL 4: after removal expected 1, got %', v_gm_count;
    END IF;

    PERFORM pg_temp.as_postgres();
    INSERT INTO fx VALUES ('group', v_group_id) ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v;

    RAISE NOTICE 'ok 4  GROUP CRUD + MEMBERSHIP — create, rename, add members, remove member, all scoped to workspace';
END $$;

-- ============================================= 5 — GROUP ROLE ASSIGNMENT ==
DO $$
DECLARE
    v_ws uuid;
    v_group_id uuid;
    v_custom_role uuid;
    v_ps_id uuid;
    v_arun_perms text[];
BEGIN
    v_ws := pg_temp.fx('ws');
    v_group_id := pg_temp.fx('group');
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));

    -- Create a custom role with a permission set
    v_custom_role := public.admin_create_role(v_ws, 'Auditor');

    -- Create a permission set (as postgres since no INSERT grant for authenticated on this table)
    PERFORM pg_temp.as_postgres();
    INSERT INTO public.permission_sets(tenant_id, workspace_id, name, permission_ids, created_by)
    VALUES (NULL, v_ws, 'audit_perms', ARRAY['audit.read', 'audit.export'], pg_temp.fx('priya'))
    RETURNING id INTO v_ps_id;

    -- Link permission set to role via the new S1.2 table
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    PERFORM public.admin_set_role_permissions(v_ws, v_custom_role, ARRAY[v_ps_id]);

    -- Assign the custom role to the group (Arun is in the group)
    PERFORM public.admin_assign_group_role(v_ws, v_group_id, v_custom_role);
    PERFORM pg_temp.as_postgres();

    -- Arun should now have 'audit.read' and 'audit.export' via group membership
    v_arun_perms := public.effective_permissions(v_ws, pg_temp.fx('arun'));
    IF NOT (v_arun_perms @> ARRAY['audit.read', 'audit.export']) THEN
        RAISE EXCEPTION 'FAIL 5: Arun should inherit permissions via group, got: %', v_arun_perms;
    END IF;

    INSERT INTO fx VALUES ('auditor_role', v_custom_role) ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v;

    RAISE NOTICE 'ok 5  GROUP ROLE ASSIGNMENT — role assigned to group, member inherits permissions transitively';
END $$;

-- ============================================= 6 — EFFECTIVE-PERMISSION INSPECTOR ==
DO $$
DECLARE
    v_ws uuid;
    v_mallory_perms text[];
BEGIN
    v_ws := pg_temp.fx('ws');

    -- Mallory has 'member' role but no permission sets linked to it yet
    v_mallory_perms := public.effective_permissions(v_ws, pg_temp.fx('mallory'));
    -- Should be empty since 'member' system role has no permission_sets linked
    IF cardinality(v_mallory_perms) > 0 THEN
        RAISE EXCEPTION 'FAIL 6: Mallory should have no effective permissions yet, got: %', v_mallory_perms;
    END IF;

    -- Mallory can inspect her own permissions
    PERFORM pg_temp.as_user(pg_temp.fx('mallory'));
    v_mallory_perms := public.effective_permissions(v_ws, NULL);
    PERFORM pg_temp.as_postgres();
    -- Should succeed (no exception) even though empty

    RAISE NOTICE 'ok 6  EFFECTIVE-PERMISSION INSPECTOR — resolves direct + group permissions; self-query works';
END $$;

-- ==========================================
-- ATTACK TESTS: the exit criteria demand these pass.
-- ==========================================

-- ============================================= 7 — ADMIN CANNOT SELF-PROMOTE TO OWNER ==
DO $$
DECLARE
    v_ws uuid;
    v_owner_role uuid;
BEGIN
    v_ws := pg_temp.fx('ws');
    SELECT id INTO v_owner_role FROM public.roles
    WHERE workspace_id = v_ws AND name = 'owner' AND kind = 'system';

    -- Arun (admin) tries to assign himself the owner role
    PERFORM pg_temp.as_user(pg_temp.fx('arun'));
    BEGIN
        PERFORM public.admin_assign_role(v_ws, pg_temp.fx('arun'), v_owner_role);
        RAISE EXCEPTION 'FAIL 7: admin_assign_role should have refused self-promote to owner';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;

    -- Arun tries to assign owner role to Mallory (escalation through a proxy)
    BEGIN
        PERFORM public.admin_assign_role(v_ws, pg_temp.fx('mallory'), v_owner_role);
        RAISE EXCEPTION 'FAIL 7: admin should not be able to assign owner role to anyone';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;

    PERFORM pg_temp.as_postgres();
    RAISE NOTICE 'ok 7  ADMIN CANNOT SELF-PROMOTE — assign owner to self OR to another both refused when actor is admin';
END $$;

-- ============================================= 8 — MEMBER CANNOT PERFORM ADMIN OPERATIONS ==
DO $$
DECLARE
    v_ws uuid;
BEGIN
    v_ws := pg_temp.fx('ws');

    PERFORM pg_temp.as_user(pg_temp.fx('mallory'));

    -- Try to create a role
    BEGIN
        PERFORM public.admin_create_role(v_ws, 'Hacker Role');
        RAISE EXCEPTION 'FAIL 8: member should not create roles';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;

    -- Try to create a group
    BEGIN
        PERFORM public.admin_create_group(v_ws, 'Hacker Group', 'team');
        RAISE EXCEPTION 'FAIL 8: member should not create groups';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;

    -- Try to suspend Arun
    BEGIN
        PERFORM public.admin_suspend_member(v_ws, pg_temp.fx('arun'));
        RAISE EXCEPTION 'FAIL 8: member should not suspend others';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;

    -- Try to inspect someone else's permissions
    BEGIN
        PERFORM public.effective_permissions(v_ws, pg_temp.fx('arun'));
        RAISE EXCEPTION 'FAIL 8: member should not inspect others'' permissions';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;

    PERFORM pg_temp.as_postgres();
    RAISE NOTICE 'ok 8  MEMBER CANNOT ADMIN — create role, create group, suspend, inspect-other all refused for a regular member';
END $$;

-- ============================================= 9 — LAST-OWNER SAFEGUARD (REVOKE) ==
DO $$
DECLARE
    v_ws uuid;
    v_owner_role uuid;
BEGIN
    v_ws := pg_temp.fx('ws');
    SELECT id INTO v_owner_role FROM public.roles
    WHERE workspace_id = v_ws AND name = 'owner' AND kind = 'system';

    -- Priya is the only owner. She tries to revoke her own owner role.
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    BEGIN
        PERFORM public.admin_revoke_role(v_ws, pg_temp.fx('priya'), v_owner_role);
        RAISE EXCEPTION 'FAIL 9: last-owner revoke should have been refused';
    EXCEPTION WHEN check_violation THEN NULL; END;

    PERFORM pg_temp.as_postgres();
    RAISE NOTICE 'ok 9  LAST-OWNER SAFEGUARD (REVOKE) — cannot revoke the sole owner''s role';
END $$;

-- ============================================= 10 — LAST-OWNER SAFEGUARD (SUSPEND) ==
DO $$
DECLARE
    v_ws uuid;
BEGIN
    v_ws := pg_temp.fx('ws');

    -- Another owner needs to exist so the suspender test works correctly.
    -- Here Priya is the sole owner and tries to get suspended by Arun (admin).
    -- But an admin cannot suspend an owner — so this is a double gate.
    PERFORM pg_temp.as_user(pg_temp.fx('arun'));
    BEGIN
        PERFORM public.admin_suspend_member(v_ws, pg_temp.fx('priya'));
        RAISE EXCEPTION 'FAIL 10: admin should not be able to suspend an owner';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;

    -- Even if Priya tries to suspend herself (owner suspending owner), the last-owner check blocks it
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    BEGIN
        PERFORM public.admin_suspend_member(v_ws, pg_temp.fx('priya'));
        RAISE EXCEPTION 'FAIL 10: owner cannot suspend themselves';
    EXCEPTION WHEN check_violation THEN NULL; END;

    PERFORM pg_temp.as_postgres();
    RAISE NOTICE 'ok 10 LAST-OWNER SAFEGUARD (SUSPEND) — admin cannot suspend owner; sole owner cannot suspend self';
END $$;

-- ============================================= 11 — LAST-OWNER SAFEGUARD (REMOVE) ==
DO $$
DECLARE
    v_ws uuid;
BEGIN
    v_ws := pg_temp.fx('ws');

    -- Admin cannot remove an owner
    PERFORM pg_temp.as_user(pg_temp.fx('arun'));
    BEGIN
        PERFORM public.admin_remove_member(v_ws, pg_temp.fx('priya'));
        RAISE EXCEPTION 'FAIL 11: admin cannot remove an owner';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;

    -- Owner cannot remove themselves (must transfer ownership first)
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    BEGIN
        PERFORM public.admin_remove_member(v_ws, pg_temp.fx('priya'));
        RAISE EXCEPTION 'FAIL 11: owner cannot remove themselves';
    EXCEPTION WHEN check_violation THEN NULL; END;

    PERFORM pg_temp.as_postgres();
    RAISE NOTICE 'ok 11 LAST-OWNER SAFEGUARD (REMOVE) — admin cannot remove owner; owner cannot remove self';
END $$;

-- ============================================= 12 — OFFBOARDING CASCADE ==
DO $$
DECLARE
    v_ws uuid;
    v_role_count int;
    v_group_count int;
    v_status text;
BEGIN
    v_ws := pg_temp.fx('ws');

    -- Put Mallory in a group and give her a custom role assignment before offboarding
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    PERFORM public.admin_add_group_member(v_ws, pg_temp.fx('group'), pg_temp.fx('mallory'));
    PERFORM public.admin_assign_role(v_ws, pg_temp.fx('mallory'), pg_temp.fx('auditor_role'));
    PERFORM pg_temp.as_postgres();

    -- Verify she has role assignments and group memberships (as postgres to bypass RLS)
    SELECT count(*) INTO v_role_count FROM public.membership_role_assignments mra
    JOIN public.memberships m ON m.id = mra.membership_id
    WHERE m.workspace_id = v_ws AND m.user_id = pg_temp.fx('mallory');
    IF v_role_count < 2 THEN
        RAISE EXCEPTION 'FAIL 12 setup: Mallory should have at least 2 role assignments, got %', v_role_count;
    END IF;

    -- Remove Mallory (offboard) — as Priya (owner)
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    PERFORM public.admin_remove_member(v_ws, pg_temp.fx('mallory'));
    PERFORM pg_temp.as_postgres();

    -- Role assignments should be gone
    SELECT count(*) INTO v_role_count FROM public.membership_role_assignments mra
    JOIN public.memberships m ON m.id = mra.membership_id
    WHERE m.workspace_id = v_ws AND m.user_id = pg_temp.fx('mallory');
    IF v_role_count > 0 THEN
        RAISE EXCEPTION 'FAIL 12: offboarding should have removed all role assignments, still has %', v_role_count;
    END IF;

    -- Group memberships should be gone
    SELECT count(*) INTO v_group_count FROM public.group_memberships gm
    JOIN public.memberships m ON m.id = gm.membership_id
    WHERE m.workspace_id = v_ws AND m.user_id = pg_temp.fx('mallory');
    IF v_group_count > 0 THEN
        RAISE EXCEPTION 'FAIL 12: offboarding should have removed group memberships, still has %', v_group_count;
    END IF;

    -- Membership status should be 'removed'
    SELECT status INTO v_status FROM public.memberships
    WHERE workspace_id = v_ws AND user_id = pg_temp.fx('mallory');
    IF v_status <> 'removed' THEN
        RAISE EXCEPTION 'FAIL 12: membership status should be removed, got %', v_status;
    END IF;

    RAISE NOTICE 'ok 12 OFFBOARDING CASCADE — role assignments, group memberships all cleaned up; status=removed';
END $$;

-- ============================================= 13 — SYSTEM ROLES CANNOT BE DELETED ==
DO $$
DECLARE
    v_ws uuid;
    v_admin_role uuid;
BEGIN
    v_ws := pg_temp.fx('ws');
    SELECT id INTO v_admin_role FROM public.roles
    WHERE workspace_id = v_ws AND name = 'admin' AND kind = 'system';

    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    BEGIN
        PERFORM public.admin_delete_role(v_ws, v_admin_role);
        RAISE EXCEPTION 'FAIL 13: system roles should not be deletable';
    EXCEPTION WHEN check_violation THEN NULL; END;

    -- System roles cannot be renamed either
    BEGIN
        PERFORM public.admin_update_role(v_ws, v_admin_role, 'Super Admin');
        RAISE EXCEPTION 'FAIL 13: system roles should not be renameable';
    EXCEPTION WHEN check_violation THEN NULL; END;

    PERFORM pg_temp.as_postgres();
    RAISE NOTICE 'ok 13 SYSTEM ROLES IMMUTABLE — cannot delete or rename system roles';
END $$;

-- =============================================================================
DO $$ BEGIN RAISE NOTICE '=== S1.2 ALL 13 CHECKS PASSED ==='; END $$;
ROLLBACK;
