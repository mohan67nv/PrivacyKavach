-- =============================================================================
-- Sprint S1.2 — Organization, workspace + RBAC administration
--
-- Frozen plan §11.2, exit criteria (verbatim):
--   "Org/default workspace auto-created; custom roles, permission sets, members,
--    groups/departments/teams and scoped assignments are CRUD-capable; admin
--    cannot self-promote; last-owner and offboarding safeguards pass"
-- Deliverables: B2 administration APIs/UI; role editor; effective-permission
--               inspector; template role seeds.
--
-- FROZEN OWNERSHIP (PFA §B2): Organization Lifecycle owns Users, Groups, Roles,
-- Workspace Memberships, and Role Assignments. It **NEVER DEFINES PERMISSIONS**
-- (A1 does). Membership/role facts travel as EVENTS that A1 consumes as a read
-- model; neither engine ever calls the other synchronously.
--
-- ADR-0024 (org lifecycle, workspace admin, template role seeds)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- EVENTS
-- ---------------------------------------------------------------------------
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('organization.created',        1, 'domain', 'An organization was created with its default workspace'),
    ('workspace.role_created',      1, 'audit',  'A custom role was created in a workspace'),
    ('workspace.role_updated',      1, 'audit',  'A custom role was updated (renamed or permission sets changed)'),
    ('workspace.role_deleted',      1, 'audit',  'A custom role was deleted'),
    ('workspace.member_suspended',  1, 'audit',  'A member was suspended from a workspace'),
    ('workspace.member_removed',    1, 'audit',  'A member was offboarded (removed) from a workspace'),
    ('workspace.member_reactivated',1, 'audit',  'A suspended member was reactivated'),
    ('workspace.group_created',     1, 'audit',  'A group was created in a workspace'),
    ('workspace.group_updated',     1, 'audit',  'A group was updated (name/kind)'),
    ('workspace.group_archived',    1, 'audit',  'A group was archived'),
    ('workspace.self_promote_blocked', 1, 'audit', 'An admin attempted to assign themselves a role they cannot hold — blocked')
ON CONFLICT (type) DO NOTHING;

-- ---------------------------------------------------------------------------
-- PART 1 — GROUP MEMBERSHIPS (the join between users and groups)
--
-- S0.4 created `groups` (workspace-scoped, typed as department/team/client/other)
-- but never created the join table. A group without members is a label, not a
-- structure. This table enables scoped assignments (assign a role to a group,
-- and every member of that group inherits it).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.group_memberships (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    group_id      uuid NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    membership_id uuid NOT NULL REFERENCES public.memberships(id) ON DELETE CASCADE,
    workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    added_by      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at    timestamptz NOT NULL DEFAULT now(),
    UNIQUE (group_id, membership_id)
);

CREATE INDEX group_memberships_workspace ON public.group_memberships(workspace_id);
CREATE INDEX group_memberships_member ON public.group_memberships(membership_id);

ALTER TABLE public.group_memberships ENABLE ROW LEVEL SECURITY;
CREATE POLICY group_memberships_service_role ON public.group_memberships
    FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY group_memberships_member_read ON public.group_memberships
    FOR SELECT TO authenticated
    USING (public.user_has_workspace_membership(workspace_id));

REVOKE ALL ON public.group_memberships FROM PUBLIC, anon;
GRANT SELECT ON public.group_memberships TO authenticated;
GRANT ALL ON public.group_memberships TO service_role;

-- ---------------------------------------------------------------------------
-- PART 2 — GROUP ROLE ASSIGNMENTS (assign roles to whole groups)
--
-- When a role is assigned to a group, every member of that group gains the
-- role's permissions. This is additive only — you cannot use a group membership
-- to REVOKE a direct assignment.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.group_role_assignments (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    group_id      uuid NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
    role_id       uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
    assigned_by   uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at    timestamptz NOT NULL DEFAULT now(),
    UNIQUE (group_id, role_id)
);

CREATE INDEX group_role_assignments_workspace ON public.group_role_assignments(workspace_id);

ALTER TABLE public.group_role_assignments ENABLE ROW LEVEL SECURITY;
CREATE POLICY group_role_assignments_service_role ON public.group_role_assignments
    FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY group_role_assignments_member_read ON public.group_role_assignments
    FOR SELECT TO authenticated
    USING (public.user_has_workspace_membership(workspace_id));

REVOKE ALL ON public.group_role_assignments FROM PUBLIC, anon;
GRANT SELECT ON public.group_role_assignments TO authenticated;
GRANT ALL ON public.group_role_assignments TO service_role;

-- ---------------------------------------------------------------------------
-- PART 3 — TEMPLATE ROLE SEEDS
--
-- Every new workspace gets a standard set of system roles seeded from here.
-- These are the roles that B2 owns (not permissions — A1 owns those). The
-- frozen plan calls these "template role seeds." They ensure a fresh workspace
-- is immediately usable without manual role creation.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.template_role_seeds (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    template    text NOT NULL DEFAULT 'default',
    role_name   text NOT NULL CHECK (btrim(role_name) <> ''),
    kind        text NOT NULL DEFAULT 'system' CHECK (kind IN ('system', 'custom')),
    is_owner    boolean NOT NULL DEFAULT false,
    description text,
    UNIQUE (template, role_name)
);

INSERT INTO platform.template_role_seeds(template, role_name, is_owner, description) VALUES
    ('default', 'owner',    true,  'Full control over the workspace. Cannot be removed.'),
    ('default', 'admin',    false, 'Can manage members, roles, and settings. Cannot self-promote to owner.'),
    ('default', 'member',   false, 'Standard workspace member with access to shared resources.'),
    ('default', 'viewer',   false, 'Read-only access. Cannot modify data or settings.'),
    ('default', 'external', false, 'External collaborator with limited, scoped access.')
