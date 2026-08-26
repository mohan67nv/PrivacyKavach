-- =============================================================================
-- S1.1 — Identity + biometric security
--
-- Frozen exit criteria (§11.2), verbatim:
--   "OTP, passkey and biometric enrollment/unlock work with SECURE FALLBACK;
--    sessions/devices, reauthentication, revoke and remote-wipe hooks PASS ABUSE
--    TESTS; events update A1"
--
-- Checks 1-5   enrollment/unlock + the SECURE FALLBACK invariants (SF-1, SF-2)
-- Checks 6-14  THE ABUSE TESTS. Every one is an attack, not a happy path.
-- Check 15     events update A1 (the read model, projected — never a sync call)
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
    v_org   uuid := '11000000-0000-4000-8000-0000000000f1';
    v_ws    uuid := '11000000-0000-4000-8000-0000000000f2';
    -- Rahul owns the account. Mallory is the attacker: a real, separate,
    -- perfectly legitimate user of the platform, which is exactly what makes her
    -- dangerous. Most multi-tenant breaches are not outsiders.
    v_rahul   uuid := '11000000-0000-4000-8000-000000000001';
    v_mallory uuid := '11000000-0000-4000-8000-000000000002';
BEGIN
    INSERT INTO auth.users(instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES ('00000000-0000-0000-0000-000000000000', v_rahul,   'authenticated','authenticated','rahul.s11@test.local','{}','{}',now(),now()),
           ('00000000-0000-0000-0000-000000000000', v_mallory, 'authenticated','authenticated','mallory.s11@test.local','{}','{}',now(),now())
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.organizations(id, name) VALUES (v_org, 'S11 Org') ON CONFLICT DO NOTHING;
    INSERT INTO public.workspaces(id, organization_id, name, slug, is_default)
    VALUES (v_ws, v_org, 'S11 WS', 's11-ws', true) ON CONFLICT DO NOTHING;
    INSERT INTO public.memberships(workspace_id, user_id, status) VALUES
        (v_ws, v_rahul, 'active'), (v_ws, v_mallory, 'active')
    ON CONFLICT DO NOTHING;

    CREATE TEMP TABLE fx(k text PRIMARY KEY, v uuid) ON COMMIT DROP;
    INSERT INTO fx VALUES ('ws', v_ws), ('org', v_org),
                          ('rahul', v_rahul), ('mallory', v_mallory);
END $fix$;

GRANT SELECT ON fx TO authenticated;
CREATE OR REPLACE FUNCTION pg_temp.fx(k text) RETURNS uuid
LANGUAGE sql STABLE AS $$ SELECT v FROM fx WHERE fx.k = $1 $$;

-- ================================================= 1 — IDENTITY + PROFILE SEED ==
-- One identity, many workspaces (D6). Registration is idempotent, and it ADOPTS
-- the legacy profile: a migrated user does not re-verify the phone number they
-- verified years ago (strangler-fig, D1 — we evolve, we never rewrite).
DO $$
DECLARE v_id uuid; v_again uuid; v_contacts int; v_factors int;
BEGIN
    INSERT INTO public.profiles(id, tenant_id, phone, email, full_name, role)
    VALUES (pg_temp.fx('rahul'), NULL, '+91 98765 43210', 'Rahul@Example.COM', 'Rahul', 'solo_owner')
    ON CONFLICT (id) DO NOTHING;

    PERFORM pg_temp.as_user(pg_temp.fx('rahul'));
    v_id    := public.register_identity();
    v_again := public.register_identity();          -- idempotent
    PERFORM pg_temp.as_postgres();

    IF v_id IS DISTINCT FROM v_again THEN
        RAISE EXCEPTION 'FAIL 1: register_identity is not idempotent';
    END IF;

    SELECT count(*) INTO v_contacts FROM platform.identity_contacts
     WHERE identity_id = v_id AND verified_at IS NOT NULL;
    IF v_contacts <> 2 THEN
        RAISE EXCEPTION 'FAIL 1: the profile seed produced % verified contacts (expected 2)', v_contacts;
    END IF;

    -- SF-1 from birth: an identity is never factorless.
    SELECT count(*) INTO v_factors FROM platform.auth_factors
     WHERE identity_id = v_id AND status = 'active';
    IF v_factors < 1 THEN
        RAISE EXCEPTION 'FAIL 1: the identity was born with NO factors (SF-1)';
    END IF;
    RAISE NOTICE 'ok 1  IDENTITY + PROFILE SEED — idempotent; the legacy profile''s verified phone/email become contacts and OTP factors (SF-1 from birth)';
END $$;

-- ======================================== 2 — CONTACTS ARE HASHED, NEVER STORED ==
-- Invitation linking needs to answer "does this exact contact match?" — and
-- NOTHING more. Store the address and you have built an ENUMERATION ORACLE: ask
-- it about ten million addresses and it tells you who has a Surety account. For a
-- privacy product that is the whole ballgame. So we store a peppered hash: the
-- match still works, the oracle does not, and a stolen table reveals no addresses.
DO $$
DECLARE v_id uuid; v_h text; v_norm text; v_leak int;
BEGIN
    SELECT id INTO v_id FROM platform.identities WHERE auth_user_id = pg_temp.fx('rahul');

    -- A dumped table must contain no recoverable address.
    SELECT count(*) INTO v_leak FROM platform.identity_contacts
     WHERE identity_id = v_id
       AND (contact_hash ILIKE '%rahul%' OR contact_hash ILIKE '%98765%'
            OR contact_hash ILIKE '%@%');
    IF v_leak > 0 THEN
        RAISE EXCEPTION 'FAIL 2: a contact value is recoverable from the stored row';
    END IF;

    -- ...yet the exact-match lookup invitations need still works, and NORMALIZES:
    -- '+91 98765 43210' and '+919876543210' must be the same person.
    v_h    := platform.hash_contact('phone', '+91 98765 43210');
    v_norm := platform.hash_contact('phone', '+919876543210');
    IF v_h IS DISTINCT FROM v_norm THEN
        RAISE EXCEPTION 'FAIL 2: the same number in two formats hashed differently — invitations would create a SECOND identity';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM platform.identity_contacts
                    WHERE identity_id = v_id AND contact_hash = v_h) THEN
        RAISE EXCEPTION 'FAIL 2: the exact-match lookup does not find the seeded contact';
    END IF;

    -- Email normalizes case, too.
    IF platform.hash_contact('email','Rahul@Example.COM')
       IS DISTINCT FROM platform.hash_contact('email','rahul@example.com') THEN
        RAISE EXCEPTION 'FAIL 2: email hashing is case-sensitive';
    END IF;

    RAISE NOTICE 'ok 2  CONTACTS ARE HASHED — no address is recoverable from a dumped row, yet exact-match linking still works and normalizes (no enumeration oracle)';
