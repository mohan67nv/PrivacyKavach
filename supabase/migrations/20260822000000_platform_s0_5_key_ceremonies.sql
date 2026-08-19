-- =============================================================================
-- Platform Sprint S0.5 — E2EE architecture + key ceremonies
-- Decision: FOUNDER_DECISIONS D7 (three-class E2EE) · Spec: ADR-0019.
-- Frozen architecture: PLATFORM_FOUNDATION_ARCHITECTURE.md §A6 / §B9.
--
-- THE LOAD-BEARING INVARIANT (SK-1):
--   No column in this schema ever contains an unwrapped symmetric key.
--   The server is a CUSTODIAN OF CIPHERTEXT. All key generation, wrapping and
--   unwrapping happens on the client (X25519 + HKDF-SHA256 + ChaCha20-Poly1305).
--   A breach of this database yields ciphertext and public keys only.
--
-- Key hierarchy:  Device key (X25519, private never leaves device)
--                   wraps -> Workspace key (rotatable, one active version)
--                     wraps -> Subject key   (THE CRYPTO-SHRED UNIT)
--                       wraps -> Document key (encrypts the Class-1 blob)
--
-- Erasure = destroy the wrapped subject key + cascade to its document keys.
-- Content becomes cryptographically unrecoverable while the immutable audit
-- chain remains intact and verifiable (the erasure <-> audit resolution).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Event catalog extension (S0.1 §A2 sanctioned extension point).
-- Kept in lockstep with packages/platform/events/catalog.ts.
-- -----------------------------------------------------------------------------
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('key.device_enrolled',    1, 'domain', 'A device public key was enrolled for a user'),
    ('key.device_revoked',     1, 'audit',  'A device was revoked; its wrapped keys were destroyed'),
    ('key.workspace_created',  1, 'domain', 'A workspace key version was created (client-generated)'),
    ('key.workspace_rotated',  1, 'audit',  'A workspace key was rotated to a new version'),
    ('key.access_granted',     1, 'domain', 'The workspace key was wrapped to a member device'),
    ('key.access_revoked',     1, 'audit',  'A member device''s wrapped workspace key was destroyed'),
    ('key.escrow_deposited',   1, 'audit',  'An escrow share was deposited for a recoverable workspace'),
    ('key.subject_shredded',   1, 'audit',  'A subject key was crypto-shredded (right-to-erasure)'),
    ('key.document_registered',1, 'domain', 'A document key was registered under a workspace/subject key'),
    ('privacy_policy.changed', 1, 'audit',  'A workspace privacy policy (Class-3 opt-in / recovery mode) changed')
ON CONFLICT (type) DO NOTHING;