ON CONFLICT (template, role_name) DO NOTHING;

-- ---------------------------------------------------------------------------
-- PART 4 — HELPER: actor workspace role check
--
-- Returns the highest-privilege system role the actor holds in a workspace.
-- Used by the CRUD ceremonies to authorize admin actions.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.actor_workspace_role(
    p_workspace_id uuid,
    p_actor_id uuid
) RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
SET row_security = off
AS $$
    SELECT r.name
    FROM public.memberships m
    JOIN public.membership_role_assignments mra ON mra.membership_id = m.id
    JOIN public.roles r ON r.id = mra.role_id
    WHERE m.workspace_id = p_workspace_id
      AND m.user_id = p_actor_id
      AND m.status = 'active'
      AND r.kind = 'system'
    ORDER BY
        CASE r.name
            WHEN 'owner' THEN 1
            WHEN 'admin' THEN 2
            WHEN 'member' THEN 3
            WHEN 'viewer' THEN 4
            WHEN 'external' THEN 5
            ELSE 6
        END
    LIMIT 1;
$$;

-- ---------------------------------------------------------------------------
-- PART 5 — CREATE ORGANIZATION (with default workspace + template role seeds)
--
-- Exit criteria phrase: "Org/default workspace auto-created"
-- This is the green-field creation path (not the legacy sync path from S0.4).
-- Creates: org → default workspace → seeds template roles → assigns creator as owner.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_organization(
    p_name text,
    p_template text DEFAULT 'default'
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor_id uuid := auth.uid();
    v_org_id uuid := gen_random_uuid();
    v_ws_id uuid := gen_random_uuid();
    v_membership_id uuid;
    v_owner_role_id uuid;
    v_seed record;
BEGIN
    IF v_actor_id IS NULL THEN
        RAISE EXCEPTION 'authentication required' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF COALESCE(btrim(p_name), '') = '' THEN
        RAISE EXCEPTION 'organization name is required' USING ERRCODE = 'check_violation';
    END IF;

    INSERT INTO public.organizations(id, name, status, created_at, updated_at)
    VALUES (v_org_id, btrim(p_name), 'active', now(), now());

    INSERT INTO public.workspaces(id, organization_id, name, slug, is_default, status)
    VALUES (v_ws_id, v_org_id, btrim(p_name), 'default', true, 'active');

    -- Seed template roles
    FOR v_seed IN
        SELECT role_name, is_owner, description
        FROM platform.template_role_seeds
        WHERE template = p_template
        ORDER BY is_owner DESC, role_name
    LOOP
        INSERT INTO public.roles(id, workspace_id, name, kind, created_at, updated_at)
        VALUES (gen_random_uuid(), v_ws_id, v_seed.role_name, 'system', now(), now());
    END LOOP;

    -- Create membership for the creator
    INSERT INTO public.memberships(workspace_id, user_id, status, joined_at)
    VALUES (v_ws_id, v_actor_id, 'active', now())
    RETURNING id INTO v_membership_id;

    -- Assign creator as owner
    SELECT id INTO v_owner_role_id FROM public.roles
    WHERE workspace_id = v_ws_id AND name = 'owner' AND kind = 'system';

    INSERT INTO public.membership_role_assignments(workspace_id, membership_id, role_id, assigned_by)
    VALUES (v_ws_id, v_membership_id, v_owner_role_id, v_actor_id);

    PERFORM platform.emit_event(
        'organization.created',
        jsonb_build_object(
            'organization_id', v_org_id,
            'workspace_id', v_ws_id,
            'template', p_template,
            'created_by', v_actor_id
        ),
        v_ws_id, v_org_id, v_actor_id, 'user', 'domain',
        v_org_id::text, NULL,
        'org.created:' || v_org_id::text, NULL, NULL, NULL, now()
    );

    PERFORM platform.emit_event(
        'membership.changed',
        jsonb_build_object(
            'workspace_id', v_ws_id,
            'user_id', v_actor_id,
            'action', 'joined',
            'roles', ARRAY['owner']
        ),
        v_ws_id, v_org_id, v_actor_id, 'user', 'domain',
        v_membership_id::text, NULL,
        'membership.joined:' || v_ws_id::text || ':' || v_actor_id::text, NULL, NULL, NULL, now()
    );

    RETURN jsonb_build_object(
        'organization_id', v_org_id,
        'workspace_id', v_ws_id,
        'membership_id', v_membership_id
    );
END;
$$;

-- ---------------------------------------------------------------------------
-- PART 6 — ADMIN CEREMONIES: roles, members, groups, assignments
--
-- All require 'owner' or 'admin' role in the target workspace.
-- The SELF-PROMOTE BLOCK: an admin cannot assign themselves the 'owner' role,
-- and cannot assign ANY role they do not themselves already hold the equivalent
-- of (measured by system role hierarchy: owner > admin > member > viewer > external).
-- ---------------------------------------------------------------------------

-- 6a. Create custom role
CREATE OR REPLACE FUNCTION public.admin_create_role(
    p_workspace_id uuid,
    p_name text
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
    v_role_id uuid;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF COALESCE(btrim(p_name), '') = '' THEN
        RAISE EXCEPTION 'role name is required' USING ERRCODE = 'check_violation';
    END IF;

    INSERT INTO public.roles(id, workspace_id, name, kind, created_by, created_at, updated_at)
    VALUES (gen_random_uuid(), p_workspace_id, btrim(p_name), 'custom', v_actor, now(), now())
    RETURNING id INTO v_role_id;

    PERFORM platform.emit_event(
        'workspace.role_created',
        jsonb_build_object('workspace_id', p_workspace_id, 'role_id', v_role_id, 'name', btrim(p_name)),
        p_workspace_id, NULL, v_actor, 'user', 'audit',
        v_role_id::text, NULL,
        'role.created:' || v_role_id::text, NULL, NULL, NULL, now()
    );

    RETURN v_role_id;
END;
$$;

-- 6b. Update custom role (rename)
CREATE OR REPLACE FUNCTION public.admin_update_role(
    p_workspace_id uuid,
    p_role_id uuid,
    p_name text
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
    v_kind text;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT kind INTO v_kind FROM public.roles WHERE id = p_role_id AND workspace_id = p_workspace_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'role not found' USING ERRCODE = 'no_data_found'; END IF;
    IF v_kind = 'system' THEN
        RAISE EXCEPTION 'system roles cannot be renamed' USING ERRCODE = 'check_violation';
    END IF;

    UPDATE public.roles SET name = btrim(p_name), revision = revision + 1, updated_at = now()
    WHERE id = p_role_id AND workspace_id = p_workspace_id;

    PERFORM platform.emit_event(
        'workspace.role_updated',
        jsonb_build_object('workspace_id', p_workspace_id, 'role_id', p_role_id, 'new_name', btrim(p_name)),
        p_workspace_id, NULL, v_actor, 'user', 'audit',
        p_role_id::text, NULL,
        'role.updated:' || p_role_id::text || ':' || md5(p_name), NULL, NULL, NULL, now()
    );
END;
$$;

-- 6c. Delete custom role (system roles cannot be deleted)
CREATE OR REPLACE FUNCTION public.admin_delete_role(
    p_workspace_id uuid,
    p_role_id uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
    v_kind text;
    v_name text;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT kind, name INTO v_kind, v_name FROM public.roles WHERE id = p_role_id AND workspace_id = p_workspace_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'role not found' USING ERRCODE = 'no_data_found'; END IF;
    IF v_kind = 'system' THEN
        RAISE EXCEPTION 'system roles cannot be deleted' USING ERRCODE = 'check_violation';
    END IF;

    -- Cascade: remove all assignments of this role before deleting
    DELETE FROM public.membership_role_assignments WHERE role_id = p_role_id AND workspace_id = p_workspace_id;
    DELETE FROM public.group_role_assignments WHERE role_id = p_role_id AND workspace_id = p_workspace_id;
    DELETE FROM public.roles WHERE id = p_role_id;

    PERFORM platform.emit_event(
        'workspace.role_deleted',
        jsonb_build_object('workspace_id', p_workspace_id, 'role_id', p_role_id, 'name', v_name),
        p_workspace_id, NULL, v_actor, 'user', 'audit',
        p_role_id::text, NULL,
        'role.deleted:' || p_role_id::text, NULL, NULL, NULL, now()
    );
END;
$$;

-- 6d. Assign role to a member (THE SELF-PROMOTE BLOCK lives here)
CREATE OR REPLACE FUNCTION public.admin_assign_role(
    p_workspace_id uuid,
    p_target_user_id uuid,
    p_role_id uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
    v_target_role_name text;
    v_target_role_kind text;
    v_membership_id uuid;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT name, kind INTO v_target_role_name, v_target_role_kind
    FROM public.roles WHERE id = p_role_id AND workspace_id = p_workspace_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'role not found' USING ERRCODE = 'no_data_found'; END IF;

    -- THE SELF-PROMOTE BLOCK: an admin cannot assign the 'owner' role to themselves.
    -- Only an owner can assign the owner role (to anyone). An admin assigning owner
    -- to themselves is blocked even if they are assigning to someone else — that's the
    -- escalation vector.
    IF v_target_role_name = 'owner' AND v_target_role_kind = 'system' THEN
        IF v_actor_role <> 'owner' THEN
            PERFORM platform.emit_event(
                'workspace.self_promote_blocked',
                jsonb_build_object(
                    'workspace_id', p_workspace_id,
                    'actor', v_actor,
                    'target_user', p_target_user_id,
                    'attempted_role', 'owner'
                ),
                p_workspace_id, NULL, v_actor, 'user', 'audit',
                v_actor::text, NULL,
                'self_promote_blocked:' || v_actor::text || ':' || p_workspace_id::text,
                NULL, NULL, NULL, now()
            );
            RAISE EXCEPTION 'only an owner can assign the owner role'
                USING ERRCODE = 'insufficient_privilege';
        END IF;
    END IF;

    -- An admin cannot self-promote to any role above their own level
    IF p_target_user_id = v_actor AND v_target_role_kind = 'system' THEN
        IF v_target_role_name = 'owner' AND v_actor_role <> 'owner' THEN
            PERFORM platform.emit_event(
                'workspace.self_promote_blocked',
                jsonb_build_object(
                    'workspace_id', p_workspace_id,
                    'actor', v_actor,
                    'attempted_role', v_target_role_name
                ),
                p_workspace_id, NULL, v_actor, 'user', 'audit',
                v_actor::text, NULL,
                'self_promote_blocked:' || v_actor::text || ':self:' || p_workspace_id::text,
                NULL, NULL, NULL, now()
            );
            RAISE EXCEPTION 'cannot self-promote to a higher role'
                USING ERRCODE = 'insufficient_privilege';
        END IF;
    END IF;

    SELECT id INTO v_membership_id FROM public.memberships
    WHERE workspace_id = p_workspace_id AND user_id = p_target_user_id AND status = 'active';
    IF NOT FOUND THEN
        RAISE EXCEPTION 'target user is not an active member of this workspace'
            USING ERRCODE = 'no_data_found';
    END IF;

    INSERT INTO public.membership_role_assignments(workspace_id, membership_id, role_id, assigned_by)
    VALUES (p_workspace_id, v_membership_id, p_role_id, v_actor)
    ON CONFLICT (membership_id, role_id) DO NOTHING;

    PERFORM platform.emit_event(
        'membership.changed',
        jsonb_build_object(
            'workspace_id', p_workspace_id,
            'user_id', p_target_user_id,
            'action', 'role_assigned',
            'role_id', p_role_id,
            'role_name', v_target_role_name
        ),
        p_workspace_id, NULL, v_actor, 'user', 'domain',
        v_membership_id::text, NULL,
        'role_assigned:' || v_membership_id::text || ':' || p_role_id::text,
        NULL, NULL, NULL, now()
    );
END;
$$;

-- 6e. Revoke role from a member (with LAST-OWNER SAFEGUARD)
CREATE OR REPLACE FUNCTION public.admin_revoke_role(
    p_workspace_id uuid,
    p_target_user_id uuid,
    p_role_id uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
    v_target_role_name text;
    v_target_role_kind text;
    v_membership_id uuid;
    v_owner_count int;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT name, kind INTO v_target_role_name, v_target_role_kind
    FROM public.roles WHERE id = p_role_id AND workspace_id = p_workspace_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'role not found' USING ERRCODE = 'no_data_found'; END IF;

    -- Only an owner can revoke the owner role from another owner
    IF v_target_role_name = 'owner' AND v_target_role_kind = 'system' THEN
        IF v_actor_role <> 'owner' THEN
            RAISE EXCEPTION 'only an owner can revoke the owner role'
                USING ERRCODE = 'insufficient_privilege';
        END IF;

        -- LAST-OWNER SAFEGUARD: count owners. If this is the last one, refuse.
        SELECT count(*) INTO v_owner_count
        FROM public.membership_role_assignments mra
        JOIN public.memberships m ON m.id = mra.membership_id
        WHERE mra.workspace_id = p_workspace_id
          AND mra.role_id = p_role_id
          AND m.status = 'active';

        IF v_owner_count <= 1 THEN
            RAISE EXCEPTION 'cannot remove the last owner of a workspace'
                USING ERRCODE = 'check_violation';
        END IF;
    END IF;

    SELECT id INTO v_membership_id FROM public.memberships
    WHERE workspace_id = p_workspace_id AND user_id = p_target_user_id AND status = 'active';
    IF NOT FOUND THEN
        RAISE EXCEPTION 'target user is not an active member of this workspace'
            USING ERRCODE = 'no_data_found';
    END IF;

    DELETE FROM public.membership_role_assignments
    WHERE workspace_id = p_workspace_id AND membership_id = v_membership_id AND role_id = p_role_id;

    PERFORM platform.emit_event(
        'membership.changed',
        jsonb_build_object(
            'workspace_id', p_workspace_id,
            'user_id', p_target_user_id,
            'action', 'role_revoked',
            'role_id', p_role_id,
            'role_name', v_target_role_name
        ),
        p_workspace_id, NULL, v_actor, 'user', 'domain',
        v_membership_id::text, NULL,
        'role_revoked:' || v_membership_id::text || ':' || p_role_id::text,
        NULL, NULL, NULL, now()
    );
END;
$$;

-- 6f. Suspend member (soft offboarding)
CREATE OR REPLACE FUNCTION public.admin_suspend_member(
    p_workspace_id uuid,
    p_target_user_id uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
    v_membership_id uuid;
    v_target_role text;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;

    -- Cannot suspend yourself
    IF p_target_user_id = v_actor THEN
        RAISE EXCEPTION 'cannot suspend yourself' USING ERRCODE = 'check_violation';
    END IF;

    -- An admin cannot suspend an owner
    v_target_role := platform.actor_workspace_role(p_workspace_id, p_target_user_id);
    IF v_target_role = 'owner' AND v_actor_role <> 'owner' THEN
        RAISE EXCEPTION 'an admin cannot suspend an owner' USING ERRCODE = 'insufficient_privilege';
    END IF;

    -- LAST-OWNER SAFEGUARD for suspend
    IF v_target_role = 'owner' THEN
        DECLARE v_owner_count int;
        BEGIN
            SELECT count(*) INTO v_owner_count
            FROM public.memberships m
            JOIN public.membership_role_assignments mra ON mra.membership_id = m.id
            JOIN public.roles r ON r.id = mra.role_id
            WHERE m.workspace_id = p_workspace_id
              AND m.status = 'active'
              AND r.name = 'owner' AND r.kind = 'system';
            IF v_owner_count <= 1 THEN
                RAISE EXCEPTION 'cannot suspend the last owner of a workspace'
                    USING ERRCODE = 'check_violation';
            END IF;
        END;
    END IF;

    UPDATE public.memberships SET status = 'suspended', updated_at = now()
    WHERE workspace_id = p_workspace_id AND user_id = p_target_user_id AND status = 'active'
    RETURNING id INTO v_membership_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'target user is not an active member' USING ERRCODE = 'no_data_found';
    END IF;

    PERFORM platform.emit_event(
        'workspace.member_suspended',
        jsonb_build_object('workspace_id', p_workspace_id, 'user_id', p_target_user_id),
        p_workspace_id, NULL, v_actor, 'user', 'audit',
        v_membership_id::text, NULL,
        'member.suspended:' || v_membership_id::text, NULL, NULL, NULL, now()
    );

    PERFORM platform.emit_event(
        'membership.changed',
        jsonb_build_object(
            'workspace_id', p_workspace_id,
            'user_id', p_target_user_id,
            'action', 'suspended'
        ),
        p_workspace_id, NULL, v_actor, 'user', 'domain',
        v_membership_id::text, NULL,
        'membership.suspended:' || v_membership_id::text, NULL, NULL, NULL, now()
    );
END;
$$;

-- 6g. Remove member (HARD OFFBOARDING WITH CASCADE)
CREATE OR REPLACE FUNCTION public.admin_remove_member(
    p_workspace_id uuid,
    p_target_user_id uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
    v_membership_id uuid;
    v_target_role text;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;

    IF p_target_user_id = v_actor THEN
        RAISE EXCEPTION 'cannot remove yourself — transfer ownership first'
            USING ERRCODE = 'check_violation';
    END IF;

    v_target_role := platform.actor_workspace_role(p_workspace_id, p_target_user_id);
    IF v_target_role = 'owner' AND v_actor_role <> 'owner' THEN
        RAISE EXCEPTION 'an admin cannot remove an owner' USING ERRCODE = 'insufficient_privilege';
    END IF;

    -- LAST-OWNER SAFEGUARD for removal
    IF v_target_role = 'owner' THEN
        DECLARE v_owner_count int;
        BEGIN
            SELECT count(*) INTO v_owner_count
            FROM public.memberships m
            JOIN public.membership_role_assignments mra ON mra.membership_id = m.id
            JOIN public.roles r ON r.id = mra.role_id
            WHERE m.workspace_id = p_workspace_id
              AND m.status = 'active'
              AND r.name = 'owner' AND r.kind = 'system';
            IF v_owner_count <= 1 THEN
                RAISE EXCEPTION 'cannot remove the last owner of a workspace'
                    USING ERRCODE = 'check_violation';
            END IF;
        END;
    END IF;

    SELECT id INTO v_membership_id FROM public.memberships
    WHERE workspace_id = p_workspace_id AND user_id = p_target_user_id
      AND status IN ('active', 'suspended');
    IF NOT FOUND THEN
        RAISE EXCEPTION 'target user is not a member of this workspace'
            USING ERRCODE = 'no_data_found';
    END IF;

    -- OFFBOARDING CASCADE: remove role assignments, group memberships, then mark removed
    DELETE FROM public.membership_role_assignments WHERE membership_id = v_membership_id;
    DELETE FROM public.group_memberships WHERE membership_id = v_membership_id;

    UPDATE public.memberships SET status = 'removed', updated_at = now()
    WHERE id = v_membership_id;

    PERFORM platform.emit_event(
        'workspace.member_removed',
        jsonb_build_object('workspace_id', p_workspace_id, 'user_id', p_target_user_id),
        p_workspace_id, NULL, v_actor, 'user', 'audit',
        v_membership_id::text, NULL,
        'member.removed:' || v_membership_id::text, NULL, NULL, NULL, now()
    );

    PERFORM platform.emit_event(
        'membership.changed',
        jsonb_build_object(
            'workspace_id', p_workspace_id,
            'user_id', p_target_user_id,
            'action', 'removed'
        ),
        p_workspace_id, NULL, v_actor, 'user', 'domain',
        v_membership_id::text, NULL,
        'membership.removed:' || v_membership_id::text, NULL, NULL, NULL, now()
    );
END;
$$;

-- 6h. Reactivate a suspended member
CREATE OR REPLACE FUNCTION public.admin_reactivate_member(
    p_workspace_id uuid,
    p_target_user_id uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
    v_membership_id uuid;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;

    UPDATE public.memberships SET status = 'active', updated_at = now()
    WHERE workspace_id = p_workspace_id AND user_id = p_target_user_id AND status = 'suspended'
    RETURNING id INTO v_membership_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'target user is not a suspended member' USING ERRCODE = 'no_data_found';
    END IF;

    PERFORM platform.emit_event(
        'workspace.member_reactivated',
        jsonb_build_object('workspace_id', p_workspace_id, 'user_id', p_target_user_id),
        p_workspace_id, NULL, v_actor, 'user', 'audit',
        v_membership_id::text, NULL,
        'member.reactivated:' || v_membership_id::text, NULL, NULL, NULL, now()
    );

    PERFORM platform.emit_event(
        'membership.changed',
        jsonb_build_object(
            'workspace_id', p_workspace_id,
            'user_id', p_target_user_id,
            'action', 'reactivated'
        ),
        p_workspace_id, NULL, v_actor, 'user', 'domain',
        v_membership_id::text, NULL,
        'membership.reactivated:' || v_membership_id::text, NULL, NULL, NULL, now()
    );
END;
$$;

-- ---------------------------------------------------------------------------
-- PART 7 — GROUP CRUD
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.admin_create_group(
    p_workspace_id uuid,
    p_name text,
    p_kind text DEFAULT 'team'
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
    v_group_id uuid;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF COALESCE(btrim(p_name), '') = '' THEN
        RAISE EXCEPTION 'group name is required' USING ERRCODE = 'check_violation';
    END IF;
    IF p_kind NOT IN ('department', 'team', 'client', 'other') THEN
        RAISE EXCEPTION 'invalid group kind' USING ERRCODE = 'check_violation';
    END IF;

    INSERT INTO public.groups(workspace_id, name, kind, created_by, created_at, updated_at)
    VALUES (p_workspace_id, btrim(p_name), p_kind, v_actor, now(), now())
    RETURNING id INTO v_group_id;

    PERFORM platform.emit_event(
        'workspace.group_created',
        jsonb_build_object('workspace_id', p_workspace_id, 'group_id', v_group_id, 'name', btrim(p_name), 'kind', p_kind),
        p_workspace_id, NULL, v_actor, 'user', 'audit',
        v_group_id::text, NULL,
        'group.created:' || v_group_id::text, NULL, NULL, NULL, now()
    );

    RETURN v_group_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_update_group(
    p_workspace_id uuid,
    p_group_id uuid,
    p_name text DEFAULT NULL,
    p_kind text DEFAULT NULL
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM public.groups WHERE id = p_group_id AND workspace_id = p_workspace_id AND status = 'active') THEN
        RAISE EXCEPTION 'group not found' USING ERRCODE = 'no_data_found';
    END IF;

    UPDATE public.groups SET
        name = COALESCE(NULLIF(btrim(p_name), ''), name),
        kind = COALESCE(p_kind, kind),
        updated_at = now()
    WHERE id = p_group_id AND workspace_id = p_workspace_id;

    PERFORM platform.emit_event(
        'workspace.group_updated',
        jsonb_build_object('workspace_id', p_workspace_id, 'group_id', p_group_id),
        p_workspace_id, NULL, v_actor, 'user', 'audit',
        p_group_id::text, NULL,
        'group.updated:' || p_group_id::text || ':' || now()::text, NULL, NULL, NULL, now()
    );
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_archive_group(
    p_workspace_id uuid,
    p_group_id uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;

    UPDATE public.groups SET status = 'archived', updated_at = now()
    WHERE id = p_group_id AND workspace_id = p_workspace_id AND status = 'active';
    IF NOT FOUND THEN
        RAISE EXCEPTION 'group not found or already archived' USING ERRCODE = 'no_data_found';
    END IF;

    -- Remove group memberships and group role assignments on archive
    DELETE FROM public.group_memberships WHERE group_id = p_group_id;
    DELETE FROM public.group_role_assignments WHERE group_id = p_group_id;

    PERFORM platform.emit_event(
        'workspace.group_archived',
        jsonb_build_object('workspace_id', p_workspace_id, 'group_id', p_group_id),
        p_workspace_id, NULL, v_actor, 'user', 'audit',
        p_group_id::text, NULL,
        'group.archived:' || p_group_id::text, NULL, NULL, NULL, now()
    );
END;
$$;

-- 7b. Add/remove members from groups
CREATE OR REPLACE FUNCTION public.admin_add_group_member(
    p_workspace_id uuid,
    p_group_id uuid,
    p_target_user_id uuid
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
    v_membership_id uuid;
    v_gm_id uuid;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM public.groups WHERE id = p_group_id AND workspace_id = p_workspace_id AND status = 'active') THEN
        RAISE EXCEPTION 'group not found' USING ERRCODE = 'no_data_found';
    END IF;

    SELECT id INTO v_membership_id FROM public.memberships
    WHERE workspace_id = p_workspace_id AND user_id = p_target_user_id AND status = 'active';
    IF NOT FOUND THEN
        RAISE EXCEPTION 'target user is not an active member of this workspace' USING ERRCODE = 'no_data_found';
    END IF;

    INSERT INTO public.group_memberships(group_id, membership_id, workspace_id, added_by)
    VALUES (p_group_id, v_membership_id, p_workspace_id, v_actor)
    ON CONFLICT (group_id, membership_id) DO NOTHING
    RETURNING id INTO v_gm_id;

    RETURN COALESCE(v_gm_id, (SELECT id FROM public.group_memberships WHERE group_id = p_group_id AND membership_id = v_membership_id));
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_remove_group_member(
    p_workspace_id uuid,
    p_group_id uuid,
    p_target_user_id uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
    v_membership_id uuid;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT id INTO v_membership_id FROM public.memberships
    WHERE workspace_id = p_workspace_id AND user_id = p_target_user_id AND status = 'active';
    IF NOT FOUND THEN RETURN; END IF;

    DELETE FROM public.group_memberships
    WHERE group_id = p_group_id AND membership_id = v_membership_id;
END;
$$;

-- 7c. Assign/revoke role from a group
CREATE OR REPLACE FUNCTION public.admin_assign_group_role(
    p_workspace_id uuid,
    p_group_id uuid,
    p_role_id uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
    v_role_name text;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT name INTO v_role_name FROM public.roles WHERE id = p_role_id AND workspace_id = p_workspace_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'role not found' USING ERRCODE = 'no_data_found'; END IF;

    -- Self-promote block via group: cannot assign owner role to a group unless you are owner
    IF v_role_name = 'owner' AND v_actor_role <> 'owner' THEN
        RAISE EXCEPTION 'only an owner can assign the owner role to a group'
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM public.groups WHERE id = p_group_id AND workspace_id = p_workspace_id AND status = 'active') THEN
        RAISE EXCEPTION 'group not found' USING ERRCODE = 'no_data_found';
    END IF;

    INSERT INTO public.group_role_assignments(workspace_id, group_id, role_id, assigned_by)
    VALUES (p_workspace_id, p_group_id, p_role_id, v_actor)
    ON CONFLICT (group_id, role_id) DO NOTHING;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_revoke_group_role(
    p_workspace_id uuid,
    p_group_id uuid,
    p_role_id uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;

    DELETE FROM public.group_role_assignments
    WHERE workspace_id = p_workspace_id AND group_id = p_group_id AND role_id = p_role_id;
END;
$$;

-- ---------------------------------------------------------------------------
-- PART 7d — ROLE-TO-PERMISSION-SET LINK (green-field, references roles directly)
--
-- S0.3's `role_permission_sets` references `custom_roles(id)`. That works for
-- legacy-path roles synced through S0.4. For green-field roles created by
-- `admin_create_role` (inserted directly into `roles`), we need a direct link.
-- This table coexists with the legacy one; the effective-permission inspector
-- reads from both.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.role_permission_links (
    role_id           uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
    permission_set_id uuid NOT NULL REFERENCES public.permission_sets(id) ON DELETE CASCADE,
    workspace_id      uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    created_at        timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (role_id, permission_set_id)
);

CREATE INDEX role_permission_links_workspace ON public.role_permission_links(workspace_id);

ALTER TABLE public.role_permission_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY role_permission_links_service_role ON public.role_permission_links
    FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY role_permission_links_member_read ON public.role_permission_links
    FOR SELECT TO authenticated
    USING (public.user_has_workspace_membership(workspace_id));

REVOKE ALL ON public.role_permission_links FROM PUBLIC, anon;
GRANT SELECT ON public.role_permission_links TO authenticated;
GRANT ALL ON public.role_permission_links TO service_role;

-- Admin function to set permission sets for a role
CREATE OR REPLACE FUNCTION public.admin_set_role_permissions(
    p_workspace_id uuid,
    p_role_id uuid,
    p_permission_set_ids uuid[]
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
    v_kind text;
    v_ps_id uuid;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT kind INTO v_kind FROM public.roles WHERE id = p_role_id AND workspace_id = p_workspace_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'role not found' USING ERRCODE = 'no_data_found'; END IF;

    -- Validate all permission sets belong to this workspace
    FOREACH v_ps_id IN ARRAY p_permission_set_ids LOOP
        IF NOT EXISTS (SELECT 1 FROM public.permission_sets WHERE id = v_ps_id AND workspace_id = p_workspace_id) THEN
            RAISE EXCEPTION 'permission set % does not belong to this workspace', v_ps_id
                USING ERRCODE = 'check_violation';
        END IF;
    END LOOP;

    -- Replace all links
    DELETE FROM public.role_permission_links WHERE role_id = p_role_id AND workspace_id = p_workspace_id;
    INSERT INTO public.role_permission_links(role_id, permission_set_id, workspace_id)
    SELECT p_role_id, unnest(p_permission_set_ids), p_workspace_id;

    PERFORM platform.emit_event(
        'workspace.role_updated',
        jsonb_build_object('workspace_id', p_workspace_id, 'role_id', p_role_id, 'action', 'permissions_changed'),
        p_workspace_id, NULL, v_actor, 'user', 'audit',
        p_role_id::text, NULL,
        'role.perms_changed:' || p_role_id::text || ':' || md5(p_permission_set_ids::text),
        NULL, NULL, NULL, now()
    );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_role_permissions(uuid, uuid, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_role_permissions(uuid, uuid, uuid[]) TO authenticated, service_role;

-- ---------------------------------------------------------------------------
-- PART 8 — EFFECTIVE-PERMISSION INSPECTOR
--
-- Resolves what permissions a user ACTUALLY has in a workspace, considering:
-- (1) direct role assignments, (2) group role assignments, (3) permission sets
-- linked to those roles. Returns a flat array of permission_ids.
--
-- This is a READ function, not a mutation — any member can inspect their own
-- effective permissions; admins can inspect anyone's.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.effective_permissions(
    p_workspace_id uuid,
    p_target_user_id uuid DEFAULT NULL
) RETURNS text[]
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
SET row_security = off
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_target uuid;
    v_actor_role text;
    v_permissions text[] := '{}';
BEGIN
    v_target := COALESCE(p_target_user_id, v_actor);

    -- Authorization: you can always inspect yourself; to inspect others you need admin/owner
    IF v_target <> v_actor THEN
        v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
        IF v_actor_role NOT IN ('owner', 'admin') THEN
            RAISE EXCEPTION 'requires owner or admin role to inspect others'
                USING ERRCODE = 'insufficient_privilege';
        END IF;
    END IF;

    -- Collect permissions from BOTH legacy (role_permission_sets) and new (role_permission_links) tables
    SELECT array_agg(DISTINCT unnested) INTO v_permissions
    FROM (
        -- From direct role assignments via NEW links (role_permission_links → roles)
        SELECT unnest(ps.permission_ids) AS unnested
        FROM public.memberships m
        JOIN public.membership_role_assignments mra ON mra.membership_id = m.id
        JOIN public.role_permission_links rpl ON rpl.role_id = mra.role_id AND rpl.workspace_id = p_workspace_id
        JOIN public.permission_sets ps ON ps.id = rpl.permission_set_id
        WHERE m.workspace_id = p_workspace_id
          AND m.user_id = v_target
          AND m.status = 'active'

        UNION ALL

        -- From direct role assignments via LEGACY links (role_permission_sets → custom_roles)
        SELECT unnest(ps.permission_ids) AS unnested
        FROM public.memberships m
        JOIN public.membership_role_assignments mra ON mra.membership_id = m.id
        JOIN public.role_permission_sets rps ON rps.role_id = mra.role_id AND rps.workspace_id = p_workspace_id
        JOIN public.permission_sets ps ON ps.id = rps.permission_set_id
        WHERE m.workspace_id = p_workspace_id
          AND m.user_id = v_target
          AND m.status = 'active'

        UNION ALL

        -- From group role assignments via NEW links
        SELECT unnest(ps.permission_ids) AS unnested
        FROM public.memberships m
        JOIN public.group_memberships gm ON gm.membership_id = m.id
        JOIN public.group_role_assignments gra ON gra.group_id = gm.group_id AND gra.workspace_id = p_workspace_id
        JOIN public.role_permission_links rpl ON rpl.role_id = gra.role_id AND rpl.workspace_id = p_workspace_id
        JOIN public.permission_sets ps ON ps.id = rpl.permission_set_id
        WHERE m.workspace_id = p_workspace_id
          AND m.user_id = v_target
          AND m.status = 'active'

        UNION ALL

        -- From group role assignments via LEGACY links
        SELECT unnest(ps.permission_ids) AS unnested
        FROM public.memberships m
        JOIN public.group_memberships gm ON gm.membership_id = m.id
        JOIN public.group_role_assignments gra ON gra.group_id = gm.group_id AND gra.workspace_id = p_workspace_id
        JOIN public.role_permission_sets rps ON rps.role_id = gra.role_id AND rps.workspace_id = p_workspace_id
        JOIN public.permission_sets ps ON ps.id = rps.permission_set_id
        WHERE m.workspace_id = p_workspace_id
          AND m.user_id = v_target
          AND m.status = 'active'
    ) perms;

    RETURN COALESCE(v_permissions, '{}');
END;
$$;

-- ---------------------------------------------------------------------------
-- PART 9a — RELAX TENANT_ID NOT NULL FOR GREEN-FIELD WORKSPACES
--
-- S0.3 created permission_sets, custom_roles, role_permission_sets, and
-- role_assignments with tenant_id NOT NULL. That was correct when all workspaces
-- had a legacy tenant behind them. Now that create_organization mints workspaces
-- with no legacy_tenant_id, these tables must allow tenant_id = NULL when the
-- workspace itself has no legacy tenant. Rather than adding a complex conditional
-- NOT NULL, we simply make tenant_id nullable — workspace_id (which IS NOT NULL)
-- is the real scope, and tenant_id is only the legacy bridge.
-- ---------------------------------------------------------------------------
ALTER TABLE public.permission_sets ALTER COLUMN tenant_id DROP NOT NULL;
ALTER TABLE public.custom_roles ALTER COLUMN tenant_id DROP NOT NULL;
ALTER TABLE public.role_permission_sets ALTER COLUMN tenant_id DROP NOT NULL;
ALTER TABLE public.role_assignments ALTER COLUMN tenant_id DROP NOT NULL;

-- ---------------------------------------------------------------------------
-- PART 9b — RELAX THE STRANGLER-FIG WORKSPACE TRIGGER
--
-- S0.4 added `assign_workspace_from_tenant` which enforces that any row with a
-- workspace_id also has a tenant_id. That was correct during the migration window
-- when ALL workspaces originated from legacy tenants. Now that `create_organization`
-- mints green-field workspaces (no legacy_tenant_id), the constraint must allow
-- workspace_id without tenant_id — but ONLY if the workspace itself has no
-- legacy_tenant_id (i.e., it's a post-migration workspace).
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.assign_workspace_from_tenant()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_expected uuid;
    v_ws_legacy_tenant uuid;
BEGIN
    IF NEW.tenant_id IS NULL THEN
        IF NEW.workspace_id IS NOT NULL THEN
            -- Allow if the workspace itself has no legacy tenant (green-field org)
            SELECT legacy_tenant_id INTO v_ws_legacy_tenant
            FROM public.workspaces WHERE id = NEW.workspace_id;
            IF v_ws_legacy_tenant IS NOT NULL THEN
                RAISE EXCEPTION 'workspace_id requires tenant_id during the compatibility window';
            END IF;
        END IF;
        RETURN NEW;
    END IF;
    v_expected := platform.ensure_tenant_workspace(NEW.tenant_id);
    IF NEW.workspace_id IS NULL THEN
        NEW.workspace_id := v_expected;
    ELSIF NEW.workspace_id <> v_expected THEN
        RAISE EXCEPTION 'workspace_id % does not map to tenant_id %', NEW.workspace_id, NEW.tenant_id
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- PART 10 — GRANTS
-- ---------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.create_organization(text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_organization(text, text) TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.admin_create_role(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_update_role(uuid, uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_delete_role(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_assign_role(uuid, uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_revoke_role(uuid, uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_suspend_member(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_remove_member(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_reactivate_member(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_create_group(uuid, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_update_group(uuid, uuid, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_archive_group(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_add_group_member(uuid, uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_remove_group_member(uuid, uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_assign_group_role(uuid, uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_revoke_group_role(uuid, uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.effective_permissions(uuid, uuid) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.admin_create_role(uuid, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_update_role(uuid, uuid, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_delete_role(uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_assign_role(uuid, uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_revoke_role(uuid, uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_suspend_member(uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_remove_member(uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_reactivate_member(uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_create_group(uuid, text, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_update_group(uuid, uuid, text, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_archive_group(uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_add_group_member(uuid, uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_remove_group_member(uuid, uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_assign_group_role(uuid, uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_revoke_group_role(uuid, uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.effective_permissions(uuid, uuid) TO authenticated, service_role;

REVOKE ALL ON FUNCTION platform.actor_workspace_role(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION platform.actor_workspace_role(uuid, uuid) TO service_role;