END $$;

-- ============================================== 3 — OTP: SINGLE-USE AND HASHED ==
DO $$
DECLARE v_id uuid; ch uuid; code text; r jsonb; v_plain int;
BEGIN
    SELECT id INTO v_id FROM platform.identities WHERE auth_user_id = pg_temp.fx('rahul');
    SELECT t.challenge_id, t.code INTO ch, code
      FROM platform.issue_otp(v_id, 'login') t;

    -- The code is never at rest in the clear.
    SELECT count(*) INTO v_plain FROM platform.otp_challenges
     WHERE id = ch AND code_hash = code;
    IF v_plain > 0 THEN
        RAISE EXCEPTION 'FAIL 3: the OTP code is stored in PLAINTEXT — a DB dump would be a book of valid codes';
    END IF;

    r := public.verify_otp(ch, code);
    IF NOT (r->>'verified')::boolean THEN
        RAISE EXCEPTION 'FAIL 3: the correct code did not verify (%)', r;
    END IF;

    -- REPLAY: a consumed code is dead forever. Not "probably". Forever.
    r := public.verify_otp(ch, code);
    IF (r->>'verified')::boolean OR r->>'reason' <> 'already_used' THEN
        RAISE EXCEPTION 'FAIL 3: the OTP code was REPLAYABLE (%)', r;
    END IF;
    RAISE NOTICE 'ok 3  OTP — stored hashed (a dump is not a book of codes); correct code verifies; a consumed code is DEAD (no replay)';
END $$;

-- ============================================ 4 — BIOMETRIC + SECURE FALLBACK ==
-- SF-2, the one people get wrong. A biometric is NOT a credential — it is a
-- convenient way to unlock a credential held in the device's key store. Allow it
-- as a standalone factor and losing the device means losing the account; in an
-- E2EE product that means losing the DATA, because the keys were on that device.
DO $$
DECLARE
    v_id uuid; v_dev uuid; v_bio uuid; f record;
    v_refused boolean := false;
    v_orphan uuid;