-- -----------------------------------------------------------------------------
-- Workspace privacy policy — the D7 Class-3 opt-in and the recovery mode.
-- Class 3 (server may process Class-1 content) is OFF by default: server content
-- processing is a consent feature, never a silent behaviour.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.workspace_privacy_policy (
    workspace_id              uuid PRIMARY KEY REFERENCES public.workspaces(id) ON DELETE CASCADE,
    -- D7 Class 3: explicit, revocable, evented opt-in to server-side content processing.
    server_processing_enabled boolean NOT NULL DEFAULT false,
    -- D7 recovery: 'strict' = no escrow (loss is permanent, by design);
    --              'recoverable' = an escrow share exists (default for organisations).
    recovery_mode             text NOT NULL DEFAULT 'recoverable'
                                  CHECK (recovery_mode IN ('strict','recoverable')),
    updated_by                uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    updated_at                timestamptz NOT NULL DEFAULT now(),
    created_at                timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- Device keys — PUBLIC keys only. The private key never leaves the device
-- (hardware-backed: Android Keystore / iOS Secure Enclave).
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.device_keys (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    label        text NOT NULL CHECK (btrim(label) <> ''),
    -- X25519 public key, base64. PUBLIC material — safe at rest by definition.
    public_key   text NOT NULL CHECK (btrim(public_key) <> ''),
    algorithm    text NOT NULL DEFAULT 'x25519-hkdf-sha256-chacha20poly1305',
    status       text NOT NULL DEFAULT 'active' CHECK (status IN ('active','revoked')),
    enrolled_at  timestamptz NOT NULL DEFAULT now(),
    last_seen_at timestamptz,
    revoked_at   timestamptz,
    UNIQUE (user_id, public_key)
);
CREATE INDEX IF NOT EXISTS idx_device_keys_user ON platform.device_keys(user_id) WHERE status = 'active';

-- -----------------------------------------------------------------------------
-- Workspace keys — METADATA ONLY. The key itself is NEVER stored (SK-1); it
-- exists on the server only as ciphertext in wrapped_workspace_keys / escrow_shares.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.workspace_keys (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    version       int  NOT NULL CHECK (version >= 1),
    algorithm     text NOT NULL DEFAULT 'chacha20-poly1305',
    recovery_mode text NOT NULL CHECK (recovery_mode IN ('strict','recoverable')),
    status        text NOT NULL DEFAULT 'active' CHECK (status IN ('active','rotated','destroyed')),
    created_by    uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at    timestamptz NOT NULL DEFAULT now(),
    rotated_at    timestamptz,
    destroyed_at  timestamptz,
    UNIQUE (workspace_id, version)
);
-- Exactly one active key version per workspace.
CREATE UNIQUE INDEX IF NOT EXISTS workspace_keys_one_active
    ON platform.workspace_keys(workspace_id) WHERE status = 'active';

-- -----------------------------------------------------------------------------
-- Wrapped workspace keys — the workspace key encrypted TO a device public key.
-- SK-2: access is granted by a member who can already unwrap, wrapping for the
-- new device. The server never mints access; it only stores the ciphertext.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.wrapped_workspace_keys (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_key_id uuid NOT NULL REFERENCES platform.workspace_keys(id) ON DELETE CASCADE,
    device_key_id    uuid NOT NULL REFERENCES platform.device_keys(id) ON DELETE CASCADE,
    -- Ciphertext ONLY (workspace key wrapped to the device's X25519 public key).
    wrapped_key      text NOT NULL CHECK (btrim(wrapped_key) <> ''),
    wrap_algorithm   text NOT NULL DEFAULT 'x25519-hkdf-sha256-chacha20poly1305',
    granted_by       uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at       timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_key_id, device_key_id)
);

-- -----------------------------------------------------------------------------
-- Escrow shares — the CROWN JEWELS. The workspace key wrapped to an escrow /
-- recovery target. Forbidden in 'strict' mode (enforced by trigger below).
-- Deliberately NOT readable by ordinary members (see RLS): administrative path only.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.escrow_shares (
    id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_key_id uuid NOT NULL REFERENCES platform.workspace_keys(id) ON DELETE CASCADE,
    holder           text NOT NULL CHECK (holder IN ('organization','recovery_phrase')),
    -- Ciphertext ONLY.
    wrapped_key      text NOT NULL CHECK (btrim(wrapped_key) <> ''),
    wrap_algorithm   text NOT NULL DEFAULT 'x25519-hkdf-sha256-chacha20poly1305',
    created_at       timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_key_id, holder)
);

-- -----------------------------------------------------------------------------
-- Subject keys — per data principal. THE CRYPTO-SHRED UNIT.
-- subject_ref is a PSEUDONYMOUS reference, never raw PII.
-- Shredding sets wrapped_key = NULL: the key is gone, the row remains as the
-- tombstone that proves the erasure (audit stays verifiable).
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.subject_keys (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    subject_ref  text NOT NULL CHECK (btrim(subject_ref) <> ''),
    -- Ciphertext ONLY (subject key wrapped under the workspace key).
    -- NULL == shredded. This is the erasure primitive.
    wrapped_key  text,
    status       text NOT NULL DEFAULT 'active' CHECK (status IN ('active','shredded')),
    created_at   timestamptz NOT NULL DEFAULT now(),
    shredded_at  timestamptz,
    UNIQUE (workspace_id, subject_ref),
    -- A shredded subject MUST have no key material; an active one MUST have some.
    CONSTRAINT subject_key_shred_consistency CHECK (
        (status = 'active'   AND wrapped_key IS NOT NULL) OR
        (status = 'shredded' AND wrapped_key IS NULL)
    )
);

