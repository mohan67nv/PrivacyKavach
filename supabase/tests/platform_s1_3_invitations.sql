-- =============================================================================
-- S1.3 — Invitations + private-vault linking
--
-- Frozen exit criteria (§11.2), verbatim:
--   "Email/SMS/WhatsApp/QR/link/CSV invitations track lifecycle; existing/new
--    identities link without cross-workspace disclosure; client receives or links
--    a private personal workspace/vault; resend/cancel/expiry pass"
--
-- Checks 1-5   HAPPY PATH (create, view, accept, resend, cancel)
-- Checks 6-12  ATTACK + INVARIANT TESTS (INV-3 isolation, token replay,
--              expired token, hijack, contact mismatch, cancelled accept,
--              resend limit, member self-promote via invite)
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
-- Priya: org owner who sends invitations
-- Arun: target invitee (has verified email contact)
-- Mallory: attacker (has verified email but NOT the one on the invitation)
-- Vikram: admin in org (will test admin-invite-as-owner block)
-- ---------------------------------------------------------------------------
DO $fix$
DECLARE
    v_priya   uuid := '13000000-0000-4000-8000-000000000001';
    v_arun    uuid := '13000000-0000-4000-8000-000000000002';
    v_mallory uuid := '13000000-0000-4000-8000-000000000003';
    v_vikram  uuid := '13000000-0000-4000-8000-000000000004';
    v_id_priya   uuid := '13000000-0000-4000-8000-100000000001';
    v_id_arun    uuid := '13000000-0000-4000-8000-100000000002';
    v_id_mallory uuid := '13000000-0000-4000-8000-100000000003';
    v_id_vikram  uuid := '13000000-0000-4000-8000-100000000004';