BEGIN
    SELECT id INTO v_id FROM platform.identities WHERE auth_user_id = pg_temp.fx('rahul');

    PERFORM pg_temp.as_user(pg_temp.fx('rahul'));
    v_dev := public.enroll_device_key('rahul-pixel', 'RAHUL_PUB');

    -- Happy path: Rahul already has OTP factors, so a biometric may sit on top.
    v_bio := public.enroll_biometric(v_dev);
    PERFORM pg_temp.as_postgres();

    IF NOT EXISTS (SELECT 1 FROM platform.auth_factors
                    WHERE id = v_bio AND kind = 'biometric' AND device_key_id = v_dev) THEN
        RAISE EXCEPTION 'FAIL 4: the biometric factor was not bound to the device key';
    END IF;

    -- Now the invariant. Mallory (a fresh identity with NO factors) tries to make
    -- a biometric her only factor.
    PERFORM pg_temp.as_user(pg_temp.fx('mallory'));
    v_orphan := public.register_identity('Mallory');
    v_dev := public.enroll_device_key('mallory-phone', 'MALLORY_PUB');
    BEGIN
        PERFORM public.enroll_biometric(v_dev);
    EXCEPTION WHEN check_violation THEN v_refused := true;
    END;
    PERFORM pg_temp.as_postgres();

    IF NOT v_refused THEN
        RAISE EXCEPTION 'FAIL 4: a BIOMETRIC-ONLY account was allowed — losing that device would destroy the data (SF-2)';
    END IF;
    RAISE NOTICE 'ok 4  BIOMETRIC + SECURE FALLBACK — a biometric enrolls on top of an existing factor, but a biometric-ONLY account is REFUSED (SF-2)';
END $$;

-- ================================= 5 — YOU CANNOT LOCK YOURSELF OUT (SF-1/SF-2) ==
DO $$
DECLARE
    v_id uuid; v_refused boolean := false; f record; v_last uuid; v_bio uuid;
    v_n int;
BEGIN
    SELECT id INTO v_id FROM platform.identities WHERE auth_user_id = pg_temp.fx('rahul');

    -- SF-2 on the way out: Rahul has 2 OTP factors + 1 biometric. Removing BOTH
    -- OTP factors would strand the biometric with nothing behind it.
    PERFORM pg_temp.as_user(pg_temp.fx('rahul'));
    FOR f IN SELECT id FROM platform.auth_factors
              WHERE identity_id = v_id AND status = 'active' AND kind <> 'biometric'
              ORDER BY enrolled_at LIMIT 1
    LOOP
        PERFORM public.revoke_factor(f.id);          -- the first one is fine
    END LOOP;

    SELECT id INTO v_last FROM platform.auth_factors
     WHERE identity_id = v_id AND status = 'active' AND kind <> 'biometric';
    BEGIN
        PERFORM public.revoke_factor(v_last);        -- the LAST fallback: refused
    EXCEPTION WHEN check_violation THEN v_refused := true;
    END;
    PERFORM pg_temp.as_postgres();

    IF NOT v_refused THEN
        RAISE EXCEPTION 'FAIL 5: the last non-biometric factor was removable, stranding the biometric (SF-2)';
    END IF;

    -- SF-1: and with the biometric gone too, the final factor still cannot go.
    v_refused := false;
    PERFORM pg_temp.as_user(pg_temp.fx('rahul'));
    SELECT id INTO v_bio FROM platform.auth_factors
     WHERE identity_id = v_id AND status = 'active' AND kind = 'biometric';
    PERFORM public.revoke_factor(v_bio);

    SELECT count(*) INTO v_n FROM platform.auth_factors
     WHERE identity_id = v_id AND status = 'active';
    IF v_n <> 1 THEN RAISE EXCEPTION 'FAIL 5: expected exactly 1 factor left, got %', v_n; END IF;

    BEGIN
        PERFORM public.revoke_factor(v_last);        -- the very last factor
    EXCEPTION WHEN check_violation THEN v_refused := true;
    END;
    PERFORM pg_temp.as_postgres();

    IF NOT v_refused THEN
        RAISE EXCEPTION 'FAIL 5: THE LAST FACTOR WAS REMOVABLE — the user just locked themselves out of their own vault (SF-1)';
    END IF;
    RAISE NOTICE 'ok 5  SECURE FALLBACK — you cannot strand a biometric (SF-2), and you cannot remove your LAST factor (SF-1). The database refuses to let you lock yourself out.';
END $$;

-- ############################################################################
-- ##  THE ABUSE TESTS. Every check below is an attack.                       ##
-- ############################################################################