-- -----------------------------------------------------------------------------
-- Document keys — per document; encrypts the Class-1 content blob in R2.
-- data_class records the D7 class of the content this key protects.
-- Shredding a subject cascades here (the document's content becomes unrecoverable).
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.document_keys (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id   uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    -- Soft reference: the documents table lands with A6 (Document Lifecycle).
    document_id    uuid NOT NULL,
    subject_key_id uuid REFERENCES platform.subject_keys(id) ON DELETE SET NULL,
    -- Ciphertext ONLY. NULL == shredded.
    wrapped_key    text,
    -- D7 data class of the protected content. 1 = E2EE (default), 2 = server-readable,
    -- 3 = Class-1 content the workspace has opted into server processing for.
    data_class     smallint NOT NULL DEFAULT 1 CHECK (data_class IN (1,2,3)),
    status         text NOT NULL DEFAULT 'active' CHECK (status IN ('active','shredded')),
    created_at     timestamptz NOT NULL DEFAULT now(),
    shredded_at    timestamptz,
    UNIQUE (workspace_id, document_id),
    CONSTRAINT document_key_shred_consistency CHECK (
        (status = 'active'   AND wrapped_key IS NOT NULL) OR
        (status = 'shredded' AND wrapped_key IS NULL)
    )
);
CREATE INDEX IF NOT EXISTS idx_document_keys_subject ON platform.document_keys(subject_key_id)
    WHERE status = 'active';

-- -----------------------------------------------------------------------------
-- Constraint: escrow shares are FORBIDDEN in 'strict' recovery mode (D7).
-- 'strict' means: no escrow exists, loss of all devices + phrase is permanent.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.enforce_escrow_recovery_mode()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_mode text;
BEGIN
    SELECT recovery_mode INTO v_mode
      FROM platform.workspace_keys WHERE id = NEW.workspace_key_id;

    IF v_mode = 'strict' AND NEW.holder = 'organization' THEN
        RAISE EXCEPTION
            'Escrow share forbidden: workspace key % is in strict recovery mode (no organisation escrow, by design — D7/ADR-0019)',
            NEW.workspace_key_id
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_enforce_escrow_recovery_mode ON platform.escrow_shares;
CREATE TRIGGER trg_enforce_escrow_recovery_mode
    BEFORE INSERT OR UPDATE ON platform.escrow_shares
    FOR EACH ROW EXECUTE FUNCTION platform.enforce_escrow_recovery_mode();

-- =============================================================================
-- KEY CEREMONIES
-- All ceremonies accept ONLY wrapped (ciphertext) material and public keys.
-- All are workspace-membership gated; all emit events through the S0.1 outbox
-- in the same transaction as the state change (INV-2).
-- =============================================================================

-- --- Ceremony 1: enrol a device (public key only) -----------------------------
CREATE OR REPLACE FUNCTION public.enroll_device_key(
    p_label text, p_public_key text,
    p_algorithm text DEFAULT 'x25519-hkdf-sha256-chacha20poly1305')
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user uuid := auth.uid();
    v_id   uuid;
BEGIN
    IF v_user IS NULL THEN
        RAISE EXCEPTION 'enroll_device_key requires an authenticated user' USING ERRCODE = '42501';
    END IF;

    INSERT INTO platform.device_keys(user_id, label, public_key, algorithm)
    VALUES (v_user, p_label, p_public_key, p_algorithm)
    ON CONFLICT (user_id, public_key) DO UPDATE
        SET status = 'active', revoked_at = NULL, last_seen_at = now()
    RETURNING id INTO v_id;

    PERFORM platform.emit_event(
        'key.device_enrolled',
        jsonb_build_object('device_key_id', v_id, 'algorithm', p_algorithm),
        NULL, NULL, v_user, 'user', 'device_key', v_id::text,
        NULL, 'device-enroll:' || v_id::text, NULL, NULL, NULL, now());

    RETURN v_id;
END $$;

-- --- Ceremony 2: create a workspace key version (client-generated) -------------
-- The client generates the key, wraps it to its own device (and to an escrow
-- target if recoverable), and sends ONLY the ciphertext.
CREATE OR REPLACE FUNCTION public.create_workspace_key(
    p_workspace_id  uuid,
    p_device_key_id uuid,
    p_wrapped_key   text,              -- workspace key wrapped to the device
    p_recovery_mode text DEFAULT 'recoverable',
    p_escrow_wrapped_key text DEFAULT NULL)  -- required when 'recoverable'
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user    uuid := auth.uid();
    v_key_id  uuid;
    v_version int;
BEGIN
    IF v_user IS NULL OR NOT public.user_has_workspace_membership(p_workspace_id) THEN
        RAISE EXCEPTION 'create_workspace_key: not a member of workspace %', p_workspace_id
            USING ERRCODE = '42501';
    END IF;
    IF p_recovery_mode = 'recoverable' AND p_escrow_wrapped_key IS NULL THEN
        RAISE EXCEPTION 'create_workspace_key: recoverable mode requires an escrow share (D7/ADR-0019)'
            USING ERRCODE = 'check_violation';
    END IF;
    IF p_recovery_mode = 'strict' AND p_escrow_wrapped_key IS NOT NULL THEN
        RAISE EXCEPTION 'create_workspace_key: strict mode forbids an organisation escrow share (D7/ADR-0019)'
            USING ERRCODE = 'check_violation';
    END IF;

    SELECT COALESCE(max(version), 0) + 1 INTO v_version
      FROM platform.workspace_keys WHERE workspace_id = p_workspace_id;

    INSERT INTO platform.workspace_keys(workspace_id, version, recovery_mode, created_by)
    VALUES (p_workspace_id, v_version, p_recovery_mode, v_user)
    RETURNING id INTO v_key_id;

    INSERT INTO platform.wrapped_workspace_keys(workspace_key_id, device_key_id, wrapped_key, granted_by)
    VALUES (v_key_id, p_device_key_id, p_wrapped_key, v_user);

    IF p_escrow_wrapped_key IS NOT NULL THEN
        INSERT INTO platform.escrow_shares(workspace_key_id, holder, wrapped_key)
        VALUES (v_key_id, 'organization', p_escrow_wrapped_key);

        PERFORM platform.emit_event(
            'key.escrow_deposited',
            jsonb_build_object('workspace_key_id', v_key_id, 'holder', 'organization'),
            p_workspace_id, NULL, v_user, 'user', 'workspace_key', v_key_id::text,
            NULL, 'escrow:' || v_key_id::text, NULL, NULL, NULL, now());
    END IF;

    INSERT INTO platform.workspace_privacy_policy(workspace_id, recovery_mode, updated_by)
    VALUES (p_workspace_id, p_recovery_mode, v_user)
    ON CONFLICT (workspace_id) DO UPDATE
        SET recovery_mode = EXCLUDED.recovery_mode, updated_by = EXCLUDED.updated_by, updated_at = now();

    PERFORM platform.emit_event(
        'key.workspace_created',
        jsonb_build_object('workspace_key_id', v_key_id, 'version', v_version, 'recovery_mode', p_recovery_mode),
        p_workspace_id, NULL, v_user, 'user', 'workspace_key', v_key_id::text,
        NULL, 'wskey-create:' || v_key_id::text, NULL, NULL, NULL, now());

    RETURN v_key_id;
END $$;

-- --- Ceremony 3: grant a member device access (SK-2) ---------------------------
-- Called by a member who can already unwrap the workspace key; they wrap it to
-- the target device's public key and submit only the ciphertext.
CREATE OR REPLACE FUNCTION public.grant_workspace_key_access(
    p_workspace_key_id uuid, p_device_key_id uuid, p_wrapped_key text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user  uuid := auth.uid();
    v_ws    uuid;
    v_id    uuid;
    v_target_user uuid;
BEGIN
    SELECT workspace_id INTO v_ws FROM platform.workspace_keys WHERE id = p_workspace_key_id;
    IF v_ws IS NULL THEN
        RAISE EXCEPTION 'grant_workspace_key_access: unknown workspace key' USING ERRCODE = 'no_data_found';
    END IF;

    -- The granter must be a member AND must themselves hold a wrapped copy
    -- (i.e. actually be able to unwrap). The server never mints access.
    IF v_user IS NULL OR NOT public.user_has_workspace_membership(v_ws) THEN
        RAISE EXCEPTION 'grant_workspace_key_access: not a member of workspace %', v_ws USING ERRCODE = '42501';
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM platform.wrapped_workspace_keys w
        JOIN platform.device_keys d ON d.id = w.device_key_id
        WHERE w.workspace_key_id = p_workspace_key_id AND d.user_id = v_user AND d.status = 'active'
    ) THEN
        RAISE EXCEPTION 'grant_workspace_key_access: granter does not hold this workspace key (SK-2)'
            USING ERRCODE = '42501';
    END IF;

    -- The recipient device must belong to a member of the same workspace.
    SELECT user_id INTO v_target_user FROM platform.device_keys
        WHERE id = p_device_key_id AND status = 'active';
    IF v_target_user IS NULL THEN
        RAISE EXCEPTION 'grant_workspace_key_access: unknown or revoked target device' USING ERRCODE = 'no_data_found';
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM public.memberships
        WHERE workspace_id = v_ws AND user_id = v_target_user AND status = 'active'
    ) THEN
        RAISE EXCEPTION 'grant_workspace_key_access: target user is not an active member of workspace %', v_ws
            USING ERRCODE = '42501';
    END IF;

    INSERT INTO platform.wrapped_workspace_keys(workspace_key_id, device_key_id, wrapped_key, granted_by)
    VALUES (p_workspace_key_id, p_device_key_id, p_wrapped_key, v_user)
    ON CONFLICT (workspace_key_id, device_key_id) DO UPDATE
        SET wrapped_key = EXCLUDED.wrapped_key, granted_by = EXCLUDED.granted_by
    RETURNING id INTO v_id;

    PERFORM platform.emit_event(
        'key.access_granted',
        jsonb_build_object('workspace_key_id', p_workspace_key_id, 'device_key_id', p_device_key_id),
        v_ws, NULL, v_user, 'user', 'workspace_key', p_workspace_key_id::text,
        NULL, 'grant:' || p_workspace_key_id::text || ':' || p_device_key_id::text, NULL, NULL, NULL, now());

    RETURN v_id;
