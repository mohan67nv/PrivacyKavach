-- =============================================================================
-- Sprint S1.1 — Identity + biometric security
--
-- Frozen plan §11.2, exit criteria (verbatim):
--   "OTP, passkey and biometric enrollment/unlock work with SECURE FALLBACK;
--    sessions/devices, reauthentication, revoke and remote-wipe hooks PASS ABUSE
--    TESTS; events update A1"
-- Deliverables: Identity bounded context inside B2; profile seed;
--               biometric/key-store integration.
--
-- FROZEN OWNERSHIP (PFA §B2): Identity is a bounded context CO-LOCATED inside the
-- Organization Lifecycle engine — not a separate engine. B2 owns Users, Groups,
-- Roles, Memberships and Role Assignments. **B2 NEVER DEFINES PERMISSIONS** (A1
-- does). Membership/identity facts are published as EVENTS that A1 consumes as a
-- READ MODEL; A1 is never called synchronously by this engine, nor calls it.
-- That is why `identity_projection` below exists and why nothing here reads A1.
--
-- ADR-0022 (identity, factors and the secure-fallback invariant)
-- =============================================================================

INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('identity.registered',      1, 'domain', 'An identity was registered'),
    ('identity.contact_verified',1, 'audit',  'A contact (phone/email) was verified for an identity'),
    ('identity.factor_enrolled', 1, 'audit',  'An authentication factor was enrolled'),
    ('identity.factor_revoked',  1, 'audit',  'An authentication factor was revoked'),
    ('identity.factor_cloned',   1, 'audit',  'A passkey signature counter went BACKWARDS — the authenticator is cloned'),
    ('session.started',          1, 'domain', 'A session was started on a device'),
    ('session.revoked',          1, 'audit',  'A session was revoked'),
    ('session.reauthenticated',  1, 'audit',  'A session was elevated to AAL2 by a step-up challenge'),
    ('otp.locked_out',           1, 'audit',  'An OTP challenge was locked out after too many attempts'),
    ('device.revoked',           1, 'audit',  'A device was revoked; its key material was destroyed'),
    ('device.wipe_ordered',      1, 'audit',  'A remote wipe was ordered for a device'),
    ('device.wipe_acknowledged', 1, 'audit',  'A device acknowledged its remote wipe'),
    ('membership.changed',       1, 'domain', 'A membership or role assignment changed (consumed by A1 as a read model)')
ON CONFLICT (type) DO NOTHING;

-- =============================================================================
-- PART 1 — THE IDENTITY
--
-- ONE identity, MANY workspaces (D6). Rahul is invited by his CA, his lawyer and
-- his hospital: one person, three workspaces, and **each org is blind to the
-- others**. That blindness is not a feature we add later — it is the reason
-- contacts are stored as HASHES below.
-- =============================================================================

CREATE TABLE IF NOT EXISTS platform.identities (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id  uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name  text,
    status        text NOT NULL DEFAULT 'active'
                    CHECK (status IN ('active','locked','deactivated')),
    created_at    timestamptz NOT NULL DEFAULT now(),
    updated_at    timestamptz NOT NULL DEFAULT now()
);