-- ================================================= 6 — ABUSE: OTP BRUTE FORCE ==
-- A 6-digit code is 10^6 — seconds of work for a machine. Unthrottled, OTP is
-- decoration. Bounded attempts, then LOCKOUT, and the lockout is an AUDIT event,
-- because a locked-out OTP is somebody attacking an account.
DO $$
DECLARE v_id uuid; ch uuid; code text; r jsonb; i int; v_ev int;
BEGIN
    SELECT id INTO v_id FROM platform.identities WHERE auth_user_id = pg_temp.fx('rahul');
    SELECT t.challenge_id, t.code INTO ch, code
      FROM platform.issue_otp(v_id, 'login') t;

    FOR i IN 1..5 LOOP
        r := public.verify_otp(ch, '000000');        -- guessing
    END LOOP;

    IF r->>'reason' <> 'locked_out' THEN
        RAISE EXCEPTION 'FAIL 6: after 5 wrong guesses the challenge is still open (%) — OTP is brute-forceable', r;
    END IF;

    -- And now even the RIGHT code is refused. The lockout is not advisory.
    r := public.verify_otp(ch, code);
    IF (r->>'verified')::boolean THEN
        RAISE EXCEPTION 'FAIL 6: a LOCKED-OUT challenge still accepted the correct code';
    END IF;

    SELECT count(*) INTO v_ev FROM platform.outbox
     WHERE type = 'otp.locked_out' AND payload->>'challenge_id' = ch::text;
    IF v_ev < 1 THEN
        RAISE EXCEPTION 'FAIL 6: the lockout was SILENT — nobody can see the account being attacked';
    END IF;
    RAISE NOTICE 'ok 6  ABUSE/BRUTE FORCE — 5 wrong guesses LOCK the challenge; the correct code no longer works; the lockout raises an AUDIT event';
END $$;

-- ============================================ 7 — ABUSE: EXPIRED OTP IS REFUSED ==
DO $$
DECLARE v_id uuid; ch uuid; code text; r jsonb;
BEGIN
    SELECT id INTO v_id FROM platform.identities WHERE auth_user_id = pg_temp.fx('rahul');
    SELECT t.challenge_id, t.code INTO ch, code
      FROM platform.issue_otp(v_id, 'login') t;

    UPDATE platform.otp_challenges SET expires_at = now() - interval '1 second' WHERE id = ch;
    r := public.verify_otp(ch, code);
    IF (r->>'verified')::boolean OR r->>'reason' <> 'expired' THEN
        RAISE EXCEPTION 'FAIL 7: an EXPIRED code still verified (%)', r;
    END IF;
    RAISE NOTICE 'ok 7  ABUSE/EXPIRY — an expired code is refused even when it is the right code';
END $$;

-- ======================================= 8 — ABUSE: CLONED PASSKEY (sign_count) ==
-- A real authenticator's signature counter only ever goes UP. A counter that did
-- not advance means the authenticator was CLONED, or the assertion is a replay.
-- We do not quietly accept it and we do not merely log it: we REVOKE the factor.
DO $$
DECLARE v_id uuid; pk uuid; r jsonb; v_status text; v_ev int;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('rahul'));
    pk := public.enroll_passkey('cred-rahul-1', 'PUBKEY_RAHUL', 0);

    r := public.verify_passkey('cred-rahul-1', 5);   -- legitimate: 0 -> 5
    IF NOT (r->>'verified')::boolean THEN
        RAISE EXCEPTION 'FAIL 8: a legitimate passkey assertion failed (%)', r;
    END IF;

    r := public.verify_passkey('cred-rahul-1', 9);   -- legitimate: 5 -> 9
    IF NOT (r->>'verified')::boolean THEN
        RAISE EXCEPTION 'FAIL 8: a second legitimate assertion failed (%)', r;
    END IF;

    -- The clone: an attacker replays an assertion with a counter we have seen.
    r := public.verify_passkey('cred-rahul-1', 7);
    PERFORM pg_temp.as_postgres();

    IF (r->>'verified')::boolean THEN
        RAISE EXCEPTION 'FAIL 8: A CLONED AUTHENTICATOR AUTHENTICATED (counter went backwards, 9 -> 7)';
    END IF;
    IF r->>'reason' <> 'cloned_authenticator' THEN
        RAISE EXCEPTION 'FAIL 8: the clone was rejected for the wrong reason (%)', r->>'reason';
    END IF;

    -- ...and the factor is now dead, not merely "this attempt failed".
    SELECT status INTO v_status FROM platform.auth_factors WHERE id = pk;
    IF v_status <> 'revoked' THEN
        RAISE EXCEPTION 'FAIL 8: a cloned passkey is still ACTIVE (status=%) — the attacker just retries', v_status;
    END IF;

    SELECT count(*) INTO v_ev FROM platform.outbox WHERE type = 'identity.factor_cloned';
    IF v_ev < 1 THEN RAISE EXCEPTION 'FAIL 8: the clone detection was silent'; END IF;

    RAISE NOTICE 'ok 8  ABUSE/CLONED PASSKEY — the signature counter went BACKWARDS; the assertion is refused, the factor is REVOKED, and an audit event is raised';