END $$;

-- --- Ceremony 4: revoke a device (SK-3) ----------------------------------------
-- Destroys every wrapped copy held by that device and marks it revoked. Because
-- a revoked device may have cached plaintext, the workspace key MUST be rotated
-- afterwards for revocation to be cryptographically meaningful; the response
-- carries that obligation explicitly.
CREATE OR REPLACE FUNCTION public.revoke_device_key(p_device_key_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user       uuid := auth.uid();
    v_owner      uuid;
    v_workspaces uuid[];
    v_destroyed  int;
BEGIN
    SELECT user_id INTO v_owner FROM platform.device_keys WHERE id = p_device_key_id;
    IF v_owner IS NULL THEN
        RAISE EXCEPTION 'revoke_device_key: unknown device' USING ERRCODE = 'no_data_found';
    END IF;
    -- A user may revoke their own device. (Administrative revocation of another
    -- user's device is a governance action and arrives with the Security Center.)
    IF v_user IS NULL OR v_user <> v_owner THEN
        RAISE EXCEPTION 'revoke_device_key: may only revoke your own device' USING ERRCODE = '42501';
    END IF;

    SELECT array_agg(DISTINCT k.workspace_id) INTO v_workspaces
      FROM platform.wrapped_workspace_keys w
      JOIN platform.workspace_keys k ON k.id = w.workspace_key_id
     WHERE w.device_key_id = p_device_key_id;

    WITH deleted AS (
        DELETE FROM platform.wrapped_workspace_keys WHERE device_key_id = p_device_key_id RETURNING 1
    ) SELECT count(*) INTO v_destroyed FROM deleted;

    UPDATE platform.device_keys
       SET status = 'revoked', revoked_at = now()
     WHERE id = p_device_key_id;

    PERFORM platform.emit_event(
        'key.device_revoked',
        jsonb_build_object(
            'device_key_id', p_device_key_id,
            'wrapped_keys_destroyed', v_destroyed,
            'rotation_required_for_workspaces', COALESCE(to_jsonb(v_workspaces), '[]'::jsonb)),
        NULL, NULL, v_user, 'user', 'device_key', p_device_key_id::text,
        NULL, 'device-revoke:' || p_device_key_id::text, NULL, NULL, NULL, now());

    RETURN jsonb_build_object(
        'device_key_id', p_device_key_id,
        'wrapped_keys_destroyed', v_destroyed,
        -- SK-3: revocation is not cryptographically complete until rotation.
        'rotation_required', COALESCE(array_length(v_workspaces, 1), 0) > 0,
        'rotation_required_for_workspaces', COALESCE(to_jsonb(v_workspaces), '[]'::jsonb));
END $$;

-- --- Ceremony 5: rotate the workspace key --------------------------------------
-- Mints a new version (client-generated, wrapped to the caller's device). The
-- previous version is marked 'rotated' (retained so existing subject/document
-- keys wrapped under it remain unwrappable for lazy re-wrap — ADR-0019 §7).
CREATE OR REPLACE FUNCTION public.rotate_workspace_key(
    p_workspace_id  uuid,
    p_device_key_id uuid,
    p_wrapped_key   text,
    p_escrow_wrapped_key text DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user     uuid := auth.uid();
    v_old      uuid;
    v_mode     text;
    v_new      uuid;
    v_version  int;
BEGIN
    IF v_user IS NULL OR NOT public.user_has_workspace_membership(p_workspace_id) THEN
        RAISE EXCEPTION 'rotate_workspace_key: not a member of workspace %', p_workspace_id USING ERRCODE = '42501';
    END IF;

    SELECT id, recovery_mode INTO v_old, v_mode
      FROM platform.workspace_keys
     WHERE workspace_id = p_workspace_id AND status = 'active';
    IF v_old IS NULL THEN
        RAISE EXCEPTION 'rotate_workspace_key: no active key for workspace %', p_workspace_id
            USING ERRCODE = 'no_data_found';
    END IF;
    IF v_mode = 'recoverable' AND p_escrow_wrapped_key IS NULL THEN
        RAISE EXCEPTION 'rotate_workspace_key: recoverable mode requires a new escrow share'
            USING ERRCODE = 'check_violation';
    END IF;

    UPDATE platform.workspace_keys SET status = 'rotated', rotated_at = now() WHERE id = v_old;

    SELECT COALESCE(max(version), 0) + 1 INTO v_version
      FROM platform.workspace_keys WHERE workspace_id = p_workspace_id;

    INSERT INTO platform.workspace_keys(workspace_id, version, recovery_mode, created_by)
    VALUES (p_workspace_id, v_version, v_mode, v_user)
    RETURNING id INTO v_new;

    INSERT INTO platform.wrapped_workspace_keys(workspace_key_id, device_key_id, wrapped_key, granted_by)
    VALUES (v_new, p_device_key_id, p_wrapped_key, v_user);

    IF p_escrow_wrapped_key IS NOT NULL THEN
        INSERT INTO platform.escrow_shares(workspace_key_id, holder, wrapped_key)
        VALUES (v_new, 'organization', p_escrow_wrapped_key);
    END IF;

    PERFORM platform.emit_event(
        'key.workspace_rotated',
        jsonb_build_object('previous_key_id', v_old, 'new_key_id', v_new, 'new_version', v_version),
        p_workspace_id, NULL, v_user, 'user', 'workspace_key', v_new::text,
        NULL, 'wskey-rotate:' || v_new::text, NULL, NULL, NULL, now());

    RETURN v_new;
END $$;

-- --- Ceremony 6: register a subject key (the crypto-shred unit) -----------------
CREATE OR REPLACE FUNCTION public.register_subject_key(
    p_workspace_id uuid, p_subject_ref text, p_wrapped_key text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user uuid := auth.uid();
    v_id   uuid;
BEGIN
    IF v_user IS NULL OR NOT public.user_has_workspace_membership(p_workspace_id) THEN
        RAISE EXCEPTION 'register_subject_key: not a member of workspace %', p_workspace_id USING ERRCODE = '42501';
    END IF;

    INSERT INTO platform.subject_keys(workspace_id, subject_ref, wrapped_key)
    VALUES (p_workspace_id, p_subject_ref, p_wrapped_key)
    ON CONFLICT (workspace_id, subject_ref) DO UPDATE
        SET wrapped_key = EXCLUDED.wrapped_key
        WHERE platform.subject_keys.status = 'active'  -- never resurrect a shredded subject
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
        RAISE EXCEPTION 'register_subject_key: subject % has been shredded and cannot be re-keyed (irreversible by design)',
            p_subject_ref USING ERRCODE = 'check_violation';
    END IF;

    RETURN v_id;
END $$;

-- --- Ceremony 7: register a document key ---------------------------------------
CREATE OR REPLACE FUNCTION public.register_document_key(
    p_workspace_id uuid, p_document_id uuid, p_wrapped_key text,
    p_subject_key_id uuid DEFAULT NULL, p_data_class smallint DEFAULT 1)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user uuid := auth.uid();
    v_id   uuid;
BEGIN
    IF v_user IS NULL OR NOT public.user_has_workspace_membership(p_workspace_id) THEN
        RAISE EXCEPTION 'register_document_key: not a member of workspace %', p_workspace_id USING ERRCODE = '42501';
    END IF;

    -- Class 3 (server may process this content) requires the workspace opt-in.
    IF p_data_class = 3 AND NOT EXISTS (
        SELECT 1 FROM platform.workspace_privacy_policy
        WHERE workspace_id = p_workspace_id AND server_processing_enabled
    ) THEN
        RAISE EXCEPTION 'register_document_key: data_class 3 requires the workspace Class-3 opt-in (D7/ADR-0019)'
            USING ERRCODE = 'check_violation';
    END IF;

    INSERT INTO platform.document_keys(workspace_id, document_id, subject_key_id, wrapped_key, data_class)
    VALUES (p_workspace_id, p_document_id, p_subject_key_id, p_wrapped_key, p_data_class)
    ON CONFLICT (workspace_id, document_id) DO UPDATE
        SET wrapped_key = EXCLUDED.wrapped_key, data_class = EXCLUDED.data_class
        WHERE platform.document_keys.status = 'active'
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
        RAISE EXCEPTION 'register_document_key: document % has been shredded and cannot be re-keyed', p_document_id
            USING ERRCODE = 'check_violation';
    END IF;

    PERFORM platform.emit_event(
        'key.document_registered',
        jsonb_build_object('document_key_id', v_id, 'document_id', p_document_id, 'data_class', p_data_class),
        p_workspace_id, NULL, v_user, 'user', 'document', p_document_id::text,
        NULL, 'dockey:' || v_id::text, NULL, NULL, NULL, now());

    RETURN v_id;
END $$;

-- --- Ceremony 8: CRYPTO-SHRED a subject (right-to-erasure) ----------------------
-- Destroys the wrapped subject key AND cascades to every document key wrapped
-- under it. The ciphertext in R2 remains but is now cryptographically
-- unrecoverable by ANY party, including us. The audit chain is untouched: the
-- tombstone rows and the immutable event log remain fully verifiable.
-- IRREVERSIBLE by design.
CREATE OR REPLACE FUNCTION public.shred_subject_key(p_workspace_id uuid, p_subject_ref text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user    uuid := auth.uid();
    v_subject uuid;
    v_docs    int;
BEGIN
    IF v_user IS NULL OR NOT public.user_has_workspace_membership(p_workspace_id) THEN
        RAISE EXCEPTION 'shred_subject_key: not a member of workspace %', p_workspace_id USING ERRCODE = '42501';
    END IF;

    SELECT id INTO v_subject FROM platform.subject_keys
     WHERE workspace_id = p_workspace_id AND subject_ref = p_subject_ref;
    IF v_subject IS NULL THEN
        RAISE EXCEPTION 'shred_subject_key: unknown subject' USING ERRCODE = 'no_data_found';
    END IF;

    -- Cascade: every document key under this subject loses its key material.
    WITH shredded AS (
        UPDATE platform.document_keys
           SET wrapped_key = NULL, status = 'shredded', shredded_at = now()
         WHERE subject_key_id = v_subject AND status = 'active'
        RETURNING 1
    ) SELECT count(*) INTO v_docs FROM shredded;

    -- Destroy the subject key itself. The row survives as the erasure tombstone.
    UPDATE platform.subject_keys
       SET wrapped_key = NULL, status = 'shredded', shredded_at = now()
     WHERE id = v_subject AND status = 'active';

    -- Audit-lane evidence. The event log is immutable: this record — and every
    -- prior record about this subject — remains verifiable AFTER erasure.
    PERFORM platform.emit_event(
        'key.subject_shredded',
        jsonb_build_object(
            'subject_key_id', v_subject,
            'subject_ref', p_subject_ref,     -- pseudonymous by contract, never raw PII
            'document_keys_shredded', v_docs),
        p_workspace_id, NULL, v_user, 'user', 'subject', p_subject_ref,
        NULL, 'shred:' || v_subject::text, NULL, NULL, NULL, now());

    RETURN jsonb_build_object(
        'subject_key_id', v_subject,
        'document_keys_shredded', v_docs,
        'irreversible', true);
END $$;

-- --- Ceremony 9: set the workspace privacy policy (Class-3 opt-in) --------------
CREATE OR REPLACE FUNCTION public.set_workspace_privacy_policy(
    p_workspace_id uuid, p_server_processing_enabled boolean)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user uuid := auth.uid();
    v_mode text;
BEGIN
    IF v_user IS NULL OR NOT public.user_has_workspace_membership(p_workspace_id) THEN
        RAISE EXCEPTION 'set_workspace_privacy_policy: not a member of workspace %', p_workspace_id
            USING ERRCODE = '42501';
    END IF;

    INSERT INTO platform.workspace_privacy_policy(workspace_id, server_processing_enabled, updated_by)
    VALUES (p_workspace_id, p_server_processing_enabled, v_user)
    ON CONFLICT (workspace_id) DO UPDATE
        SET server_processing_enabled = EXCLUDED.server_processing_enabled,
            updated_by = EXCLUDED.updated_by, updated_at = now()
    RETURNING recovery_mode INTO v_mode;

    -- Class 3 is a consent decision: always logged, always revocable.
    PERFORM platform.emit_event(
        'privacy_policy.changed',
        jsonb_build_object('server_processing_enabled', p_server_processing_enabled, 'recovery_mode', v_mode),
        p_workspace_id, NULL, v_user, 'user', 'workspace', p_workspace_id::text,
        NULL, NULL, NULL, NULL, NULL, now());

    RETURN jsonb_build_object(
        'workspace_id', p_workspace_id,
        'server_processing_enabled', p_server_processing_enabled,
        'recovery_mode', v_mode);
END $$;

-- =============================================================================
-- Security: RLS. Members may read the wrapped keys of their own workspaces (they
-- are useless without the device private key). Escrow shares are NOT member-
-- readable — administrative/service path only (crown jewels, ADR-0019 §5).
-- Ceremonies are the only write path (SECURITY DEFINER); direct writes denied.
-- =============================================================================
ALTER TABLE platform.workspace_privacy_policy ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.device_keys             ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.workspace_keys          ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.wrapped_workspace_keys  ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.escrow_shares           ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.subject_keys            ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.document_keys           ENABLE ROW LEVEL SECURITY;

-- A user sees only their own devices.
CREATE POLICY device_keys_owner_read ON platform.device_keys
    FOR SELECT TO authenticated USING (user_id = auth.uid());

-- Members read key metadata + wrapped material for workspaces they belong to.
CREATE POLICY workspace_keys_member_read ON platform.workspace_keys
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));

CREATE POLICY wrapped_keys_member_read ON platform.wrapped_workspace_keys
    FOR SELECT TO authenticated USING (
        EXISTS (SELECT 1 FROM platform.workspace_keys k
                WHERE k.id = workspace_key_id
                  AND public.user_has_workspace_membership(k.workspace_id)));

CREATE POLICY subject_keys_member_read ON platform.subject_keys
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));

CREATE POLICY document_keys_member_read ON platform.document_keys
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));