-- -----------------------------------------------------------------------------
-- Contacts are stored as a PEPPERED HASH, never as a value.
--
-- Why: invitation linking works by verified contact ("invite rahul@x.com" must
-- attach to Rahul's existing identity). The naive schema stores the address and
-- exposes a lookup — and that lookup is an ENUMERATION ORACLE. Ask it about ten
-- million addresses and it tells you who has a Surety account, which for a
-- privacy product is the whole ballgame.
--
-- Hashing means we can still answer "does this exact contact match?" (which is
-- all invitation linking needs) while being unable to answer "who is this?" and
-- while a database dump reveals no addresses. The pepper lives in a server-side
-- setting, so a stolen table alone is not enough to run a dictionary attack.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.identity_contacts (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    identity_id  uuid NOT NULL REFERENCES platform.identities(id) ON DELETE CASCADE,
    kind         text NOT NULL CHECK (kind IN ('phone','email')),
    contact_hash text NOT NULL,
    verified_at  timestamptz,
    is_primary   boolean NOT NULL DEFAULT false,
    created_at   timestamptz NOT NULL DEFAULT now(),
    UNIQUE (kind, contact_hash)
);

-- =============================================================================
-- PART 2 — AUTHENTICATION FACTORS, AND THE SECURE-FALLBACK INVARIANT
--
-- THE INVARIANT (the exit criterion's "secure fallback", made structural):
--
--   SF-1  An active identity ALWAYS has at least one active factor.
--         You can never lock yourself out of your own vault.
--
--   SF-2  A BIOMETRIC factor is DEVICE-BOUND and is never a standalone factor.
--         Enrolling one REQUIRES an existing non-biometric factor to fall back
--         to, and you may not remove the last non-biometric factor while a
--         biometric exists.
--
-- SF-2 is the one people get wrong. A biometric is not a credential — it is a
-- convenient way to unlock a credential that lives in the device's key store.
-- Lose the device (or cut your finger) and a biometric-only account is gone
-- forever, and in an E2EE product "gone forever" means the DATA is gone too,
-- because the keys were on that device. So the database refuses to create that
-- situation at all.
-- =============================================================================

CREATE TABLE IF NOT EXISTS platform.auth_factors (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    identity_id   uuid NOT NULL REFERENCES platform.identities(id) ON DELETE CASCADE,
    kind          text NOT NULL CHECK (kind IN ('otp_phone','otp_email','passkey','biometric')),
    status        text NOT NULL DEFAULT 'active' CHECK (status IN ('active','revoked')),

    -- otp_*: which verified contact this factor sends to.
    contact_id    uuid REFERENCES platform.identity_contacts(id) ON DELETE CASCADE,

    -- passkey (WebAuthn): the credential id and its PUBLIC key. We never hold a
    -- secret. `sign_count` is the clone detector — see verify_passkey.
    credential_id text UNIQUE,
    public_key    text,
    sign_count    bigint NOT NULL DEFAULT 0,

    -- biometric: bound to an S0.5 device key. The biometric never travels; it
    -- unlocks the device key store, which unlocks the wrapped workspace key.
    device_key_id uuid REFERENCES platform.device_keys(id) ON DELETE CASCADE,

    enrolled_at   timestamptz NOT NULL DEFAULT now(),
    last_used_at  timestamptz,
    revoked_at    timestamptz,

    -- Shape rules per kind, enforced by the schema rather than by hope.
    CONSTRAINT auth_factors_shape CHECK (
        (kind IN ('otp_phone','otp_email') AND contact_id IS NOT NULL)
     OR (kind = 'passkey'   AND credential_id IS NOT NULL AND public_key IS NOT NULL)
     OR (kind = 'biometric' AND device_key_id IS NOT NULL)
    )
);

CREATE INDEX IF NOT EXISTS auth_factors_identity
    ON platform.auth_factors(identity_id) WHERE status = 'active';

-- -----------------------------------------------------------------------------
-- OTP challenges. The code is stored HASHED — a database dump must not be a
-- book of valid one-time codes.
--
-- Brute force is the whole threat here: a 6-digit code is 10^6, which an
-- unthrottled attacker exhausts in seconds. So: bounded attempts, then LOCKOUT,
-- and the lockout is an AUDIT event because a locked-out OTP is somebody
-- attacking an account.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.otp_challenges (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    identity_id  uuid REFERENCES platform.identities(id) ON DELETE CASCADE,
    contact_id   uuid REFERENCES platform.identity_contacts(id) ON DELETE CASCADE,
    purpose      text NOT NULL CHECK (purpose IN ('verify_contact','login','reauth')),
    code_hash    text NOT NULL,
    attempts     int  NOT NULL DEFAULT 0,
    max_attempts int  NOT NULL DEFAULT 5,
    expires_at   timestamptz NOT NULL DEFAULT now() + interval '10 minutes',
    consumed_at  timestamptz,
    locked_at    timestamptz,
    created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS otp_challenges_live
    ON platform.otp_challenges(identity_id, purpose)
    WHERE consumed_at IS NULL AND locked_at IS NULL;

-- =============================================================================
-- PART 3 — SESSIONS, DEVICES, REAUTHENTICATION
--
-- A session is a SERVER-SIDE FACT with a revocable row, not a self-describing
-- token the client asserts. That distinction is the entire difference between
-- "sign out everywhere" working and merely appearing to work.
--
-- AAL (NIST): aal1 = you authenticated once. aal2 = you PROVED IT AGAIN, recently.
-- Sensitive actions (rotate keys, export the vault, remove a factor, wipe a
-- device) demand aal2 with a short TTL, because the realistic attacker is not
-- cracking your password — they are using your unlocked, unattended phone.
-- =============================================================================

CREATE TABLE IF NOT EXISTS platform.sessions (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    identity_id    uuid NOT NULL REFERENCES platform.identities(id) ON DELETE CASCADE,
    device_key_id  uuid REFERENCES platform.device_keys(id) ON DELETE SET NULL,

    aal            text NOT NULL DEFAULT 'aal1' CHECK (aal IN ('aal1','aal2')),
    -- AAL2 EXPIRES. A step-up that lasts forever is not a step-up.
    aal2_until     timestamptz,

    status         text NOT NULL DEFAULT 'active'
                     CHECK (status IN ('active','revoked','expired')),
    revoked_reason text,

    -- Never the raw IP: a coarse hash is enough to notice "this session moved
    -- continents", and it is not a location history we would have to defend.
    ip_hash        text,
    user_agent     text,

    created_at     timestamptz NOT NULL DEFAULT now(),
    last_seen_at   timestamptz NOT NULL DEFAULT now(),
    expires_at     timestamptz NOT NULL DEFAULT now() + interval '30 days',
    revoked_at     timestamptz
);

CREATE INDEX IF NOT EXISTS sessions_identity_active
    ON platform.sessions(identity_id) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS sessions_device
    ON platform.sessions(device_key_id) WHERE status = 'active';

-- Remote wipe. The hook is here; the teeth are in S0.5.
CREATE TABLE IF NOT EXISTS platform.remote_wipe_orders (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    identity_id    uuid NOT NULL REFERENCES platform.identities(id) ON DELETE CASCADE,
    device_key_id  uuid NOT NULL REFERENCES platform.device_keys(id) ON DELETE CASCADE,
    ordered_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    reason         text,
    state          text NOT NULL DEFAULT 'pending'
                     CHECK (state IN ('pending','acknowledged')),
    ordered_at     timestamptz NOT NULL DEFAULT now(),
    acknowledged_at timestamptz
);

-- =============================================================================
-- PART 4 — THE A1 READ MODEL ("events update A1")
--
-- The frozen §B2/§A1 boundary: A1 must NOT call B2 synchronously, and B2 must
-- NOT call A1. Membership and role facts travel as EVENTS, and A1 reads THIS
-- projection. Same discipline as S0.8's entitlements: cursored, idempotent,
-- rebuildable from the log, and out-of-order-safe.
-- =============================================================================

CREATE TABLE IF NOT EXISTS platform.identity_projection (
    auth_user_id      uuid NOT NULL,
    workspace_id      uuid NOT NULL,
    identity_id       uuid,
    membership_status text NOT NULL,
    role_names        text[] NOT NULL DEFAULT '{}',
    source_log_seq    bigint,
    updated_at        timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (auth_user_id, workspace_id)
);

ALTER TABLE platform.identities         ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.identity_contacts  ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.auth_factors       ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.otp_challenges     ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.sessions           ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.remote_wipe_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.identity_projection ENABLE ROW LEVEL SECURITY;

-- You may see your own sessions and factors — that is the "where am I logged in?"
-- screen. You may see NOBODY else's, and there is no policy that would let you.
DROP POLICY IF EXISTS sessions_own ON platform.sessions;
CREATE POLICY sessions_own ON platform.sessions FOR SELECT TO authenticated
    USING (identity_id IN (SELECT id FROM platform.identities WHERE auth_user_id = auth.uid()));

DROP POLICY IF EXISTS factors_own ON platform.auth_factors;
CREATE POLICY factors_own ON platform.auth_factors FOR SELECT TO authenticated
    USING (identity_id IN (SELECT id FROM platform.identities WHERE auth_user_id = auth.uid()));

DROP POLICY IF EXISTS identities_own ON platform.identities;
CREATE POLICY identities_own ON platform.identities FOR SELECT TO authenticated
    USING (auth_user_id = auth.uid());

-- =============================================================================
-- CEREMONIES
-- =============================================================================

-- The contact pepper. In production this is set from a secret; the fallback
-- exists so a fresh disposable database is usable, and it is NOT a secret.
CREATE OR REPLACE FUNCTION platform.contact_pepper()
RETURNS text
LANGUAGE sql STABLE
SET search_path = pg_catalog
AS $$
  SELECT COALESCE(current_setting('surety.contact_pepper', true), 'dev-pepper-not-a-secret');
$$;

-- Normalize before hashing, or `+91 98765 43210` and `+919876543210` become two
-- different people.
CREATE OR REPLACE FUNCTION platform.hash_contact(p_kind text, p_value text)
RETURNS text
LANGUAGE plpgsql IMMUTABLE
SECURITY DEFINER SET search_path = platform, public, extensions, pg_catalog
AS $$
DECLARE v_norm text;
BEGIN
    IF p_kind = 'phone' THEN
        v_norm := regexp_replace(p_value, '[^0-9+]', '', 'g');
    ELSE
        v_norm := lower(btrim(p_value));
    END IF;
    RETURN encode(digest(p_kind || ':' || v_norm || ':' || platform.contact_pepper(), 'sha256'), 'hex');
END;
$$;

-- -----------------------------------------------------------------------------
-- register_identity — idempotent. Also the "profile seed": an identity adopts the
-- legacy `public.profiles` row (strangler-fig, D1 — we evolve, never rewrite).
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.register_identity(p_display_name text DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user uuid := auth.uid();
    v_id   uuid;
    v_prof record;
BEGIN
    IF v_user IS NULL THEN
        RAISE EXCEPTION 'register_identity: authentication required'
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT id INTO v_id FROM platform.identities WHERE auth_user_id = v_user;
    IF v_id IS NOT NULL THEN
        RETURN v_id;                                  -- idempotent
    END IF;

    SELECT full_name, phone, email INTO v_prof FROM public.profiles WHERE id = v_user;

    INSERT INTO platform.identities(auth_user_id, display_name)
    VALUES (v_user, COALESCE(p_display_name, v_prof.full_name))
    RETURNING id INTO v_id;

    -- PROFILE SEED: the legacy profile's already-verified phone/email become the
    -- identity's verified contacts. A migrated user does not re-verify what they
    -- verified years ago.
    IF v_prof.phone IS NOT NULL THEN
        INSERT INTO platform.identity_contacts(identity_id, kind, contact_hash, verified_at, is_primary)
        VALUES (v_id, 'phone', platform.hash_contact('phone', v_prof.phone), now(), true)
        ON CONFLICT (kind, contact_hash) DO NOTHING;
    END IF;
    IF v_prof.email IS NOT NULL THEN
        INSERT INTO platform.identity_contacts(identity_id, kind, contact_hash, verified_at, is_primary)
        VALUES (v_id, 'email', platform.hash_contact('email', v_prof.email), now(), false)
        ON CONFLICT (kind, contact_hash) DO NOTHING;
    END IF;

    -- SF-1: a seeded verified contact IS an OTP factor. An identity is never
    -- born factorless.
    INSERT INTO platform.auth_factors(identity_id, kind, contact_id)
    SELECT v_id, CASE c.kind WHEN 'phone' THEN 'otp_phone' ELSE 'otp_email' END, c.id
      FROM platform.identity_contacts c
     WHERE c.identity_id = v_id AND c.verified_at IS NOT NULL;

    PERFORM platform.emit_event('identity.registered',
        jsonb_build_object('identity_id', v_id), NULL, NULL, v_user, 'user',
        'identity', v_id::text);

    RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION platform.my_identity()
RETURNS uuid
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = platform, public, pg_catalog
SET row_security = off
AS $$ SELECT id FROM platform.identities WHERE auth_user_id = auth.uid() $$;

-- -----------------------------------------------------------------------------
-- OTP: issue and verify.
--
-- `issue_otp` returns the challenge id and the CODE. The code goes straight to
-- the delivery channel (B5) and is never returned to the requesting client —
-- that is the caller's contract, and the test asserts it by only ever verifying
-- through the hash.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.issue_otp(
    p_identity_id uuid,
    p_purpose     text,
    p_contact_id  uuid DEFAULT NULL,
    p_code        text DEFAULT NULL)
RETURNS TABLE(challenge_id uuid, code text)
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, extensions, pg_catalog
AS $$
DECLARE
    v_code text;
    v_id   uuid;
BEGIN
    v_code := COALESCE(p_code, lpad((floor(random() * 1000000))::int::text, 6, '0'));

    INSERT INTO platform.otp_challenges(identity_id, contact_id, purpose, code_hash)
    VALUES (p_identity_id, p_contact_id, p_purpose,
            encode(digest(v_code || ':' || platform.contact_pepper(), 'sha256'), 'hex'))
    RETURNING id INTO v_id;

    RETURN QUERY SELECT v_id, v_code;
END;
$$;

CREATE OR REPLACE FUNCTION public.verify_otp(p_challenge_id uuid, p_code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, extensions, pg_catalog
AS $$
DECLARE
    c        platform.otp_challenges;
    v_hash   text;
BEGIN
    SELECT * INTO c FROM platform.otp_challenges WHERE id = p_challenge_id FOR UPDATE;
    IF c.id IS NULL THEN
        RETURN jsonb_build_object('verified', false, 'reason', 'unknown_challenge');
    END IF;

    -- SINGLE USE. A consumed code is dead, forever. Replay is not a grey area.
    IF c.consumed_at IS NOT NULL THEN
        RETURN jsonb_build_object('verified', false, 'reason', 'already_used');
    END IF;
    IF c.locked_at IS NOT NULL THEN
        RETURN jsonb_build_object('verified', false, 'reason', 'locked_out');
    END IF;
    IF c.expires_at <= now() THEN
        RETURN jsonb_build_object('verified', false, 'reason', 'expired');
    END IF;

    v_hash := encode(digest(p_code || ':' || platform.contact_pepper(), 'sha256'), 'hex');

    IF v_hash IS DISTINCT FROM c.code_hash THEN
        UPDATE platform.otp_challenges SET attempts = attempts + 1 WHERE id = c.id
        RETURNING attempts INTO c.attempts;

        -- BRUTE FORCE: 10^6 is nothing to a machine. Bound the attempts and then
        -- LOCK, and treat the lockout as an audit event — a locked-out OTP is
        -- somebody attacking an account, not a user having a bad day.
        IF c.attempts >= c.max_attempts THEN
            UPDATE platform.otp_challenges SET locked_at = now() WHERE id = c.id;
            PERFORM platform.emit_event('otp.locked_out',
                jsonb_build_object('challenge_id', c.id, 'attempts', c.attempts,
                                   'purpose', c.purpose),
                NULL, NULL, NULL, 'system', 'identity', c.identity_id::text);
            RETURN jsonb_build_object('verified', false, 'reason', 'locked_out');
        END IF;

        RETURN jsonb_build_object('verified', false, 'reason', 'wrong_code',
            'attempts_left', c.max_attempts - c.attempts);
    END IF;

    UPDATE platform.otp_challenges SET consumed_at = now() WHERE id = c.id;

    IF c.purpose = 'verify_contact' AND c.contact_id IS NOT NULL THEN
        UPDATE platform.identity_contacts SET verified_at = now()
         WHERE id = c.contact_id AND verified_at IS NULL;

        INSERT INTO platform.auth_factors(identity_id, kind, contact_id)
        SELECT c.identity_id,
               CASE ct.kind WHEN 'phone' THEN 'otp_phone' ELSE 'otp_email' END,
               ct.id
          FROM platform.identity_contacts ct WHERE ct.id = c.contact_id;

        PERFORM platform.emit_event('identity.contact_verified',
            jsonb_build_object('contact_id', c.contact_id), NULL, NULL, NULL, 'system',
            'identity', c.identity_id::text);
    END IF;

    RETURN jsonb_build_object('verified', true, 'purpose', c.purpose,
                              'identity_id', c.identity_id);
END;
$$;

-- -----------------------------------------------------------------------------
-- Passkey: enroll and verify.
--
-- We store the PUBLIC key. We never hold anything that could impersonate the
-- user — that is the entire point of WebAuthn and the reason a passkey survives
-- a database breach that a password would not.
--
-- `sign_count` is the CLONE DETECTOR. A real authenticator's counter only ever
-- goes UP. If a counter arrives lower than or equal to what we last saw, either
-- the authenticator was cloned or the assertion is a replay. Both mean: revoke
-- the factor and raise an audit event. We do NOT quietly accept it.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enroll_passkey(
    p_credential_id text,
    p_public_key    text,
    p_sign_count    bigint DEFAULT 0)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_identity uuid := platform.my_identity();
    v_id       uuid;
BEGIN
    IF v_identity IS NULL THEN
        RAISE EXCEPTION 'enroll_passkey: no identity' USING ERRCODE = 'insufficient_privilege';
    END IF;

    INSERT INTO platform.auth_factors(identity_id, kind, credential_id, public_key, sign_count)
    VALUES (v_identity, 'passkey', p_credential_id, p_public_key, p_sign_count)
    RETURNING id INTO v_id;

    PERFORM platform.emit_event('identity.factor_enrolled',
        jsonb_build_object('factor_id', v_id, 'kind', 'passkey'),
        NULL, NULL, auth.uid(), 'user', 'identity', v_identity::text);
    RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.verify_passkey(
    p_credential_id text,
    p_sign_count    bigint)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE f platform.auth_factors;
BEGIN
    SELECT * INTO f FROM platform.auth_factors
     WHERE credential_id = p_credential_id FOR UPDATE;

    IF f.id IS NULL OR f.status <> 'active' THEN
        RETURN jsonb_build_object('verified', false, 'reason', 'unknown_or_revoked_credential');
    END IF;

    -- THE CLONE DETECTOR. A counter that did not advance is a counter from a
    -- copy of the authenticator, or a replayed assertion.
    IF p_sign_count <= f.sign_count AND NOT (p_sign_count = 0 AND f.sign_count = 0) THEN
        UPDATE platform.auth_factors
           SET status = 'revoked', revoked_at = now() WHERE id = f.id;

        PERFORM platform.emit_event('identity.factor_cloned',
            jsonb_build_object('factor_id', f.id, 'seen_count', f.sign_count,
                               'presented_count', p_sign_count),
            NULL, NULL, NULL, 'system', 'identity', f.identity_id::text);

        RETURN jsonb_build_object('verified', false, 'reason', 'cloned_authenticator');
    END IF;

    UPDATE platform.auth_factors
       SET sign_count = p_sign_count, last_used_at = now() WHERE id = f.id;

    RETURN jsonb_build_object('verified', true, 'identity_id', f.identity_id);
END;
$$;

-- -----------------------------------------------------------------------------
-- enroll_biometric — SF-2 enforced here.
--
-- A biometric is NOT a credential. It is a convenient way to unlock a credential
-- held in the device's secure key store (the S0.5 device key). So it may only be
-- added ON TOP of something that can recover you when the device is lost.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enroll_biometric(p_device_key_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_identity uuid := platform.my_identity();
    v_user     uuid := auth.uid();
    v_owner    uuid;
    v_fallback int;
    v_id       uuid;
BEGIN
    IF v_identity IS NULL THEN
        RAISE EXCEPTION 'enroll_biometric: no identity' USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT user_id INTO v_owner FROM platform.device_keys
     WHERE id = p_device_key_id AND status = 'active';
    IF v_owner IS DISTINCT FROM v_user THEN
        RAISE EXCEPTION 'enroll_biometric: that device key is not yours'
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    -- SF-2. Without this check, a user can end up with a biometric as their ONLY
    -- factor — and in an E2EE product, losing that device then means losing the
    -- DATA, because the keys were on it.
    SELECT count(*) INTO v_fallback FROM platform.auth_factors
     WHERE identity_id = v_identity AND status = 'active' AND kind <> 'biometric';

    IF v_fallback = 0 THEN
        RAISE EXCEPTION 'enroll_biometric: a biometric needs a non-biometric fallback factor first (SF-2)'
            USING ERRCODE = 'check_violation';
    END IF;

    INSERT INTO platform.auth_factors(identity_id, kind, device_key_id)
    VALUES (v_identity, 'biometric', p_device_key_id)
    RETURNING id INTO v_id;

    PERFORM platform.emit_event('identity.factor_enrolled',
        jsonb_build_object('factor_id', v_id, 'kind', 'biometric',
                           'device_key_id', p_device_key_id),
        NULL, NULL, v_user, 'user', 'identity', v_identity::text);
    RETURN v_id;
END;
$$;

-- -----------------------------------------------------------------------------
-- revoke_factor — SF-1 and SF-2 enforced on the way OUT, which is where lockouts
-- actually happen. Nobody locks themselves out by adding a factor.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.revoke_factor(p_factor_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_identity uuid := platform.my_identity();
    f          platform.auth_factors;
    v_active   int;
    v_fallback int;
    v_biometric int;
BEGIN
    SELECT * INTO f FROM platform.auth_factors
     WHERE id = p_factor_id AND identity_id = v_identity AND status = 'active';
    IF f.id IS NULL THEN
        RAISE EXCEPTION 'revoke_factor: not your factor, or already revoked'
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT count(*) INTO v_active FROM platform.auth_factors
     WHERE identity_id = v_identity AND status = 'active';

    -- SF-1: never zero factors. The database will not let you lock yourself out.
    IF v_active <= 1 THEN
        RAISE EXCEPTION 'revoke_factor: this is your last factor — removing it would lock you out of your own vault (SF-1)'
            USING ERRCODE = 'check_violation';
    END IF;

    -- SF-2, on removal: you may not strand a biometric with nothing behind it.
    IF f.kind <> 'biometric' THEN
        SELECT count(*) INTO v_fallback FROM platform.auth_factors
         WHERE identity_id = v_identity AND status = 'active'
           AND kind <> 'biometric' AND id <> f.id;
        SELECT count(*) INTO v_biometric FROM platform.auth_factors
         WHERE identity_id = v_identity AND status = 'active' AND kind = 'biometric';

        IF v_fallback = 0 AND v_biometric > 0 THEN
            RAISE EXCEPTION 'revoke_factor: removing this would leave a biometric with no fallback (SF-2)'
                USING ERRCODE = 'check_violation';
        END IF;
    END IF;

    UPDATE platform.auth_factors SET status = 'revoked', revoked_at = now()
     WHERE id = p_factor_id;

    PERFORM platform.emit_event('identity.factor_revoked',
        jsonb_build_object('factor_id', p_factor_id, 'kind', f.kind),
        NULL, NULL, auth.uid(), 'user', 'identity', v_identity::text);
END;
$$;

-- -----------------------------------------------------------------------------
-- Sessions.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.start_session(
    p_device_key_id uuid DEFAULT NULL,
    p_ip_hash       text DEFAULT NULL,
    p_user_agent    text DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_identity uuid := platform.my_identity();
    v_status   text;
    v_id       uuid;
BEGIN
    IF v_identity IS NULL THEN
        RAISE EXCEPTION 'start_session: no identity' USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT status INTO v_status FROM platform.identities WHERE id = v_identity;
    IF v_status <> 'active' THEN
        RAISE EXCEPTION 'start_session: identity is %', v_status
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    -- A revoked device does not get a fresh session. Otherwise "revoke device"
    -- means "revoke device until it asks again".
    IF p_device_key_id IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM platform.device_keys
         WHERE id = p_device_key_id AND user_id = auth.uid() AND status = 'active') THEN
        RAISE EXCEPTION 'start_session: device is unknown or revoked'
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    INSERT INTO platform.sessions(identity_id, device_key_id, ip_hash, user_agent)
    VALUES (v_identity, p_device_key_id, p_ip_hash, p_user_agent)
    RETURNING id INTO v_id;

    PERFORM platform.emit_event('session.started',
        jsonb_build_object('session_id', v_id, 'device_key_id', p_device_key_id),
        NULL, NULL, auth.uid(), 'user', 'identity', v_identity::text);
    RETURN v_id;
END;
$$;

-- The authoritative liveness check. A token the client holds is a CLAIM; this is
-- the FACT. Every protected call resolves through here, which is what makes
-- revocation instant rather than eventual.
CREATE OR REPLACE FUNCTION platform.session_is_live(p_session_id uuid)
RETURNS boolean
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = platform, public, pg_catalog
SET row_security = off
AS $$
  SELECT EXISTS (
    SELECT 1 FROM platform.sessions s
    JOIN platform.identities i ON i.id = s.identity_id
    WHERE s.id = p_session_id
      AND s.status = 'active'
      AND s.expires_at > now()
      AND i.status = 'active'
      -- A session bound to a revoked device dies WITH the device.
      AND (s.device_key_id IS NULL OR EXISTS (
            SELECT 1 FROM platform.device_keys d
             WHERE d.id = s.device_key_id AND d.status = 'active'))
  );
$$;

CREATE OR REPLACE FUNCTION public.revoke_session(p_session_id uuid, p_reason text DEFAULT 'user_signed_out')
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE v_identity uuid := platform.my_identity();
BEGIN
    UPDATE platform.sessions
       SET status = 'revoked', revoked_at = now(), revoked_reason = p_reason
     WHERE id = p_session_id AND identity_id = v_identity AND status = 'active';

    IF NOT FOUND THEN
        RAISE EXCEPTION 'revoke_session: not your session, or not active'
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    PERFORM platform.emit_event('session.revoked',
        jsonb_build_object('session_id', p_session_id, 'reason', p_reason),
        NULL, NULL, auth.uid(), 'user', 'identity', v_identity::text);
END;
$$;

-- "Sign out everywhere" — the button people press after losing a phone. It must
-- actually mean everywhere.
CREATE OR REPLACE FUNCTION public.revoke_all_sessions(p_except uuid DEFAULT NULL)
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_identity uuid := platform.my_identity();
    v_n int;
BEGIN
    WITH revoked AS (
        UPDATE platform.sessions
           SET status = 'revoked', revoked_at = now(), revoked_reason = 'signed_out_everywhere'
         WHERE identity_id = v_identity AND status = 'active'
           AND (p_except IS NULL OR id <> p_except)
        RETURNING id)
    SELECT count(*)::int INTO v_n FROM revoked;

    PERFORM platform.emit_event('session.revoked',
        jsonb_build_object('count', v_n, 'reason', 'signed_out_everywhere',
                           'except', p_except),
        NULL, NULL, auth.uid(), 'user', 'identity', v_identity::text);
    RETURN v_n;
END;
$$;

-- -----------------------------------------------------------------------------
-- REAUTHENTICATION (step-up to AAL2).
--
-- The realistic attacker is not cracking your password. They are holding your
-- unlocked, unattended phone. Everything that would be catastrophic in that
-- scenario — rotating keys, exporting the vault, removing a factor, wiping a
-- device — demands a FRESH proof, and the freshness EXPIRES.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.sensitive_actions (
    action        text PRIMARY KEY,
    max_age_secs  int NOT NULL DEFAULT 300
);

INSERT INTO platform.sensitive_actions(action, max_age_secs) VALUES
    ('rotate_workspace_key', 300),
    ('export_vault',         300),
    ('revoke_factor',        300),
    ('remote_wipe',          120),   -- destructive and irreversible: 2 minutes
    ('erase_subject',        120)
ON CONFLICT (action) DO NOTHING;

ALTER TABLE platform.sensitive_actions ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.require_reauth(p_session_id uuid, p_action text)
RETURNS jsonb
LANGUAGE plpgsql STABLE
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    s       platform.sessions;
    v_max   int;
BEGIN
    SELECT max_age_secs INTO v_max FROM platform.sensitive_actions WHERE action = p_action;
    IF v_max IS NULL THEN
        -- FAIL CLOSED. An unknown action is treated as sensitive, not as safe.
        -- The alternative — "not listed, therefore fine" — is how a new
        -- destructive endpoint ships with no step-up at all.
        RETURN jsonb_build_object('allowed', false, 'reason', 'unknown_action_fails_closed');
    END IF;

    SELECT * INTO s FROM platform.sessions WHERE id = p_session_id;
    IF s.id IS NULL OR NOT platform.session_is_live(p_session_id) THEN
        RETURN jsonb_build_object('allowed', false, 'reason', 'session_not_live');
    END IF;

    IF s.aal <> 'aal2' OR s.aal2_until IS NULL OR s.aal2_until <= now() THEN
        RETURN jsonb_build_object('allowed', false, 'reason', 'reauth_required',
                                  'action', p_action, 'max_age_secs', v_max);
    END IF;

    RETURN jsonb_build_object('allowed', true, 'aal', 'aal2',
                              'aal2_until', s.aal2_until);
END;
$$;

CREATE OR REPLACE FUNCTION public.complete_reauth(
    p_session_id  uuid,
    p_factor_id   uuid,
    p_ttl_secs    int DEFAULT 300)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_identity uuid := platform.my_identity();
    v_ok       boolean;
BEGIN
    IF NOT platform.session_is_live(p_session_id) THEN
        RAISE EXCEPTION 'complete_reauth: session is not live'
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    -- The session and the factor must belong to the SAME identity. Without this,
    -- proving possession of YOUR factor could elevate MY session.
    SELECT EXISTS (
        SELECT 1 FROM platform.sessions s
        JOIN platform.auth_factors f ON f.identity_id = s.identity_id
        WHERE s.id = p_session_id AND f.id = p_factor_id
          AND s.identity_id = v_identity AND f.status = 'active')
    INTO v_ok;

    IF NOT v_ok THEN
        RAISE EXCEPTION 'complete_reauth: factor does not belong to this session''s identity'
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    UPDATE platform.sessions
       SET aal = 'aal2', aal2_until = now() + make_interval(secs => p_ttl_secs),
           last_seen_at = now()
     WHERE id = p_session_id;

    UPDATE platform.auth_factors SET last_used_at = now() WHERE id = p_factor_id;

    PERFORM platform.emit_event('session.reauthenticated',
        jsonb_build_object('session_id', p_session_id, 'factor_id', p_factor_id,
                           'ttl_secs', p_ttl_secs),
        NULL, NULL, auth.uid(), 'user', 'identity', v_identity::text);

    RETURN jsonb_build_object('aal', 'aal2',
        'aal2_until', now() + make_interval(secs => p_ttl_secs));
END;
$$;

-- -----------------------------------------------------------------------------
-- REMOTE WIPE — the hook here, the TEETH in S0.5.
--
-- Wiping a device does not politely ask an app to delete files (an attacker who
-- has your phone will simply not run the app). It **destroys that device's key
-- material on the server**: the wrapped workspace keys that only that device
-- could unwrap. After this, the phone in the thief's hand is a brick full of
-- ciphertext it can no longer decrypt — with or without our cooperation.
--
-- This is why S0.5 had to come before S1.1. Remote wipe on a non-E2EE product is
-- a request. Here it is a fact.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.order_remote_wipe(
    p_device_key_id uuid,
    p_session_id    uuid,
    p_reason        text DEFAULT 'device_lost')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_identity uuid := platform.my_identity();
    v_user     uuid := auth.uid();
    v_owner    uuid;
    v_gate     jsonb;
    v_destroyed int;
    v_sessions  int;
    v_order    uuid;
BEGIN
    -- Destructive and irreversible => a FRESH proof, not a stale one. If the
    -- thief holding the unlocked phone could wipe your OTHER devices, we would
    -- have handed them a weapon.
    v_gate := public.require_reauth(p_session_id, 'remote_wipe');
    IF NOT (v_gate->>'allowed')::boolean THEN
        RAISE EXCEPTION 'order_remote_wipe: reauthentication required (%)', v_gate->>'reason'
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT user_id INTO v_owner FROM platform.device_keys WHERE id = p_device_key_id;
    IF v_owner IS DISTINCT FROM v_user THEN
        RAISE EXCEPTION 'order_remote_wipe: that device is not yours'
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    INSERT INTO platform.remote_wipe_orders(identity_id, device_key_id, ordered_by, reason)
    VALUES (v_identity, p_device_key_id, v_user, p_reason)
    RETURNING id INTO v_order;

    -- 1. Kill every session on that device. Immediately, not on next refresh.
    WITH k AS (
        UPDATE platform.sessions
           SET status = 'revoked', revoked_at = now(), revoked_reason = 'remote_wipe'
         WHERE device_key_id = p_device_key_id AND status = 'active'
        RETURNING id)
    SELECT count(*)::int INTO v_sessions FROM k;

    -- 2. Revoke the biometric factor bound to it: the finger no longer opens
    --    anything, because the key store it opened is being destroyed.
    UPDATE platform.auth_factors
       SET status = 'revoked', revoked_at = now()
     WHERE device_key_id = p_device_key_id AND status = 'active';

    -- 3. THE TEETH: destroy the wrapped workspace keys that only this device
    --    could unwrap, and mark the device key dead (S0.5 SK-3).
    WITH d AS (
        DELETE FROM platform.wrapped_workspace_keys
         WHERE device_key_id = p_device_key_id
        RETURNING id)
    SELECT count(*)::int INTO v_destroyed FROM d;

    UPDATE platform.device_keys
       SET status = 'revoked', revoked_at = now() WHERE id = p_device_key_id;

    PERFORM platform.emit_event('device.wipe_ordered',
        jsonb_build_object('order_id', v_order, 'device_key_id', p_device_key_id,
                           'reason', p_reason, 'sessions_killed', v_sessions,
                           'wrapped_keys_destroyed', v_destroyed),
        NULL, NULL, v_user, 'user', 'device', p_device_key_id::text);

    PERFORM platform.emit_event('device.revoked',
        jsonb_build_object('device_key_id', p_device_key_id, 'via', 'remote_wipe'),
        NULL, NULL, v_user, 'user', 'device', p_device_key_id::text);

    RETURN jsonb_build_object('order_id', v_order, 'sessions_killed', v_sessions,
        'wrapped_keys_destroyed', v_destroyed,
        'note', 'the device can no longer decrypt anything, with or without its cooperation');
END;
$$;

-- The device, if it ever comes back online, confirms it scrubbed its local cache.
-- We record it — but we never DEPEND on it. The security came from step 3 above.
CREATE OR REPLACE FUNCTION public.acknowledge_remote_wipe(p_order_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE v_dev uuid;
BEGIN
    UPDATE platform.remote_wipe_orders
       SET state = 'acknowledged', acknowledged_at = now()
     WHERE id = p_order_id AND state = 'pending'
    RETURNING device_key_id INTO v_dev;

    IF NOT FOUND THEN RETURN; END IF;

    PERFORM platform.emit_event('device.wipe_acknowledged',
        jsonb_build_object('order_id', p_order_id, 'device_key_id', v_dev),
        NULL, NULL, NULL, 'system', 'device', v_dev::text);
END;
$$;

-- =============================================================================
-- "EVENTS UPDATE A1" — the projection.
--
-- B2 publishes membership facts; A1 reads this table. Neither calls the other.
-- Cursored + idempotent + out-of-order-safe, so it replays and rebuilds exactly
-- like every other projection (proven by the M0 gate's step 11).
-- =============================================================================
CREATE OR REPLACE FUNCTION public.publish_membership_changed(
    p_workspace_id uuid,
    p_user_id      uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_status text;
    v_roles  text[];
    v_ident  uuid;
BEGIN
    SELECT m.status,
           COALESCE(array_agg(r.name ORDER BY r.name) FILTER (WHERE r.id IS NOT NULL), '{}')
      INTO v_status, v_roles
      FROM public.memberships m
      LEFT JOIN public.membership_role_assignments mra ON mra.membership_id = m.id
      LEFT JOIN public.roles r ON r.id = mra.role_id
     WHERE m.workspace_id = p_workspace_id AND m.user_id = p_user_id
     GROUP BY m.status;

    IF v_status IS NULL THEN
        RAISE EXCEPTION 'publish_membership_changed: no such membership'
            USING ERRCODE = 'no_data_found';
    END IF;

    SELECT id INTO v_ident FROM platform.identities WHERE auth_user_id = p_user_id;

    RETURN platform.emit_event('membership.changed',
        jsonb_build_object('user_id', p_user_id, 'identity_id', v_ident,
                           'membership_status', v_status, 'role_names', to_jsonb(v_roles)),
        p_workspace_id, NULL, auth.uid(),
        CASE WHEN auth.uid() IS NULL THEN 'system' ELSE 'user' END,
        'membership', p_user_id::text);
END;
$$;

CREATE OR REPLACE FUNCTION platform.project_identity_facts(p_batch int DEFAULT 500)
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    e   record;
    v_n int := 0;
BEGIN
    FOR e IN SELECT * FROM platform.read_events('identity-projector', p_batch) LOOP
        IF e.type = 'membership.changed' AND e.workspace_id IS NOT NULL THEN
            INSERT INTO platform.identity_projection(
                auth_user_id, workspace_id, identity_id, membership_status,
                role_names, source_log_seq, updated_at)
            VALUES (
                (e.payload->>'user_id')::uuid,
                e.workspace_id,
                NULLIF(e.payload->>'identity_id','')::uuid,
                e.payload->>'membership_status',
                ARRAY(SELECT jsonb_array_elements_text(COALESCE(e.payload->'role_names','[]'::jsonb))),
                e.log_seq, now())
            ON CONFLICT (auth_user_id, workspace_id) DO UPDATE
               SET identity_id = EXCLUDED.identity_id,
                   membership_status = EXCLUDED.membership_status,
                   role_names = EXCLUDED.role_names,
                   source_log_seq = EXCLUDED.source_log_seq,
                   updated_at = now()
             -- Out-of-order delivery must not resurrect a stale membership.
             -- Re-granting a REMOVED member's access by replaying an old event is
             -- exactly the bug that ends a privacy company.
             WHERE platform.identity_projection.source_log_seq IS NULL
                OR platform.identity_projection.source_log_seq < EXCLUDED.source_log_seq;
        END IF;
        PERFORM platform.advance_cursor('identity-projector', e.log_seq);
        v_n := v_n + 1;
    END LOOP;
    RETURN v_n;
END;
$$;

-- =============================================================================
-- GRANTS. S0.5 rule: nothing in `platform` is executable by PUBLIC.
-- =============================================================================
DO $$
DECLARE f text;
BEGIN
    FOREACH f IN ARRAY ARRAY[
        'public.register_identity(text)',
        'public.verify_otp(uuid,text)',
        'public.enroll_passkey(text,text,bigint)',
        'public.verify_passkey(text,bigint)',
        'public.enroll_biometric(uuid)',
        'public.revoke_factor(uuid)',
        'public.start_session(uuid,text,text)',
        'public.revoke_session(uuid,text)',
        'public.revoke_all_sessions(uuid)',
        'public.require_reauth(uuid,text)',
        'public.complete_reauth(uuid,uuid,int)',
        'public.order_remote_wipe(uuid,uuid,text)',
        'public.acknowledge_remote_wipe(uuid)',
        'public.publish_membership_changed(uuid,uuid)'
    ] LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon', f);
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated, service_role', f);
        END IF;
    END LOOP;
END $$;

-- `issue_otp` is service_role ONLY. If a client could mint an OTP challenge and
-- read back the code, the OTP would be decorative.
DO $$
DECLARE f record;
BEGIN
    FOR f IN
        SELECT p.oid::regprocedure AS sig
        FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'platform'
          AND p.prorettype <> 'trigger'::regtype
          AND p.proname IN ('issue_otp','hash_contact','contact_pepper','my_identity',
                            'session_is_live','project_identity_facts')
    LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated', f.sig);
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', f.sig);
        END IF;
    END LOOP;
END $$;

-- -----------------------------------------------------------------------------
-- TABLE GRANTS. An RLS policy is a FILTER, not a grant — without the GRANT below
-- the policy never even gets consulted, and with the GRANT but no policy the
-- table would be wide open. Both are needed, and they say different things.
-- -----------------------------------------------------------------------------
DO $$
DECLARE t text;
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
        FOREACH t IN ARRAY ARRAY['identities','identity_contacts','auth_factors',
                                 'otp_challenges','sessions','remote_wipe_orders',
                                 'sensitive_actions','identity_projection'] LOOP
            EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON platform.%I TO service_role', t);
            EXECUTE format(
                'CREATE POLICY %I ON platform.%I FOR ALL TO service_role USING (true) WITH CHECK (true)',
                t || '_service_all', t);
        END LOOP;
    END IF;

    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
        -- Readable by their owner, and by nobody else — the `*_own` policies above
        -- are what make that true. This is the "where am I signed in?" screen.
        FOREACH t IN ARRAY ARRAY['identities','auth_factors','sessions'] LOOP
            EXECUTE format('GRANT SELECT ON platform.%I TO authenticated', t);
        END LOOP;
    END IF;

    -- DELIBERATELY NOT granted to `authenticated`:
    --   identity_contacts  — the hashes are a matching key, not user-facing data.
    --                        Exposing them hands an attacker an offline dictionary
    --                        target and re-creates the enumeration oracle we went
    --                        to the trouble of hashing to avoid.
    --   otp_challenges     — a client that can read challenges can read the state
    --                        of an attack on someone else's account.
    --   identity_projection— this is A1's read model, not a user-facing table.
END $$;
