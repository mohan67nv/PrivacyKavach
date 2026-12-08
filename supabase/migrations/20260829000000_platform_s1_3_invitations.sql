-- =============================================================================
-- Sprint S1.3 — Invitations + private-vault linking
--
-- Frozen plan §11.2, exit criteria (verbatim):
--   "Email/SMS/WhatsApp/QR/link/CSV invitations track lifecycle; existing/new
--    identities link without cross-workspace disclosure; client receives or links
--    a private personal workspace/vault; resend/cancel/expiry pass"
-- Deliverables: B2 invitation flows; B5 channel adapter contract;
--               private-vault provisioning.
--
-- FROZEN OWNERSHIP (PFA §B2): Organization Lifecycle owns Invitations.
-- INVARIANT INV-3: membership existence is NEVER revealed across workspaces.
-- The invitation links by VERIFIED CONTACT HASH (S1.1), so the resolver can
-- answer "is there already an identity for this exact contact?" without ever
-- answering "which other workspaces is this person in?"
--
-- ADR-0025 (invitations, isolation-preserving identity linking)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- EVENTS
-- ---------------------------------------------------------------------------
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('invitation.sent',         1, 'domain', 'An invitation was sent (or resent) via a channel'),
    ('invitation.viewed',       1, 'audit',  'An invitation link was opened (token validated)'),
    ('invitation.accepted',     1, 'domain', 'An invitation was accepted and a membership created'),
    ('invitation.cancelled',    1, 'audit',  'An invitation was cancelled by an admin'),
    ('invitation.expired',      1, 'audit',  'An invitation expired without being accepted'),
    ('invitation.revoked',      1, 'audit',  'An invitation was revoked after acceptance (membership removed)'),
    ('vault.personal_created',  1, 'domain', 'A personal vault workspace was provisioned for an invitee')
ON CONFLICT (type) DO NOTHING;

-- ---------------------------------------------------------------------------
-- PART 1 — CHANNEL ADAPTERS (B5 contract)
--
-- A channel adapter is the thing that DELIVERS the invitation. It is NOT the
-- invitation itself. The adapter contract is a registry of supported channels
-- with their delivery constraints. Actual delivery is async via the job runtime
-- (S0.7) — this sprint defines the contract, not the push infrastructure.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.invitation_channels (
    id          text PRIMARY KEY CHECK (id ~ '^[a-z_]+$'),
    name        text NOT NULL,
    requires_contact boolean NOT NULL DEFAULT true,
    contact_kind text, -- 'phone' or 'email' if requires_contact
    max_resends smallint NOT NULL DEFAULT 3,
    status      text NOT NULL DEFAULT 'active' CHECK (status IN ('active','disabled'))
);

INSERT INTO platform.invitation_channels(id, name, requires_contact, contact_kind, max_resends) VALUES
    ('email',    'Email',          true,  'email', 3),
    ('sms',      'SMS',            true,  'phone', 2),
    ('whatsapp', 'WhatsApp',       true,  'phone', 2),
    ('qr',       'QR Code',        false, NULL,    0),
    ('link',     'Shareable Link', false, NULL,    0),
    ('csv',      'CSV Bulk Import', true, 'email', 1)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- PART 2 — THE INVITATIONS TABLE