CREATE POLICY privacy_policy_member_read ON platform.workspace_privacy_policy
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));

-- NO policy for authenticated on platform.escrow_shares: crown jewels are not
-- member-readable. Service role only (below).

DO $$
DECLARE
    t text;
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
        FOREACH t IN ARRAY ARRAY['workspace_privacy_policy','device_keys','workspace_keys',
                                 'wrapped_workspace_keys','escrow_shares','subject_keys','document_keys'] LOOP
            EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON platform.%I TO service_role', t);
            EXECUTE format(
                'CREATE POLICY %I ON platform.%I FOR ALL TO service_role USING (true) WITH CHECK (true)',
                t || '_service_all', t);
        END LOOP;

        FOREACH t IN ARRAY ARRAY['workspace_privacy_policy','device_keys','workspace_keys',
                                 'wrapped_workspace_keys','subject_keys','document_keys'] LOOP
            EXECUTE format('GRANT SELECT ON platform.%I TO authenticated', t);
        END LOOP;
        -- escrow_shares: deliberately NOT granted to authenticated.
    END IF;
END $$;

-- -----------------------------------------------------------------------------
-- Schema access + a hardening fix (security-relevant).
--
-- Members must be able to READ their own wrapped key material (useless without
-- their device private key), which requires USAGE on schema `platform`.
-- Granting that exposes a latent hole: PostgreSQL grants EXECUTE on new
-- functions to PUBLIC by default, so the S0.1 infrastructure functions — above
-- all `platform.emit_event`, a SECURITY DEFINER event writer — would become
-- callable by any authenticated user, permitting EVENT FORGERY (a forged
-- consent/audit event). Until now the only thing preventing that was the absent
-- schema USAGE.
--
-- Close it properly: revoke EXECUTE on every platform.* function from
-- PUBLIC/anon/authenticated and re-grant to service_role only. Verified safe:
-- no RLS policy or authenticated code path calls a platform.* function directly
-- (the public.* RPCs are SECURITY DEFINER and execute as their owner). Trigger
-- functions are excluded — they are invoked by the trigger mechanism.
-- -----------------------------------------------------------------------------
GRANT USAGE ON SCHEMA platform TO authenticated;