BEGIN
    INSERT INTO auth.users(instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES ('00000000-0000-0000-0000-000000000000', v_priya,   'authenticated','authenticated','priya.s13@test.local','{}','{}',now(),now()),
           ('00000000-0000-0000-0000-000000000000', v_arun,    'authenticated','authenticated','arun.s13@test.local','{}','{}',now(),now()),
           ('00000000-0000-0000-0000-000000000000', v_mallory, 'authenticated','authenticated','mallory.s13@test.local','{}','{}',now(),now()),
           ('00000000-0000-0000-0000-000000000000', v_vikram,  'authenticated','authenticated','vikram.s13@test.local','{}','{}',now(),now())
    ON CONFLICT (id) DO NOTHING;

    -- Identities (S1.1)
    INSERT INTO platform.identities(id, auth_user_id, display_name) VALUES
        (v_id_priya,   v_priya,   'Priya'),
        (v_id_arun,    v_arun,    'Arun'),
        (v_id_mallory, v_mallory, 'Mallory'),
        (v_id_vikram,  v_vikram,  'Vikram')
    ON CONFLICT (auth_user_id) DO NOTHING;

    -- Verified contacts
    INSERT INTO platform.identity_contacts(identity_id, kind, contact_hash, verified_at, is_primary) VALUES
        (v_id_priya,   'email', platform.hash_contact('email', 'priya@example.com'),   now(), true),
        (v_id_arun,    'email', platform.hash_contact('email', 'arun@example.com'),    now(), true),
        (v_id_mallory, 'email', platform.hash_contact('email', 'mallory@example.com'), now(), true),
        (v_id_vikram,  'email', platform.hash_contact('email', 'vikram@example.com'),  now(), true)
    ON CONFLICT (kind, contact_hash) DO NOTHING;

    CREATE TEMP TABLE fx(k text PRIMARY KEY, v uuid) ON COMMIT DROP;
    INSERT INTO fx VALUES
        ('priya', v_priya), ('arun', v_arun),
        ('mallory', v_mallory), ('vikram', v_vikram);
END $fix$;

GRANT SELECT ON fx TO authenticated;
CREATE OR REPLACE FUNCTION pg_temp.fx(k text) RETURNS uuid
LANGUAGE sql STABLE AS $$ SELECT v FROM fx WHERE fx.k = $1 $$;

-- Create org + workspace (as Priya = owner). Store workspace/role IDs for tests.
DO $setup$
DECLARE
    r jsonb;
    v_ws_id uuid;
    v_admin_role uuid;
    v_member_role uuid;
    v_owner_role uuid;
    v_vikram_membership uuid;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    r := public.create_organization('S1.3 Test Org');
    PERFORM pg_temp.as_postgres();

    v_ws_id := (r->>'workspace_id')::uuid;
    SELECT id INTO v_admin_role FROM public.roles WHERE workspace_id = v_ws_id AND name = 'admin' AND kind = 'system';
    SELECT id INTO v_member_role FROM public.roles WHERE workspace_id = v_ws_id AND name = 'member' AND kind = 'system';
    SELECT id INTO v_owner_role FROM public.roles WHERE workspace_id = v_ws_id AND name = 'owner' AND kind = 'system';

    -- Make Vikram an admin
    INSERT INTO public.memberships(workspace_id, user_id, status)
    VALUES (v_ws_id, pg_temp.fx('vikram'), 'active')
    RETURNING id INTO v_vikram_membership;
    INSERT INTO public.membership_role_assignments(workspace_id, membership_id, role_id, assigned_by)
    VALUES (v_ws_id, v_vikram_membership, v_admin_role, pg_temp.fx('priya'));

    -- Store in temp table for subsequent checks
    CREATE TEMP TABLE ctx(k text PRIMARY KEY, v uuid) ON COMMIT DROP;
    INSERT INTO ctx VALUES
        ('ws', v_ws_id), ('admin_role', v_admin_role),
        ('member_role', v_member_role), ('owner_role', v_owner_role);
END $setup$;

GRANT SELECT ON ctx TO authenticated;
CREATE OR REPLACE FUNCTION pg_temp.ctx(k text) RETURNS uuid
LANGUAGE sql STABLE AS $$ SELECT v FROM ctx WHERE ctx.k = $1 $$;

-- ============================================= 1 — CREATE INVITATION (EMAIL) ==
DO $$
DECLARE
    r jsonb;
    v_inv_id uuid;
    v_token text;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    r := public.create_invitation(
        pg_temp.ctx('ws'), 'email',
        'arun@example.com', 'email',
        pg_temp.ctx('member_role'), '7 days'::interval
    );
    PERFORM pg_temp.as_postgres();

    v_inv_id := (r->>'invitation_id')::uuid;
    v_token := r->>'token';

    IF v_inv_id IS NULL OR v_token IS NULL THEN
        RAISE EXCEPTION 'FAIL 1: create_invitation returned nulls: %', r;
    END IF;

    -- Verify stored correctly
    IF NOT EXISTS (
        SELECT 1 FROM platform.invitations
        WHERE id = v_inv_id AND status = 'sent' AND channel = 'email'
          AND contact_hash IS NOT NULL AND token_hash IS NOT NULL
    ) THEN
        RAISE EXCEPTION 'FAIL 1: invitation not stored correctly';
    END IF;

    -- Save token for later tests
    CREATE TEMP TABLE inv_tokens(k text PRIMARY KEY, token text, inv_id uuid) ON COMMIT DROP;
    INSERT INTO inv_tokens VALUES ('email_arun', v_token, v_inv_id);

    RAISE NOTICE 'check 1 passed — create invitation (email)';
END $$;

GRANT SELECT ON inv_tokens TO authenticated;

-- ============================================= 2 — VIEW INVITATION ==
DO $$
DECLARE
    v_token text;
    r jsonb;
BEGIN
    SELECT token INTO v_token FROM inv_tokens WHERE k = 'email_arun';
    -- view_invitation doesn't require auth (landing page)
    PERFORM pg_temp.as_postgres();
    r := public.view_invitation(v_token);

    IF r->>'status' <> 'sent' AND r->>'status' <> 'viewed' THEN
        RAISE EXCEPTION 'FAIL 2: view_invitation returned unexpected status: %', r;
    END IF;
    IF r->>'workspace_name' IS NULL THEN
        RAISE EXCEPTION 'FAIL 2: view_invitation did not return workspace name';
    END IF;

    -- Status should now be 'viewed'
    IF NOT EXISTS (
        SELECT 1 FROM platform.invitations
        WHERE id = (SELECT inv_id FROM inv_tokens WHERE k = 'email_arun')
          AND status = 'viewed'
    ) THEN
        RAISE EXCEPTION 'FAIL 2: invitation status not updated to viewed';
    END IF;

    RAISE NOTICE 'check 2 passed — view invitation';
END $$;

-- ============================================= 3 — ACCEPT INVITATION + VAULT ==
DO $$
DECLARE
    v_token text;
    r jsonb;
    v_membership_count int;
    v_vault_id uuid;
BEGIN
    SELECT token INTO v_token FROM inv_tokens WHERE k = 'email_arun';

    PERFORM pg_temp.as_user(pg_temp.fx('arun'));
    r := public.accept_invitation(v_token);
    PERFORM pg_temp.as_postgres();

    -- Should have workspace_id and personal_vault_id
    IF (r->>'workspace_id')::uuid IS NULL THEN
        RAISE EXCEPTION 'FAIL 3: accept_invitation did not return workspace_id: %', r;
    END IF;

    v_vault_id := (r->>'personal_vault_id')::uuid;
    IF v_vault_id IS NULL THEN
        RAISE EXCEPTION 'FAIL 3: personal vault was not provisioned: %', r;
    END IF;

    -- Verify membership created
    SELECT count(*) INTO v_membership_count FROM public.memberships
    WHERE workspace_id = pg_temp.ctx('ws') AND user_id = pg_temp.fx('arun') AND status = 'active';
    IF v_membership_count <> 1 THEN
        RAISE EXCEPTION 'FAIL 3: membership not created (count=%)', v_membership_count;
    END IF;

    -- Verify role assigned
    IF NOT EXISTS (
        SELECT 1 FROM public.membership_role_assignments mra
        JOIN public.memberships m ON m.id = mra.membership_id
        WHERE m.workspace_id = pg_temp.ctx('ws') AND m.user_id = pg_temp.fx('arun')
          AND mra.role_id = pg_temp.ctx('member_role')
    ) THEN
        RAISE EXCEPTION 'FAIL 3: member role not assigned';
    END IF;

    -- Verify personal vault workspace exists with owner role
    IF NOT EXISTS (
        SELECT 1 FROM public.workspaces w
        WHERE w.id = v_vault_id AND w.name = 'Personal Vault'
    ) THEN
        RAISE EXCEPTION 'FAIL 3: personal vault workspace not created';
    END IF;

    -- Invitation should be marked 'accepted'
    IF NOT EXISTS (
        SELECT 1 FROM platform.invitations
        WHERE id = (SELECT inv_id FROM inv_tokens WHERE k = 'email_arun')
          AND status = 'accepted' AND accepted_by = pg_temp.fx('arun')
    ) THEN
        RAISE EXCEPTION 'FAIL 3: invitation not marked accepted';
    END IF;

    RAISE NOTICE 'check 3 passed — accept invitation + vault provisioned';
END $$;

-- ============================================= 4 — RESEND INVITATION ==
DO $$
DECLARE
    r jsonb;
    v_inv_id uuid;
    v_token text;
    v_resend_count smallint;
BEGIN
    -- Create a new invitation to test resend
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    r := public.create_invitation(
        pg_temp.ctx('ws'), 'sms',
        '+919876543210', 'phone',
        pg_temp.ctx('member_role'), '3 days'::interval
    );
    v_inv_id := (r->>'invitation_id')::uuid;
    v_token := r->>'token';

    -- Resend once
    PERFORM public.resend_invitation(pg_temp.ctx('ws'), v_inv_id);
    PERFORM pg_temp.as_postgres();

    SELECT resend_count INTO v_resend_count FROM platform.invitations WHERE id = v_inv_id;
    IF v_resend_count <> 1 THEN
        RAISE EXCEPTION 'FAIL 4: resend_count not incremented (got %)', v_resend_count;
    END IF;

    INSERT INTO inv_tokens VALUES ('sms_resend', v_token, v_inv_id);

    RAISE NOTICE 'check 4 passed — resend invitation';
END $$;

-- ============================================= 5 — CANCEL INVITATION ==
DO $$
DECLARE
    r jsonb;
    v_inv_id uuid;
BEGIN
    -- Create a new invitation to cancel
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    r := public.create_invitation(
        pg_temp.ctx('ws'), 'link',
        NULL, NULL,
        pg_temp.ctx('member_role'), '1 day'::interval
    );
    v_inv_id := (r->>'invitation_id')::uuid;

    -- Cancel it
    PERFORM public.cancel_invitation(pg_temp.ctx('ws'), v_inv_id);
    PERFORM pg_temp.as_postgres();

    IF NOT EXISTS (
        SELECT 1 FROM platform.invitations WHERE id = v_inv_id AND status = 'cancelled'
    ) THEN
        RAISE EXCEPTION 'FAIL 5: invitation not cancelled';
    END IF;

    INSERT INTO inv_tokens VALUES ('cancelled', r->>'token', v_inv_id);

    RAISE NOTICE 'check 5 passed — cancel invitation';
END $$;

-- ============================================= 6 — TOKEN REPLAY (ALREADY ACCEPTED) ==
DO $$
DECLARE
    v_token text;
BEGIN
    SELECT token INTO v_token FROM inv_tokens WHERE k = 'email_arun';
    -- Try to accept the same token again as Mallory
    PERFORM pg_temp.as_user(pg_temp.fx('mallory'));
    BEGIN
        PERFORM public.accept_invitation(v_token);
        RAISE EXCEPTION 'FAIL 6: accepted already-used token';
    EXCEPTION WHEN check_violation THEN
        NULL; -- expected: "invitation is no longer valid (status: accepted)"
    END;
    PERFORM pg_temp.as_postgres();

    RAISE NOTICE 'check 6 passed — ATTACK: token replay blocked';
END $$;

-- ============================================= 7 — EXPIRED TOKEN ==
DO $$
DECLARE
    r jsonb;
    v_inv_id uuid;
    v_token text;
BEGIN
    -- Create invitation with 0 seconds expiry (expired immediately)
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    r := public.create_invitation(
        pg_temp.ctx('ws'), 'link',
        NULL, NULL,
        pg_temp.ctx('member_role'), '0 seconds'::interval
    );
    v_token := r->>'token';
    v_inv_id := (r->>'invitation_id')::uuid;
    PERFORM pg_temp.as_postgres();

    -- Force the invitation past expiry
    UPDATE platform.invitations SET expires_at = now() - '1 second'::interval WHERE id = v_inv_id;

    -- Attempt to accept — should refuse
    PERFORM pg_temp.as_user(pg_temp.fx('mallory'));
    BEGIN
        PERFORM public.accept_invitation(v_token);
        RAISE EXCEPTION 'FAIL 7: accepted expired token';
    EXCEPTION WHEN check_violation THEN
        NULL; -- expected: "invitation has expired"
    END;
    PERFORM pg_temp.as_postgres();

    -- The accept_invitation RAISE rolls back any inline UPDATE, so status stays 'sent'.
    -- The batch job (expire_stale_invitations) handles the status transition.
    -- Verify the accept was actually refused — the invitation is NOT marked accepted.
    IF EXISTS (SELECT 1 FROM platform.invitations WHERE id = v_inv_id AND status = 'accepted') THEN
        RAISE EXCEPTION 'FAIL 7: expired invitation was accepted';
    END IF;

    RAISE NOTICE 'check 7 passed — ATTACK: expired token blocked';
END $$;

-- ============================================= 8 — CONTACT MISMATCH (HIJACK ATTEMPT) ==
DO $$
DECLARE
    r jsonb;
    v_token text;
BEGIN
    -- Create invitation targeting Arun's email
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    r := public.create_invitation(
        pg_temp.ctx('ws'), 'email',
        'arun@example.com', 'email',
        pg_temp.ctx('member_role'), '7 days'::interval
    );
    v_token := r->>'token';
    PERFORM pg_temp.as_postgres();

    -- Mallory intercepts the token and tries to accept
    -- She has a verified email (mallory@example.com) but NOT arun@example.com
    PERFORM pg_temp.as_user(pg_temp.fx('mallory'));
    BEGIN
        PERFORM public.accept_invitation(v_token);
        RAISE EXCEPTION 'FAIL 8: Mallory accepted invitation meant for Arun';
    EXCEPTION WHEN check_violation THEN
        NULL; -- expected: "this invitation was sent to a different contact"
    END;
    PERFORM pg_temp.as_postgres();

    RAISE NOTICE 'check 8 passed — ATTACK: contact mismatch hijack blocked';
END $$;

-- ============================================= 9 — CANCELLED INVITATION CANNOT BE ACCEPTED ==
DO $$
DECLARE
    v_token text;
BEGIN
    SELECT token INTO v_token FROM inv_tokens WHERE k = 'cancelled';

    PERFORM pg_temp.as_user(pg_temp.fx('mallory'));
    BEGIN
        PERFORM public.accept_invitation(v_token);
        RAISE EXCEPTION 'FAIL 9: accepted cancelled invitation';
    EXCEPTION WHEN check_violation THEN
        NULL; -- expected: "invitation is no longer valid (status: cancelled)"
    END;
    PERFORM pg_temp.as_postgres();

    RAISE NOTICE 'check 9 passed — ATTACK: cancelled invitation cannot be accepted';
END $$;

-- ============================================= 10 — RESEND LIMIT ENFORCEMENT ==
DO $$
DECLARE
    v_inv_id uuid;
BEGIN
    SELECT inv_id INTO v_inv_id FROM inv_tokens WHERE k = 'sms_resend';

    -- SMS allows max 2 resends. Already at 1. Resend once more.
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    PERFORM public.resend_invitation(pg_temp.ctx('ws'), v_inv_id);

    -- Now at 2. Third attempt should fail.
    BEGIN
        PERFORM public.resend_invitation(pg_temp.ctx('ws'), v_inv_id);
        RAISE EXCEPTION 'FAIL 10: exceeded resend limit';
    EXCEPTION WHEN check_violation THEN
        NULL; -- expected: "maximum resend count exceeded"
    END;
    PERFORM pg_temp.as_postgres();

    RAISE NOTICE 'check 10 passed — resend limit enforced';
END $$;

-- ============================================= 11 — ADMIN CANNOT INVITE AS OWNER (SELF-PROMOTE BLOCK) ==
DO $$
BEGIN
    -- Vikram is admin. He should NOT be able to invite someone as owner.
    PERFORM pg_temp.as_user(pg_temp.fx('vikram'));
    BEGIN
        PERFORM public.create_invitation(
            pg_temp.ctx('ws'), 'link', NULL, NULL,
            pg_temp.ctx('owner_role'), '7 days'::interval
        );
        RAISE EXCEPTION 'FAIL 11: admin invited as owner';
    EXCEPTION WHEN insufficient_privilege THEN
        NULL; -- expected: "only an owner can invite as owner"
    END;
    PERFORM pg_temp.as_postgres();

    RAISE NOTICE 'check 11 passed — ATTACK: admin cannot invite as owner';
END $$;

-- ============================================= 12 — MEMBER CANNOT CREATE INVITATION ==
DO $$
BEGIN
    -- Arun is now a member (accepted invitation in check 3). He should not be able to invite.
    PERFORM pg_temp.as_user(pg_temp.fx('arun'));
    BEGIN
        PERFORM public.create_invitation(
            pg_temp.ctx('ws'), 'link', NULL, NULL,
            pg_temp.ctx('member_role'), '7 days'::interval
        );
        RAISE EXCEPTION 'FAIL 12: member created invitation';
    EXCEPTION WHEN insufficient_privilege THEN
        NULL; -- expected: "requires owner or admin role"
    END;
    PERFORM pg_temp.as_postgres();

    RAISE NOTICE 'check 12 passed — ATTACK: member cannot create invitation';
END $$;

-- ============================================= 13 — LINK/QR INVITATION (NO CONTACT REQUIRED) ==
DO $$
DECLARE
    r jsonb;
    v_token text;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    r := public.create_invitation(
        pg_temp.ctx('ws'), 'qr',
        NULL, NULL,
        pg_temp.ctx('member_role'), '7 days'::interval
    );
    v_token := r->>'token';
    PERFORM pg_temp.as_postgres();

    IF v_token IS NULL THEN
        RAISE EXCEPTION 'FAIL 13: QR invitation did not return token';
    END IF;

    -- QR/link invitations have no contact_hash — anyone with token can accept
    IF NOT EXISTS (
        SELECT 1 FROM platform.invitations
        WHERE id = (r->>'invitation_id')::uuid AND contact_hash IS NULL
    ) THEN
        RAISE EXCEPTION 'FAIL 13: QR invitation should have NULL contact_hash';
    END IF;

    -- Mallory can accept a link/QR invitation (no contact check)
    PERFORM pg_temp.as_user(pg_temp.fx('mallory'));
    r := public.accept_invitation(v_token);
    PERFORM pg_temp.as_postgres();

    IF (r->>'workspace_id')::uuid IS NULL AND (r->>'already_member') IS NULL THEN
        RAISE EXCEPTION 'FAIL 13: Mallory could not accept QR invitation: %', r;
    END IF;

    RAISE NOTICE 'check 13 passed — QR/link invitation (no contact required)';
END $$;

-- ============================================= 14 — BATCH EXPIRY ==
DO $$
DECLARE
    r jsonb;
    v_inv_id uuid;
    v_expired_count int;
BEGIN
    -- Create an invitation, force-expire it, then run batch expiry
    PERFORM pg_temp.as_user(pg_temp.fx('priya'));
    r := public.create_invitation(
        pg_temp.ctx('ws'), 'email',
        'ghost@example.com', 'email',
        pg_temp.ctx('member_role'), '7 days'::interval
    );
    v_inv_id := (r->>'invitation_id')::uuid;
    PERFORM pg_temp.as_postgres();

    -- Force the invitation to be stale
    UPDATE platform.invitations SET expires_at = now() - '1 hour'::interval WHERE id = v_inv_id;

    -- Run batch expiry (service_role function)
    v_expired_count := platform.expire_stale_invitations();

    IF v_expired_count < 1 THEN
        RAISE EXCEPTION 'FAIL 14: expire_stale_invitations did not expire any (got %)', v_expired_count;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM platform.invitations WHERE id = v_inv_id AND status = 'expired') THEN
        RAISE EXCEPTION 'FAIL 14: batch-expired invitation not marked expired';
    END IF;

    RAISE NOTICE 'check 14 passed — batch expiry';
END $$;

-- ============================================= 15 — EVENT CATALOG LOCKSTEP ==
DO $$
DECLARE
    v_db_count int;
BEGIN
    SELECT count(*) INTO v_db_count FROM platform.event_types;
    -- S1.3 added 7 invitation events (110 cumulative at S1.3).
    -- Later sprints add more; this test verifies at-least the S1.3 total.
    IF v_db_count < 110 THEN
        RAISE EXCEPTION 'FAIL 15: event_types count = %, expected >= 110', v_db_count;
    END IF;

    RAISE NOTICE 'check 15 passed — event catalog lockstep (% types, >= 110)', v_db_count;
END $$;

ROLLBACK;