END $$;

-- ==================================== 9 — ABUSE: SESSION REVOCATION IS IMMEDIATE ==
-- A session is a SERVER-SIDE FACT with a revocable row, not a self-describing
-- token the client asserts. That distinction is the whole difference between
-- "sign out everywhere" working and merely appearing to work.
DO $$
DECLARE s1 uuid; s2 uuid; v_n int;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('rahul'));
    s1 := public.start_session(NULL, 'iphash1', 'phone');
    s2 := public.start_session(NULL, 'iphash2', 'laptop');
    PERFORM pg_temp.as_postgres();

    -- session_is_live is service_role-only: the EDGE TIER resolves liveness, the
    -- browser never does. So these assertions run as the edge tier would.
    IF NOT platform.session_is_live(s1) OR NOT platform.session_is_live(s2) THEN
        RAISE EXCEPTION 'FAIL 9: a fresh session is not live';
    END IF;

    PERFORM pg_temp.as_user(pg_temp.fx('rahul'));
    PERFORM public.revoke_session(s1);
    PERFORM pg_temp.as_postgres();

    IF platform.session_is_live(s1) THEN
        RAISE EXCEPTION 'FAIL 9: a REVOKED session is still live — sign-out does nothing';
    END IF;
    IF NOT platform.session_is_live(s2) THEN
        RAISE EXCEPTION 'FAIL 9: revoking one session killed another';
    END IF;

    -- "Sign out everywhere", the button people press after losing a phone.
    PERFORM pg_temp.as_user(pg_temp.fx('rahul'));
    s1 := public.start_session(NULL, 'iphash3', 'tablet');
    v_n := public.revoke_all_sessions(s2);           -- keep the one I am on
    PERFORM pg_temp.as_postgres();

    IF platform.session_is_live(s1) THEN
        RAISE EXCEPTION 'FAIL 9: sign-out-everywhere left a session alive';
    END IF;
    IF NOT platform.session_is_live(s2) THEN
        RAISE EXCEPTION 'FAIL 9: sign-out-everywhere killed the session I asked it to keep';
    END IF;
    RAISE NOTICE 'ok 9  ABUSE/SESSIONS — revocation is immediate and precise; sign-out-everywhere really means everywhere (except the one you keep)';
END $$;

-- ============================== 10 — ABUSE: MALLORY CANNOT TOUCH RAHUL'S SESSION ==
-- The commonest real multi-tenant bug: an authenticated user acting on another
-- user's object because the handler checked authentication and forgot ownership.
DO $$
DECLARE s uuid; v_denied boolean := false; v_leak int;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('rahul'));
    s := public.start_session(NULL, 'iphash-r', 'rahul-phone');
    PERFORM pg_temp.as_postgres();

    PERFORM pg_temp.as_user(pg_temp.fx('mallory'));
    BEGIN
        PERFORM public.revoke_session(s);           -- not hers to revoke
    EXCEPTION WHEN insufficient_privilege THEN v_denied := true;
    END;

    -- Nor may she even SEE it. RLS, not a filtered query the next dev might drop.
    SELECT count(*) INTO v_leak FROM platform.sessions WHERE id = s;
    PERFORM pg_temp.as_postgres();

    IF NOT v_denied THEN
        RAISE EXCEPTION 'FAIL 10: MALLORY REVOKED RAHUL''S SESSION — she can sign him out at will';
    END IF;
    IF v_leak > 0 THEN
        RAISE EXCEPTION 'FAIL 10: Mallory can SEE Rahul''s sessions (device, IP, user agent)';
    END IF;
    IF NOT platform.session_is_live(s) THEN
        RAISE EXCEPTION 'FAIL 10: Rahul''s session died anyway';
    END IF;
    RAISE NOTICE 'ok 10 ABUSE/CROSS-USER — Mallory can neither revoke nor even SEE Rahul''s sessions (denied by ownership AND by RLS)';
END $$;

-- ======================== 11 — ABUSE: A SENSITIVE ACTION DEMANDS A *FRESH* PROOF ==
-- The realistic attacker is not cracking a password. They are holding your
-- unlocked, unattended phone. So the catastrophic actions demand a step-up — and
-- the step-up EXPIRES, because an AAL2 that lasts forever is not a step-up.
DO $$
DECLARE
    s uuid; f uuid; r jsonb; v_id uuid;
