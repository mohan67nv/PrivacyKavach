-- =============================================================================
-- FR-2 addendum to S1.2 — the member-roster read gap
--
-- S1.2 shipped a full admin_* CRUD mutation surface (assign/revoke role,
-- suspend/remove/reactivate member, create/update/archive group, ...) but no
-- way to LIST a workspace's members. `public.memberships` and
-- `public.membership_role_assignments` carry a SELF-ONLY read policy
-- (`memberships_self_read`, `membership_role_assignments_self_read` — S0.4),
-- unlike every other workspace-scoped table, which allows any active member
-- to read via `user_has_workspace_membership()`. Every admin_* RPC is a
-- mutation; none of them, and no view, ever returned a roster. Without this,
-- no admin console — mobile or dashboard — can display a member list at all.
--
-- Resolution: a single read RPC, not a relaxed table policy. This mirrors
-- `effective_permissions` (S1.2 Part 8), which already draws the same line —
-- "any member can inspect their own [...]; admins can inspect anyone's" — by
-- requiring owner/admin to inspect anyone but yourself. A member roster is
-- exactly "anyone else's membership data", so it follows the same rule: an
-- owner/admin of the workspace may list it; a plain member may not. This is
-- deliberately conservative (an all-members-can-see-the-roster policy would
-- also be defensible — many SaaS products do this) but it is the minimum
-- needed to make the admin_* mutation surface usable, and it is easy to
-- relax later without a breaking change if product wants broader visibility.
--
-- Not a frozen-plan violation: S1.2's exit criterion is "members [...] are
-- CRUD-capable" — the R was simply never implemented. ADR-0024 already scopes
-- this package's ownership of members/groups/roles; this is that ownership's
-- missing read side.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.list_workspace_members(p_workspace_id uuid)
RETURNS TABLE (
    membership_id uuid,
    user_id uuid,
    status text,
    joined_at timestamptz,
    display_name text,
    role_names text[]
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
SET row_security = off
AS $$
DECLARE
    v_actor_role text;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, auth.uid());
    -- A non-member gets NULL back, and `NULL NOT IN (...)` is NULL, not TRUE —
    -- the IS NULL check is required or a non-member sails straight through.
    IF v_actor_role IS NULL OR v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'list_workspace_members: requires owner or admin role in this workspace'
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    RETURN QUERY
    SELECT
        m.id,
        m.user_id,
        m.status,
        m.joined_at,
        -- The identity's own display name (post-registration) wins; the
        -- legacy profile name covers an invited-but-not-yet-registered
        -- member; the client falls back further if both are null.
        COALESCE(i.display_name, p.full_name),
        COALESCE(
            (SELECT array_agg(r.name ORDER BY r.name)
               FROM public.membership_role_assignments mra
               JOIN public.roles r ON r.id = mra.role_id
              WHERE mra.membership_id = m.id),
            '{}'
        )
    FROM public.memberships m
    LEFT JOIN platform.identities i ON i.auth_user_id = m.user_id
    LEFT JOIN public.profiles p ON p.id = m.user_id
    WHERE m.workspace_id = p_workspace_id
      AND m.status <> 'removed'
    ORDER BY m.joined_at;
END;
$$;

REVOKE ALL ON FUNCTION public.list_workspace_members(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_workspace_members(uuid) TO authenticated, service_role;