DO $$
DECLARE
    r record;
BEGIN
    FOR r IN
        SELECT p.oid::regprocedure AS sig
          FROM pg_proc p
          JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'platform'
           AND p.prokind = 'f'
           AND p.prorettype <> 'pg_catalog.trigger'::regtype
    LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', r.sig);
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
            EXECUTE format('REVOKE ALL ON FUNCTION %s FROM anon', r.sig);
        END IF;
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
            EXECUTE format('REVOKE ALL ON FUNCTION %s FROM authenticated', r.sig);
        END IF;
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', r.sig);
        END IF;
    END LOOP;
END $$;

-- Ceremonies: authenticated callers only, through the SECURITY DEFINER gate.
DO $$
DECLARE
    f text;
BEGIN
    FOREACH f IN ARRAY ARRAY[
        'public.enroll_device_key(text,text,text)',
        'public.create_workspace_key(uuid,uuid,text,text,text)',
        'public.grant_workspace_key_access(uuid,uuid,text)',
        'public.revoke_device_key(uuid)',
        'public.rotate_workspace_key(uuid,uuid,text,text)',
        'public.register_subject_key(uuid,text,text)',
        'public.register_document_key(uuid,uuid,text,uuid,smallint)',
        'public.shred_subject_key(uuid,text)',
        'public.set_workspace_privacy_policy(uuid,boolean)'
    ] LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon', f);
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated, service_role', f);
        END IF;
    END LOOP;
END $$;