BEGIN
    SELECT id INTO v_id FROM platform.identities WHERE auth_user_id = pg_temp.fx('rahul');
    PERFORM pg_temp.as_user(pg_temp.fx('rahul'));
    s := public.start_session(NULL, 'iphash-r2', 'rahul-phone');

    -- A fresh aal1 session may NOT do the dangerous thing.
    r := public.require_reauth(s, 'remote_wipe');
    IF (r->>'allowed')::boolean THEN
        RAISE EXCEPTION 'FAIL 11: an aal1 session was allowed to remote-wipe';
    END IF;
    IF r->>'reason' <> 'reauth_required' THEN
        RAISE EXCEPTION 'FAIL 11: refused for the wrong reason (%)', r->>'reason';
    END IF;

    -- Step up.
    SELECT id INTO f FROM platform.auth_factors
     WHERE identity_id = v_id AND status = 'active' LIMIT 1;
    PERFORM public.complete_reauth(s, f, 300);

    r := public.require_reauth(s, 'remote_wipe');
    IF NOT (r->>'allowed')::boolean THEN
        RAISE EXCEPTION 'FAIL 11: a freshly reauthenticated session was still refused (%)', r;
    END IF;
    PERFORM pg_temp.as_postgres();

    -- ...and the elevation DECAYS.
    UPDATE platform.sessions SET aal2_until = now() - interval '1 second' WHERE id = s;
    PERFORM pg_temp.as_user(pg_temp.fx('rahul'));
    r := public.require_reauth(s, 'remote_wipe');
    PERFORM pg_temp.as_postgres();

    IF (r->>'allowed')::boolean THEN
        RAISE EXCEPTION 'FAIL 11: AAL2 NEVER EXPIRES — one step-up would authorise every dangerous action forever';
    END IF;

    -- And an action nobody registered FAILS CLOSED. "Not listed, therefore fine"
    -- is how a new destructive endpoint ships with no step-up at all.
    PERFORM pg_temp.as_user(pg_temp.fx('rahul'));
    r := public.require_reauth(s, 'some_new_destructive_thing');
    PERFORM pg_temp.as_postgres();
    IF (r->>'allowed')::boolean THEN
        RAISE EXCEPTION 'FAIL 11: an UNKNOWN action was allowed — the gate fails OPEN';
    END IF;

    RAISE NOTICE 'ok 11 ABUSE/REAUTH — aal1 is refused; step-up allows; the elevation EXPIRES; an unregistered action FAILS CLOSED';
END $$;

-- ================== 12 — ABUSE: MALLORY'S FACTOR CANNOT ELEVATE RAHUL'S SESSION ==
-- Without an identity check binding session to factor, proving possession of YOUR
-- credential would elevate MY session. A subtle confused-deputy, and a fatal one.
DO $$
DECLARE
    s_rahul uuid; f_mallory uuid; m_id uuid; v_denied boolean := false; v_aal text;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('rahul'));
    s_rahul := public.start_session(NULL, 'iphash-r3', 'rahul-phone');
    PERFORM pg_temp.as_postgres();

    -- Give Mallory a real, valid factor of her own.
    PERFORM pg_temp.as_user(pg_temp.fx('mallory'));
    f_mallory := public.enroll_passkey('cred-mallory-1', 'PUBKEY_MALLORY', 0);

    BEGIN
        -- She proves possession of HER factor, against HIS session.
        PERFORM public.complete_reauth(s_rahul, f_mallory, 300);
    EXCEPTION WHEN insufficient_privilege THEN v_denied := true;
    END;
    PERFORM pg_temp.as_postgres();

    IF NOT v_denied THEN
        RAISE EXCEPTION 'FAIL 12: MALLORY''S FACTOR ELEVATED RAHUL''S SESSION to AAL2';
    END IF;
    SELECT aal INTO v_aal FROM platform.sessions WHERE id = s_rahul;
    IF v_aal <> 'aal1' THEN
        RAISE EXCEPTION 'FAIL 12: Rahul''s session is % after Mallory''s attempt', v_aal;
    END IF;
    RAISE NOTICE 'ok 12 ABUSE/CONFUSED DEPUTY — Mallory''s own valid factor cannot elevate Rahul''s session; the session and the factor must be the SAME identity';
END $$;

-- ============================ 13 — ABUSE: REMOTE WIPE DESTROYS THE KEYS, NOT FILES ==
-- Remote wipe on a normal product is a REQUEST — and an attacker holding your
-- phone will simply not run the app. Here it is a FACT: we destroy the wrapped
-- workspace keys that only that device could unwrap. The phone in the thief's
-- hand becomes a brick full of ciphertext, with or without its cooperation.
-- This is why S0.5 had to precede S1.1.
DO $$
DECLARE
    v_id uuid; dev uuid; wsk uuid; s uuid; f uuid; r jsonb;
    v_wrapped_before int; v_wrapped_after int;
    v_dev_status text; v_bio_status text; v_sessions_alive int;
