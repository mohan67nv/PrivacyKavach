-- =============================================================================
-- FR-2 addendum to S1.3 — the invitation-list read gap
--
-- S1.3 shipped a full invitation lifecycle (create/view/accept/resend/cancel/
-- expire) but, like S1.2's member roster before this fix, no way to LIST a
-- workspace's invitations. `platform.invitations` has no RLS policy and no
-- GRANT to `authenticated` at all — every operation is a targeted mutation
-- (create/resend/cancel by id, accept/view by token) with no roster read.
-- Without this, an admin console cannot show "pending invitations" to
-- resend or cancel, on mobile or dashboard.
--
-- Resolution: a single read RPC, owner/admin only — same shape and same
-- authorization rule as `list_workspace_members` (20260865000000). The
-- token hash is never returned (it is the credential); only what an admin
-- console needs to manage a pending invite is exposed.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.list_workspace_invitations(p_workspace_id uuid)
RETURNS TABLE (
    invitation_id uuid,
    channel text,
    status text,
    role_name text,
    resend_count int,
    max_resends int,
    expires_at timestamptz,
    created_at timestamptz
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
    IF v_actor_role IS NULL OR v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'list_workspace_invitations: requires owner or admin role in this workspace'
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    RETURN QUERY
    SELECT
        i.id,
        i.channel,
        i.status,
        r.name,
        i.resend_count::int,
        ic.max_resends::int,
        i.expires_at,
        i.created_at
    FROM platform.invitations i
    JOIN public.roles r ON r.id = i.role_id
    JOIN platform.invitation_channels ic ON ic.id = i.channel
    WHERE i.workspace_id = p_workspace_id
    ORDER BY i.created_at DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.list_workspace_invitations(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_workspace_invitations(uuid) TO authenticated, service_role;