--
-- State machine: sent → viewed → accepted | cancelled | expired | revoked
-- The token is a one-time-use secret, hashed at rest (same pattern as OTP).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.invitations (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    channel         text NOT NULL REFERENCES platform.invitation_channels(id),

    -- WHO is being invited? Stored as a contact hash (S1.1 pattern).
    -- For link/QR invitations, contact_hash is NULL (anyone with the token can accept).
    contact_hash    text,

    -- The role the invitee will receive on acceptance.
    role_id         uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,

    -- Token: single-use, expiring, hashed at rest.
    token_hash      text NOT NULL UNIQUE,
    expires_at      timestamptz NOT NULL,

    -- Lifecycle
    status          text NOT NULL DEFAULT 'sent'
                      CHECK (status IN ('sent','viewed','accepted','cancelled','expired','revoked')),
    resend_count    smallint NOT NULL DEFAULT 0,

    -- Tracking
    invited_by      uuid NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
    accepted_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    accepted_at     timestamptz,
    cancelled_at    timestamptz,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX invitations_workspace_status ON platform.invitations(workspace_id, status);
CREATE INDEX invitations_contact_hash ON platform.invitations(contact_hash) WHERE contact_hash IS NOT NULL;
CREATE INDEX invitations_expires ON platform.invitations(expires_at) WHERE status = 'sent';

-- ---------------------------------------------------------------------------
-- PART 3 — CREATE INVITATION
--
-- Only owners/admins can invite. The invitation is scoped to a workspace and a
-- role. If a contact is provided, it's normalized and hashed (same as S1.1).
-- The token is returned to the caller (unhashed) for delivery; only the hash
-- is stored.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_invitation(
    p_workspace_id uuid,
    p_channel text,
    p_contact_value text DEFAULT NULL,
    p_contact_kind text DEFAULT NULL,
    p_role_id uuid DEFAULT NULL,
    p_expires_in interval DEFAULT '7 days'::interval
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
    v_token text;
    v_token_hash text;
    v_contact_hash text;
    v_inv_id uuid;
    v_default_role uuid;
    v_channel_rec platform.invitation_channels%ROWTYPE;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;

    -- Validate channel
    SELECT * INTO v_channel_rec FROM platform.invitation_channels WHERE id = p_channel AND status = 'active';
    IF NOT FOUND THEN
        RAISE EXCEPTION 'unknown or disabled channel: %', p_channel USING ERRCODE = 'check_violation';
    END IF;

    -- Contact is required for email/sms/whatsapp channels
    IF v_channel_rec.requires_contact AND (p_contact_value IS NULL OR p_contact_kind IS NULL) THEN
        RAISE EXCEPTION 'contact value and kind are required for channel %', p_channel
            USING ERRCODE = 'check_violation';
    END IF;

    -- Hash contact if provided
    IF p_contact_value IS NOT NULL AND p_contact_kind IS NOT NULL THEN
        v_contact_hash := platform.hash_contact(p_contact_kind, p_contact_value);
    END IF;

    -- Default role: 'member' if not specified
    IF p_role_id IS NULL THEN
        SELECT id INTO v_default_role FROM public.roles
        WHERE workspace_id = p_workspace_id AND name = 'member' AND kind = 'system';
        p_role_id := v_default_role;
    ELSE
        IF NOT EXISTS (SELECT 1 FROM public.roles WHERE id = p_role_id AND workspace_id = p_workspace_id) THEN
            RAISE EXCEPTION 'role does not belong to this workspace' USING ERRCODE = 'check_violation';
        END IF;
    END IF;

    -- Self-promote block: admin cannot invite someone as owner
    IF v_actor_role <> 'owner' THEN
        DECLARE v_role_name text;
        BEGIN
            SELECT name INTO v_role_name FROM public.roles WHERE id = p_role_id;
            IF v_role_name = 'owner' THEN
                RAISE EXCEPTION 'only an owner can invite as owner' USING ERRCODE = 'insufficient_privilege';
            END IF;
        END;
    END IF;

    -- Generate token (32 bytes, base64url)
    v_token := encode(extensions.gen_random_bytes(32), 'base64');
    v_token_hash := encode(extensions.digest(v_token::bytea, 'sha256'), 'hex');

    INSERT INTO platform.invitations(
        workspace_id, channel, contact_hash, role_id,
        token_hash, expires_at, invited_by
    ) VALUES (
        p_workspace_id, p_channel, v_contact_hash, p_role_id,
        v_token_hash, now() + p_expires_in, v_actor
    ) RETURNING id INTO v_inv_id;

    PERFORM platform.emit_event(
        'invitation.sent',
        jsonb_build_object(
            'invitation_id', v_inv_id,
            'workspace_id', p_workspace_id,
            'channel', p_channel,
            'role_id', p_role_id
        ),
        p_workspace_id, NULL, v_actor, 'user', 'domain',
        v_inv_id::text, NULL,
        'invitation.sent:' || v_inv_id::text, NULL, NULL, NULL, now()
    );

    RETURN jsonb_build_object(
        'invitation_id', v_inv_id,
        'token', v_token,
        'expires_at', (now() + p_expires_in)::text
    );
END;
$$;

-- ---------------------------------------------------------------------------
-- PART 4 — ACCEPT INVITATION (THE CORE CEREMONY)
--
-- This is where ISOLATION-PRESERVING IDENTITY LINKING happens.
-- The acceptor provides the token. The system:
--   1. Validates token (single-use, not expired)
--   2. If the invitation has a contact_hash, the acceptor's identity must OWN
--      that contact (linking is by verified contact). If not, accept is refused.
--      This NEVER reveals whether the contact belongs to another identity.
--   3. Creates membership + assigns the invited role.
--   4. Provisions a personal vault (private workspace) if the identity doesn't
--      already have one.
--   5. Emits events. The event payload NEVER includes cross-workspace information.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.accept_invitation(
    p_token text
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_token_hash text;
    v_inv platform.invitations%ROWTYPE;
    v_identity_id uuid;
    v_membership_id uuid;
    v_personal_ws uuid;
    v_org_id uuid;
BEGIN
    IF v_actor IS NULL THEN
        RAISE EXCEPTION 'authentication required' USING ERRCODE = 'insufficient_privilege';
    END IF;

    -- Hash the presented token to look it up
    v_token_hash := encode(extensions.digest(p_token::bytea, 'sha256'), 'hex');

    -- Look up the invitation (FOR UPDATE to prevent races)
    SELECT * INTO v_inv FROM platform.invitations
    WHERE token_hash = v_token_hash
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'invalid invitation token' USING ERRCODE = 'no_data_found';
    END IF;

    -- Status check: only 'sent' or 'viewed' can be accepted
    IF v_inv.status NOT IN ('sent', 'viewed') THEN
        RAISE EXCEPTION 'invitation is no longer valid (status: %)', v_inv.status
            USING ERRCODE = 'check_violation';
    END IF;

    -- Expiry check (status update is handled by the batch expire_stale_invitations job;
    -- we only refuse here — the RAISE would roll back any inline UPDATE anyway)
    IF v_inv.expires_at < now() THEN
        RAISE EXCEPTION 'invitation has expired' USING ERRCODE = 'check_violation';
    END IF;

    -- If the invitation targets a specific contact, verify the acceptor owns it.
    -- ISOLATION-PRESERVING: we check identity_contacts for the acceptor's identity.
    -- We NEVER reveal whether another identity owns this contact.
    IF v_inv.contact_hash IS NOT NULL THEN
        SELECT id INTO v_identity_id FROM platform.identities
        WHERE auth_user_id = v_actor;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'you must register an identity before accepting invitations'
                USING ERRCODE = 'check_violation';
        END IF;

        IF NOT EXISTS (
            SELECT 1 FROM platform.identity_contacts
            WHERE identity_id = v_identity_id
              AND contact_hash = v_inv.contact_hash
              AND verified_at IS NOT NULL
        ) THEN
            -- Deliberately vague: do not reveal whether the contact belongs to someone else
            RAISE EXCEPTION 'this invitation was sent to a different contact'
                USING ERRCODE = 'check_violation';
        END IF;
    END IF;

    -- Prevent double-join
    IF EXISTS (
        SELECT 1 FROM public.memberships
        WHERE workspace_id = v_inv.workspace_id AND user_id = v_actor AND status = 'active'
    ) THEN
        -- Already a member — mark accepted but don't duplicate
        UPDATE platform.invitations SET status = 'accepted', accepted_by = v_actor,
            accepted_at = now(), updated_at = now() WHERE id = v_inv.id;
        RETURN jsonb_build_object('already_member', true, 'workspace_id', v_inv.workspace_id);
    END IF;

    -- Create membership
    INSERT INTO public.memberships(workspace_id, user_id, status, joined_at)
    VALUES (v_inv.workspace_id, v_actor, 'active', now())
    RETURNING id INTO v_membership_id;

    -- Assign the invited role
    INSERT INTO public.membership_role_assignments(workspace_id, membership_id, role_id, assigned_by)
    VALUES (v_inv.workspace_id, v_membership_id, v_inv.role_id, v_inv.invited_by);

    -- Mark invitation accepted
    UPDATE platform.invitations SET status = 'accepted', accepted_by = v_actor,
        accepted_at = now(), updated_at = now() WHERE id = v_inv.id;

    -- Provision personal vault workspace if the user doesn't have one
    SELECT w.id INTO v_personal_ws
    FROM public.workspaces w
    JOIN public.memberships m ON m.workspace_id = w.id
    JOIN public.membership_role_assignments mra ON mra.membership_id = m.id
    JOIN public.roles r ON r.id = mra.role_id
    WHERE m.user_id = v_actor AND m.status = 'active'
      AND r.name = 'owner' AND r.kind = 'system'
      AND w.name = 'Personal Vault' AND w.is_default = false
    LIMIT 1;

    IF v_personal_ws IS NULL THEN
        -- Find or create the org for personal vaults
        SELECT organization_id INTO v_org_id FROM public.workspaces WHERE id = v_inv.workspace_id;

        v_personal_ws := gen_random_uuid();
        INSERT INTO public.workspaces(id, organization_id, name, slug, is_default, status)
        VALUES (v_personal_ws, v_org_id, 'Personal Vault',
                'vault-' || replace(v_actor::text, '-', ''), false, 'active');

        -- Seed owner role in the personal vault
        DECLARE v_vault_owner_role uuid := gen_random_uuid();
        BEGIN
            INSERT INTO public.roles(id, workspace_id, name, kind) VALUES
                (v_vault_owner_role, v_personal_ws, 'owner', 'system');
            INSERT INTO public.memberships(workspace_id, user_id, status)
            VALUES (v_personal_ws, v_actor, 'active')
            RETURNING id INTO v_membership_id;
            INSERT INTO public.membership_role_assignments(workspace_id, membership_id, role_id, assigned_by)
            VALUES (v_personal_ws, v_membership_id, v_vault_owner_role, v_actor);
        END;

        PERFORM platform.emit_event(
            'vault.personal_created',
            jsonb_build_object('workspace_id', v_personal_ws, 'user_id', v_actor),
            v_personal_ws, v_org_id, v_actor, 'system', 'domain',
            v_personal_ws::text, NULL,
            'vault.personal:' || v_actor::text, NULL, NULL, NULL, now()
        );
    END IF;

    PERFORM platform.emit_event(
        'invitation.accepted',
        jsonb_build_object(
            'invitation_id', v_inv.id,
            'workspace_id', v_inv.workspace_id,
            'user_id', v_actor,
            'role_id', v_inv.role_id
        ),
        v_inv.workspace_id, NULL, v_actor, 'user', 'domain',
        v_inv.id::text, NULL,
        'invitation.accepted:' || v_inv.id::text, NULL, NULL, NULL, now()
    );

    PERFORM platform.emit_event(
        'membership.changed',
        jsonb_build_object(
            'workspace_id', v_inv.workspace_id,
            'user_id', v_actor,
            'action', 'joined',
            'roles', ARRAY[(SELECT name FROM public.roles WHERE id = v_inv.role_id)]
        ),
        v_inv.workspace_id, NULL, v_actor, 'user', 'domain',
        v_membership_id::text, NULL,
        'membership.joined:' || v_inv.workspace_id::text || ':' || v_actor::text,
        NULL, NULL, NULL, now()
    );

    RETURN jsonb_build_object(
        'workspace_id', v_inv.workspace_id,
        'personal_vault_id', v_personal_ws,
        'membership_id', v_membership_id
    );
END;
$$;

-- ---------------------------------------------------------------------------
-- PART 5 — RESEND (increments counter, refuses if max_resends exceeded)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.resend_invitation(
    p_workspace_id uuid,
    p_invitation_id uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_actor_role text;
    v_inv platform.invitations%ROWTYPE;
    v_max_resends smallint;
BEGIN
    v_actor_role := platform.actor_workspace_role(p_workspace_id, v_actor);
    IF v_actor_role NOT IN ('owner', 'admin') THEN
        RAISE EXCEPTION 'requires owner or admin role' USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT * INTO v_inv FROM platform.invitations
    WHERE id = p_invitation_id AND workspace_id = p_workspace_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'invitation not found' USING ERRCODE = 'no_data_found'; END IF;

    IF v_inv.status <> 'sent' THEN
        RAISE EXCEPTION 'can only resend invitations in sent status' USING ERRCODE = 'check_violation';
    END IF;

    SELECT max_resends INTO v_max_resends FROM platform.invitation_channels WHERE id = v_inv.channel;
    IF v_inv.resend_count >= v_max_resends THEN
        RAISE EXCEPTION 'maximum resend count exceeded for channel %', v_inv.channel
            USING ERRCODE = 'check_violation';
    END IF;

    UPDATE platform.invitations SET resend_count = resend_count + 1, updated_at = now()
    WHERE id = p_invitation_id;

    PERFORM platform.emit_event(
        'invitation.sent',
        jsonb_build_object(
            'invitation_id', p_invitation_id,
            'workspace_id', p_workspace_id,
            'resend', true,
            'resend_count', v_inv.resend_count + 1
        ),
        p_workspace_id, NULL, v_actor, 'user', 'domain',
        p_invitation_id::text, NULL,
        'invitation.resent:' || p_invitation_id::text || ':' || (v_inv.resend_count + 1)::text,
        NULL, NULL, NULL, now()
    );
END;
$$;

-- ---------------------------------------------------------------------------
-- PART 6 — CANCEL
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.cancel_invitation(
    p_workspace_id uuid,
    p_invitation_id uuid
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

    UPDATE platform.invitations SET status = 'cancelled', cancelled_at = now(), updated_at = now()
    WHERE id = p_invitation_id AND workspace_id = p_workspace_id AND status IN ('sent', 'viewed');

    IF NOT FOUND THEN
        RAISE EXCEPTION 'invitation not found or not in a cancellable state'
            USING ERRCODE = 'no_data_found';
    END IF;

    PERFORM platform.emit_event(
        'invitation.cancelled',
        jsonb_build_object('invitation_id', p_invitation_id, 'workspace_id', p_workspace_id),
        p_workspace_id, NULL, v_actor, 'user', 'audit',
        p_invitation_id::text, NULL,
        'invitation.cancelled:' || p_invitation_id::text, NULL, NULL, NULL, now()
    );
END;
$$;

-- ---------------------------------------------------------------------------
-- PART 7 — VIEW (marks the invitation as viewed when the link is opened)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.view_invitation(
    p_token text
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_token_hash text;
    v_inv platform.invitations%ROWTYPE;
BEGIN
    v_token_hash := encode(extensions.digest(p_token::bytea, 'sha256'), 'hex');

    SELECT * INTO v_inv FROM platform.invitations WHERE token_hash = v_token_hash;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'invalid invitation token' USING ERRCODE = 'no_data_found';
    END IF;

    IF v_inv.status = 'sent' THEN
        UPDATE platform.invitations SET status = 'viewed', updated_at = now()
        WHERE id = v_inv.id;

        PERFORM platform.emit_event(
            'invitation.viewed',
            jsonb_build_object('invitation_id', v_inv.id, 'workspace_id', v_inv.workspace_id),
            v_inv.workspace_id, NULL, NULL, 'system', 'audit',
            v_inv.id::text, NULL,
            'invitation.viewed:' || v_inv.id::text, NULL, NULL, NULL, now()
        );
    END IF;

    -- Return workspace name for the invite landing page. NEVER return cross-workspace data.
    RETURN jsonb_build_object(
        'workspace_name', (SELECT name FROM public.workspaces WHERE id = v_inv.workspace_id),
        'channel', v_inv.channel,
        'expires_at', v_inv.expires_at::text,
        'status', CASE WHEN v_inv.expires_at < now() THEN 'expired' ELSE v_inv.status END
    );
END;
$$;

-- ---------------------------------------------------------------------------
-- PART 8 — EXPIRE STALE INVITATIONS (called by a scheduled job)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.expire_stale_invitations()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_count integer;
BEGIN
    WITH expired AS (
        UPDATE platform.invitations SET status = 'expired', updated_at = now()
        WHERE status IN ('sent', 'viewed') AND expires_at < now()
        RETURNING id, workspace_id
    )
    SELECT count(*) INTO v_count FROM expired;

    RETURN v_count;
END;
$$;

-- ---------------------------------------------------------------------------
-- PART 9 — GRANTS
-- ---------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.create_invitation(uuid, text, text, text, uuid, interval) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.accept_invitation(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.resend_invitation(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.cancel_invitation(uuid, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.view_invitation(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION platform.expire_stale_invitations() FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.create_invitation(uuid, text, text, text, uuid, interval) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.accept_invitation(text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.resend_invitation(uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.cancel_invitation(uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.view_invitation(text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION platform.expire_stale_invitations() TO service_role;