BEGIN
    SELECT id INTO v_id FROM platform.identities WHERE auth_user_id = pg_temp.fx('rahul');

    PERFORM pg_temp.as_user(pg_temp.fx('rahul'));
    dev := public.enroll_device_key('rahul-lost-phone', 'LOST_PUB');
    wsk := public.create_workspace_key(pg_temp.fx('ws'), dev, 'WSK_WRAPPED', 'strict', NULL);
    PERFORM public.enroll_biometric(dev);
    s   := public.start_session(dev, 'iphash-lost', 'lost-phone');

    SELECT count(*) INTO v_wrapped_before FROM platform.wrapped_workspace_keys
     WHERE device_key_id = dev;
    IF v_wrapped_before < 1 THEN
        RAISE EXCEPTION 'FAIL 13: the device has no wrapped key to destroy — the test proves nothing';
    END IF;

    -- Wiping is destructive and irreversible, so it demands a FRESH proof. (If the
    -- thief with the unlocked phone could wipe your OTHER devices, we would have
    -- handed them a weapon.)
    BEGIN
        PERFORM public.order_remote_wipe(dev, s, 'stolen on the train');
        RAISE EXCEPTION 'FAIL 13: remote wipe ran WITHOUT reauthentication';
    EXCEPTION WHEN insufficient_privilege THEN NULL;   -- correct
    END;

    SELECT id INTO f FROM platform.auth_factors
     WHERE identity_id = v_id AND status = 'active' AND kind <> 'biometric' LIMIT 1;
    PERFORM public.complete_reauth(s, f, 300);

    r := public.order_remote_wipe(dev, s, 'stolen on the train');
    PERFORM pg_temp.as_postgres();

    -- THE TEETH: the wrapped keys are GONE.
    SELECT count(*) INTO v_wrapped_after FROM platform.wrapped_workspace_keys
     WHERE device_key_id = dev;
    IF v_wrapped_after <> 0 THEN
        RAISE EXCEPTION 'FAIL 13: THE WIPED DEVICE CAN STILL UNWRAP ITS WORKSPACE KEY (% left) — the wipe was a polite request',
            v_wrapped_after;
    END IF;

    SELECT status INTO v_dev_status FROM platform.device_keys WHERE id = dev;
    IF v_dev_status <> 'revoked' THEN
        RAISE EXCEPTION 'FAIL 13: the wiped device key is still %', v_dev_status;
    END IF;

    -- The biometric bound to it is dead: the finger opens nothing, because the
    -- key store it opened has been destroyed.
    SELECT status INTO v_bio_status FROM platform.auth_factors
     WHERE device_key_id = dev AND kind = 'biometric';
    IF v_bio_status <> 'revoked' THEN
        RAISE EXCEPTION 'FAIL 13: the biometric on the wiped device is still %', v_bio_status;
    END IF;

    -- Every session on it is dead, immediately.
    IF platform.session_is_live(s) THEN
        RAISE EXCEPTION 'FAIL 13: a session on the WIPED device is still live';
    END IF;

    IF (r->>'wrapped_keys_destroyed')::int < 1 THEN
        RAISE EXCEPTION 'FAIL 13: the wipe reported destroying no keys';
    END IF;
    RAISE NOTICE 'ok 13 ABUSE/REMOTE WIPE — reauth required; then the wrapped workspace keys are DESTROYED (% ), the device key revoked, the biometric revoked, every session killed. The thief holds a brick full of ciphertext.', r->>'wrapped_keys_destroyed';
END $$;

-- ================= 14 — ABUSE: A REVOKED DEVICE CANNOT COME BACK WITH A NEW SESSION ==
-- Otherwise "revoke device" means "revoke device until it asks again", which is
-- not revocation at all.
DO $$
DECLARE dev uuid; v_denied boolean := false;
BEGIN
    SELECT id INTO dev FROM platform.device_keys
     WHERE label = 'rahul-lost-phone' AND status = 'revoked';

    PERFORM pg_temp.as_user(pg_temp.fx('rahul'));
    BEGIN
        PERFORM public.start_session(dev, 'iphash-thief', 'lost-phone');
    EXCEPTION WHEN insufficient_privilege THEN v_denied := true;
    END;
    PERFORM pg_temp.as_postgres();

    IF NOT v_denied THEN
        RAISE EXCEPTION 'FAIL 14: A REVOKED DEVICE STARTED A FRESH SESSION — revocation lasts until the attacker asks again';
    END IF;
    RAISE NOTICE 'ok 14 ABUSE/DEVICE RESURRECTION — a revoked device cannot open a new session; revocation is permanent';
END $$;

-- =========================================== 15 — "EVENTS UPDATE A1" (the frozen boundary) ==
-- PFA §B2: B2 owns memberships and roles but NEVER defines permissions, and A1 is
-- NEVER called synchronously by B2 (nor B2 by A1). Membership facts travel as
-- EVENTS; A1 reads a PROJECTION. This check proves the projection exists, is
-- correct, and — the part that actually bites — is OUT-OF-ORDER SAFE.
DO $$
DECLARE
    v_ws uuid := pg_temp.fx('ws');
    v_rahul uuid := pg_temp.fx('rahul');
    v_m uuid; v_role uuid; p platform.identity_projection; v_n int;
BEGIN
    SELECT id INTO v_m FROM public.memberships
     WHERE workspace_id = v_ws AND user_id = v_rahul;
    v_role := platform.workspace_role_id(v_ws, 'owner');
    INSERT INTO public.roles(id, workspace_id, name, kind, legacy_role)
    VALUES (v_role, v_ws, 'Owner', 'system', 'solo_owner') ON CONFLICT (id) DO NOTHING;
    INSERT INTO public.membership_role_assignments(workspace_id, membership_id, role_id)
    VALUES (v_ws, v_m, v_role) ON CONFLICT DO NOTHING;

    PERFORM public.publish_membership_changed(v_ws, v_rahul);
    PERFORM platform.relay_outbox(1000);
    v_n := platform.project_identity_facts(1000);
    IF v_n < 1 THEN RAISE EXCEPTION 'FAIL 15: the identity projector consumed nothing'; END IF;

    SELECT * INTO p FROM platform.identity_projection
     WHERE auth_user_id = v_rahul AND workspace_id = v_ws;
    IF p.auth_user_id IS NULL THEN
        RAISE EXCEPTION 'FAIL 15: membership.changed did not reach the A1 read model';
    END IF;
    IF p.membership_status <> 'active' OR NOT (p.role_names @> ARRAY['Owner']) THEN
        RAISE EXCEPTION 'FAIL 15: the projection is wrong (status=%, roles=%)',
            p.membership_status, p.role_names;
    END IF;
    IF p.identity_id IS NULL THEN
        RAISE EXCEPTION 'FAIL 15: the projection did not link the identity';
    END IF;

    -- NOW THE ONE THAT BITES. Rahul is REMOVED. Then a stale, out-of-order
    -- delivery of the OLD "active" event arrives late. If that resurrects his
    -- access, a removed employee silently keeps their keys — which is the bug
    -- that ends a privacy company.
    UPDATE public.memberships SET status = 'removed'
     WHERE workspace_id = v_ws AND user_id = v_rahul;
    PERFORM public.publish_membership_changed(v_ws, v_rahul);
    PERFORM platform.relay_outbox(1000);
    PERFORM platform.project_identity_facts(1000);

    SELECT * INTO p FROM platform.identity_projection
     WHERE auth_user_id = v_rahul AND workspace_id = v_ws;
    IF p.membership_status <> 'removed' THEN
        RAISE EXCEPTION 'FAIL 15: removal did not project (status=%)', p.membership_status;
    END IF;

    -- Replay the whole log from the beginning: the OLD 'active' event is re-read.
    PERFORM platform.reset_cursor('identity-projector');
    PERFORM platform.project_identity_facts(10000);

    SELECT * INTO p FROM platform.identity_projection
     WHERE auth_user_id = v_rahul AND workspace_id = v_ws;
    IF p.membership_status <> 'removed' THEN
        RAISE EXCEPTION 'FAIL 15: A REPLAY RESURRECTED A REMOVED MEMBER''S ACCESS (status=%) — a fired employee keeps their keys',
            p.membership_status;
    END IF;

    RAISE NOTICE 'ok 15 EVENTS UPDATE A1 — membership.changed projects into the A1 read model (never a synchronous call), and a stale replay CANNOT resurrect a removed member';
END $$;

DO $$ BEGIN
    RAISE NOTICE '████ S1.1 PASSED — identity + profile seed · hashed contacts (no enumeration oracle) · OTP (hashed, single-use, brute-force-locked) · passkey (clone-detected) · biometric with a STRUCTURAL secure fallback (SF-1/SF-2) · sessions revoked instantly · reauth that EXPIRES and fails closed · remote wipe that DESTROYS THE KEYS · and A1 fed by events, replay-safe ████';
END $$;

ROLLBACK;
