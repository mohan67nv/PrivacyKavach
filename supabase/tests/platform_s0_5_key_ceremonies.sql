-- =============================================================================
-- Platform S0.5 — E2EE key ceremonies test suite
-- Verifies ADR-0019 (three-class E2EE boundary + key hierarchy) / D7.
--
-- Asserts the load-bearing security invariants:
--   SK-1  no plaintext key material is ever stored (schema-level guard)
--   SK-2  access is granted only by a member who already holds the key
--   SK-3  revocation destroys wrapped copies and demands rotation
--   D7    strict mode forbids escrow; recoverable mode requires it
--   D7    Class-3 content requires an explicit workspace opt-in
--   A4    CRYPTO-SHRED erases content while the immutable AUDIT SURVIVES
--   RLS   cross-workspace isolation; escrow shares are not member-readable
--
-- Self-contained and rolled back. Run:
--   psql -v ON_ERROR_STOP=1 -f supabase/tests/platform_s0_5_key_ceremonies.sql
-- =============================================================================
BEGIN;
SET LOCAL client_min_messages = notice;

-- --- Fixtures ---------------------------------------------------------------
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
BEGIN
    PERFORM set_config('role', 'postgres', true);
END $$;

DO $$
DECLARE
    -- actors
    u_alice uuid := 'a5000000-0000-4000-8000-000000000001';  -- member of ws1
    u_bob   uuid := 'a5000000-0000-4000-8000-000000000002';  -- member of ws1
    u_mal   uuid := 'a5000000-0000-4000-8000-000000000003';  -- NOT a member of ws1
    -- tenancy
    org     uuid := 'a5000000-0000-4000-8000-0000000000f1';
    ws1     uuid := 'a5000000-0000-4000-8000-0000000000f2';
    ws2     uuid := 'a5000000-0000-4000-8000-0000000000f3';
    -- keys
    dev_alice uuid; dev_bob uuid; dev_mal uuid;
    wsk1 uuid; wsk2 uuid; subj uuid; doc_key uuid;
    doc1 uuid := 'a5000000-0000-4000-8000-0000000000d1';
    doc2 uuid := 'a5000000-0000-4000-8000-0000000000d2';
    n int := 1;
    v_cnt int; v_txt text; v_json jsonb; v_status text; v_cols text[];
BEGIN
    -- Seed auth users, org, workspaces, memberships (as postgres).
    INSERT INTO auth.users(instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES ('00000000-0000-0000-0000-000000000000', u_alice, 'authenticated','authenticated','alice.s05@test.local','{}','{}',now(),now()),
           ('00000000-0000-0000-0000-000000000000', u_bob,   'authenticated','authenticated','bob.s05@test.local','{}','{}',now(),now()),
           ('00000000-0000-0000-0000-000000000000', u_mal,   'authenticated','authenticated','mal.s05@test.local','{}','{}',now(),now())
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.organizations(id, name) VALUES (org, 'S05 Org') ON CONFLICT DO NOTHING;
    INSERT INTO public.workspaces(id, organization_id, name, slug, is_default)
    VALUES (ws1, org, 'S05 WS1', 's05-ws1', true), (ws2, org, 'S05 WS2', 's05-ws2', false)
    ON CONFLICT DO NOTHING;
    INSERT INTO public.memberships(workspace_id, user_id, status) VALUES
        (ws1, u_alice, 'active'), (ws1, u_bob, 'active'), (ws2, u_mal, 'active')
    ON CONFLICT DO NOTHING;

    -- ===== 1. SK-1: no plaintext key material anywhere in the schema ==========
    -- The ONLY secret-bearing columns permitted across the key tables are the
    -- ciphertext `wrapped_key` columns and the `public_key` (public by nature).
    -- This fails loudly if anyone later adds e.g. `raw_key` or `plaintext_key`.
    SELECT array_agg(DISTINCT column_name ORDER BY column_name) INTO v_cols
      FROM information_schema.columns
     WHERE table_schema = 'platform'
       AND table_name IN ('device_keys','workspace_keys','wrapped_workspace_keys',
                          'escrow_shares','subject_keys','document_keys')
       AND column_name LIKE '%key%'
       AND column_name NOT LIKE '%_key_id'      -- FK references, not key material
       AND column_name NOT IN ('workspace_id'); -- not key material
    IF v_cols IS DISTINCT FROM ARRAY['public_key','wrapped_key'] THEN
        RAISE EXCEPTION 'FAIL % - SK-1 violated: unexpected key-bearing columns %', n, v_cols;
    END IF;
    RAISE NOTICE 'ok % - SK-1: only ciphertext (wrapped_key) and public_key columns exist; no plaintext key material', n; n := n + 1;

    -- ===== 2. Device enrolment (public key only) =============================
    PERFORM pg_temp.as_user(u_alice);
    dev_alice := public.enroll_device_key('alice-phone', 'ALICE_X25519_PUBLIC');
    PERFORM pg_temp.as_user(u_bob);
    dev_bob := public.enroll_device_key('bob-phone', 'BOB_X25519_PUBLIC');
    PERFORM pg_temp.as_user(u_mal);
    dev_mal := public.enroll_device_key('mal-phone', 'MAL_X25519_PUBLIC');
    PERFORM pg_temp.as_postgres();

    SELECT count(*) INTO v_cnt FROM platform.device_keys WHERE id IN (dev_alice, dev_bob, dev_mal) AND status='active';
    IF v_cnt <> 3 THEN RAISE EXCEPTION 'FAIL % - expected 3 enrolled devices, got %', n, v_cnt; END IF;
    RAISE NOTICE 'ok % - devices enrol with public keys only', n; n := n + 1;

    -- ===== 3. D7: recoverable mode REQUIRES an escrow share ===================
    PERFORM pg_temp.as_user(u_alice);
    BEGIN
        PERFORM public.create_workspace_key(ws1, dev_alice, 'WSK1_WRAPPED_TO_ALICE', 'recoverable', NULL);
        PERFORM pg_temp.as_postgres();
        RAISE EXCEPTION 'FAIL % - recoverable mode accepted a missing escrow share', n;
    EXCEPTION WHEN check_violation THEN
        PERFORM pg_temp.as_user(u_alice);
        RAISE NOTICE 'ok % - recoverable mode requires an escrow share (D7)', n; n := n + 1;
    END;

    -- ===== 4. D7: strict mode FORBIDS an escrow share =========================
    BEGIN
        PERFORM public.create_workspace_key(ws1, dev_alice, 'WSK_WRAPPED', 'strict', 'ESCROW_WRAPPED');
        PERFORM pg_temp.as_postgres();
        RAISE EXCEPTION 'FAIL % - strict mode accepted an escrow share', n;
    EXCEPTION WHEN check_violation THEN
        PERFORM pg_temp.as_user(u_alice);
        RAISE NOTICE 'ok % - strict mode forbids an organisation escrow share (D7)', n; n := n + 1;
    END;

    -- ===== 5. Create the workspace key (recoverable, with escrow) =============
    wsk1 := public.create_workspace_key(ws1, dev_alice, 'WSK1_WRAPPED_TO_ALICE', 'recoverable', 'WSK1_WRAPPED_TO_ESCROW');
    PERFORM pg_temp.as_postgres();

    SELECT count(*) INTO v_cnt FROM platform.workspace_keys WHERE workspace_id = ws1 AND status='active';
    IF v_cnt <> 1 THEN RAISE EXCEPTION 'FAIL % - expected exactly 1 active workspace key, got %', n, v_cnt; END IF;
    SELECT count(*) INTO v_cnt FROM platform.escrow_shares WHERE workspace_key_id = wsk1;
    IF v_cnt <> 1 THEN RAISE EXCEPTION 'FAIL % - expected 1 escrow share, got %', n, v_cnt; END IF;
    SELECT wrapped_key INTO v_txt FROM platform.wrapped_workspace_keys WHERE workspace_key_id = wsk1 AND device_key_id = dev_alice;
    IF v_txt <> 'WSK1_WRAPPED_TO_ALICE' THEN RAISE EXCEPTION 'FAIL % - wrapped key not stored verbatim', n; END IF;
    RAISE NOTICE 'ok % - workspace key created: one active version, wrapped to device, escrow deposited', n; n := n + 1;

    -- ===== 6. SK-2: a non-holder cannot grant access ==========================
    -- Bob is a member but does NOT yet hold the workspace key: he cannot grant it.
    PERFORM pg_temp.as_user(u_bob);
    BEGIN
        PERFORM public.grant_workspace_key_access(wsk1, dev_bob, 'FORGED_WRAP');
        PERFORM pg_temp.as_postgres();
        RAISE EXCEPTION 'FAIL % - a non-holder was allowed to grant workspace key access', n;
    EXCEPTION WHEN insufficient_privilege THEN
        PERFORM pg_temp.as_postgres();
        RAISE NOTICE 'ok % - SK-2: a member who does not hold the key cannot grant it (server never mints access)', n; n := n + 1;
    END;

    -- ===== 7. SK-2: the holder grants to another member's device ==============
    PERFORM pg_temp.as_user(u_alice);
    PERFORM public.grant_workspace_key_access(wsk1, dev_bob, 'WSK1_WRAPPED_TO_BOB');
    PERFORM pg_temp.as_postgres();
    SELECT wrapped_key INTO v_txt FROM platform.wrapped_workspace_keys WHERE workspace_key_id=wsk1 AND device_key_id=dev_bob;
    IF v_txt <> 'WSK1_WRAPPED_TO_BOB' THEN RAISE EXCEPTION 'FAIL % - grant did not store Bob''s wrapped copy', n; END IF;
    RAISE NOTICE 'ok % - SK-2: a key holder wraps the key to a fellow member''s device', n; n := n + 1;

    -- ===== 8. A grant to a NON-member's device is refused =====================
    PERFORM pg_temp.as_user(u_alice);
    BEGIN
        PERFORM public.grant_workspace_key_access(wsk1, dev_mal, 'WSK1_WRAPPED_TO_MAL');
        PERFORM pg_temp.as_postgres();
        RAISE EXCEPTION 'FAIL % - granted workspace key to a non-member device', n;
    EXCEPTION WHEN insufficient_privilege THEN
        PERFORM pg_temp.as_postgres();
        RAISE NOTICE 'ok % - a device belonging to a non-member cannot receive the workspace key', n; n := n + 1;
    END;

    -- ===== 9. D7 Class-3: server processing requires an explicit opt-in =======
    PERFORM pg_temp.as_user(u_alice);
    subj := public.register_subject_key(ws1, 'pseudonymous-subject-001', 'SUBJ_WRAPPED_UNDER_WSK1');

    BEGIN
        PERFORM public.register_document_key(ws1, doc1, 'DOC1_WRAPPED', subj, 3::smallint);
        PERFORM pg_temp.as_postgres();
        RAISE EXCEPTION 'FAIL % - Class-3 accepted without the workspace opt-in', n;
    EXCEPTION WHEN check_violation THEN
        PERFORM pg_temp.as_user(u_alice);
        RAISE NOTICE 'ok % - D7 Class-3 content is refused until the workspace opts in', n; n := n + 1;
    END;

    -- Opt in, then Class-3 is permitted (a consent decision, logged + revocable).
    PERFORM public.set_workspace_privacy_policy(ws1, true);
    doc_key := public.register_document_key(ws1, doc1, 'DOC1_WRAPPED', subj, 3::smallint);
    -- A Class-1 (default, E2EE) document too.
    PERFORM public.register_document_key(ws1, doc2, 'DOC2_WRAPPED', subj, 1::smallint);
    PERFORM pg_temp.as_postgres();

    SELECT count(*) INTO v_cnt FROM platform.document_keys WHERE workspace_id=ws1 AND status='active';
    IF v_cnt <> 2 THEN RAISE EXCEPTION 'FAIL % - expected 2 active document keys, got %', n, v_cnt; END IF;
    RAISE NOTICE 'ok % - Class-3 permitted after the explicit opt-in; Class-1 is the default', n; n := n + 1;

    -- ===== 10. RLS: a non-member cannot read another workspace's key material =
    PERFORM pg_temp.as_user(u_mal);
    SELECT count(*) INTO v_cnt FROM platform.wrapped_workspace_keys;
    IF v_cnt <> 0 THEN RAISE EXCEPTION 'FAIL % - non-member read % wrapped keys', n, v_cnt; END IF;
    SELECT count(*) INTO v_cnt FROM platform.subject_keys;
    IF v_cnt <> 0 THEN RAISE EXCEPTION 'FAIL % - non-member read % subject keys', n, v_cnt; END IF;
    PERFORM pg_temp.as_postgres();
    RAISE NOTICE 'ok % - RLS: a non-member reads zero wrapped/subject keys from another workspace', n; n := n + 1;

    -- ===== 11. Escrow shares are NOT member-readable (crown jewels) ===========
    -- Not merely RLS-filtered: authenticated holds NO grant at all, so this is a
    -- hard permission denial (administrative/service path only).
    PERFORM pg_temp.as_user(u_alice);  -- a legitimate member of ws1
    BEGIN
        SELECT count(*) INTO v_cnt FROM platform.escrow_shares;
        PERFORM pg_temp.as_postgres();
        RAISE EXCEPTION 'FAIL % - a member read escrow shares (must be admin/service only)', n;
    EXCEPTION WHEN insufficient_privilege THEN
        PERFORM pg_temp.as_postgres();
        RAISE NOTICE 'ok % - escrow shares are unreadable by members (hard denial, not just RLS)', n; n := n + 1;
    END;

    -- ===== 11b. Event forgery is impossible: platform.* infra is not callable ==
    -- PostgreSQL grants EXECUTE to PUBLIC on new functions by default; with the
    -- schema USAGE that members now need, an unrevoked emit_event would let any
    -- authenticated user forge consent/audit events. S0.5 revokes it.
    PERFORM pg_temp.as_user(u_alice);
    BEGIN
        PERFORM platform.emit_event('consent.granted', '{"forged":true}'::jsonb, ws1);
        PERFORM pg_temp.as_postgres();
        RAISE EXCEPTION 'FAIL % - an authenticated user forged an event via platform.emit_event', n;
    EXCEPTION WHEN insufficient_privilege THEN
        PERFORM pg_temp.as_postgres();
        RAISE NOTICE 'ok % - event forgery blocked: platform.* infrastructure is not callable by app roles', n; n := n + 1;
    END;

    -- ===== 12. SK-3: revoking a device destroys its wrapped copies + demands rotation
    PERFORM pg_temp.as_user(u_bob);
    v_json := public.revoke_device_key(dev_bob);
    PERFORM pg_temp.as_postgres();

    SELECT count(*) INTO v_cnt FROM platform.wrapped_workspace_keys WHERE device_key_id = dev_bob;
    IF v_cnt <> 0 THEN RAISE EXCEPTION 'FAIL % - revoked device still holds % wrapped keys', n, v_cnt; END IF;
    SELECT status INTO v_status FROM platform.device_keys WHERE id = dev_bob;
    IF v_status <> 'revoked' THEN RAISE EXCEPTION 'FAIL % - device not marked revoked', n; END IF;
    IF (v_json->>'rotation_required')::boolean IS NOT TRUE THEN
        RAISE EXCEPTION 'FAIL % - revocation did not demand rotation (SK-3)', n;
    END IF;
    RAISE NOTICE 'ok % - SK-3: revocation destroys wrapped copies and demands key rotation', n; n := n + 1;

    -- ===== 13. Rotation mints a new version; exactly one stays active =========
    PERFORM pg_temp.as_user(u_alice);
    wsk2 := public.rotate_workspace_key(ws1, dev_alice, 'WSK2_WRAPPED_TO_ALICE', 'WSK2_WRAPPED_TO_ESCROW');
    PERFORM pg_temp.as_postgres();

    SELECT count(*) INTO v_cnt FROM platform.workspace_keys WHERE workspace_id = ws1 AND status = 'active';
    IF v_cnt <> 1 THEN RAISE EXCEPTION 'FAIL % - after rotation, % active keys (expected exactly 1)', n, v_cnt; END IF;
    SELECT status INTO v_status FROM platform.workspace_keys WHERE id = wsk1;
    IF v_status <> 'rotated' THEN RAISE EXCEPTION 'FAIL % - previous key not marked rotated (got %)', n, v_status; END IF;
    SELECT version INTO v_cnt FROM platform.workspace_keys WHERE id = wsk2;
    IF v_cnt <> 2 THEN RAISE EXCEPTION 'FAIL % - new key version is % (expected 2)', n, v_cnt; END IF;
    RAISE NOTICE 'ok % - rotation mints version 2; the previous version is retained as rotated', n; n := n + 1;

    -- ===== 14. CRYPTO-SHRED: erasure destroys key material + cascades =========
    -- Relay the events emitted so far into the immutable log, so we can prove
    -- afterwards that the audit trail SURVIVES the erasure.
    PERFORM platform.relay_outbox(500);
    SELECT count(*) INTO v_cnt FROM platform.event_log WHERE workspace_id = ws1;
    IF v_cnt < 1 THEN RAISE EXCEPTION 'FAIL % - no pre-erasure audit events in the log', n; END IF;

    PERFORM pg_temp.as_user(u_alice);
    v_json := public.shred_subject_key(ws1, 'pseudonymous-subject-001');
    PERFORM pg_temp.as_postgres();

    -- The subject key material is GONE; the row survives as the erasure tombstone.
    SELECT wrapped_key, status INTO v_txt, v_status FROM platform.subject_keys WHERE id = subj;
    IF v_txt IS NOT NULL OR v_status <> 'shredded' THEN
        RAISE EXCEPTION 'FAIL % - subject key material survived the shred (key=%, status=%)', n, v_txt, v_status;
    END IF;
    -- Every document key under that subject cascaded.
    SELECT count(*) INTO v_cnt FROM platform.document_keys
     WHERE subject_key_id = subj AND (wrapped_key IS NOT NULL OR status <> 'shredded');
    IF v_cnt <> 0 THEN RAISE EXCEPTION 'FAIL % - % document keys survived the shred cascade', n, v_cnt; END IF;
    IF (v_json->>'document_keys_shredded')::int <> 2 THEN
        RAISE EXCEPTION 'FAIL % - expected 2 cascaded document keys, got %', n, v_json->>'document_keys_shredded';
    END IF;
    RAISE NOTICE 'ok % - CRYPTO-SHRED: subject key destroyed, 2 document keys cascaded — content is now unrecoverable', n; n := n + 1;

    -- ===== 15. THE A4 KEYSTONE: the immutable audit SURVIVES the erasure ======
    PERFORM platform.relay_outbox(500);
    -- The erasure itself is recorded on the audit lane...
    SELECT count(*) INTO v_cnt FROM platform.event_log
     WHERE type = 'key.subject_shredded' AND workspace_id = ws1 AND lane = 'audit';
    IF v_cnt <> 1 THEN RAISE EXCEPTION 'FAIL % - the erasure was not recorded on the audit lane', n; END IF;
    -- ...and every event that preceded it is still present and verifiable.
    SELECT count(*) INTO v_cnt FROM platform.event_log
     WHERE workspace_id = ws1 AND type IN ('key.workspace_created','key.access_granted','key.workspace_rotated');
    IF v_cnt < 3 THEN
        RAISE EXCEPTION 'FAIL % - pre-erasure audit history was lost (found % of the expected events)', n, v_cnt;
    END IF;
    RAISE NOTICE 'ok % - A4: the immutable audit chain survives erasure — provable WHAT happened, without recoverable content', n; n := n + 1;

    -- ===== 16. Shred is irreversible =========================================
    PERFORM pg_temp.as_user(u_alice);
    BEGIN
        PERFORM public.register_subject_key(ws1, 'pseudonymous-subject-001', 'ATTEMPT_TO_RESURRECT');
        PERFORM pg_temp.as_postgres();
        RAISE EXCEPTION 'FAIL % - a shredded subject was re-keyed (must be irreversible)', n;
    EXCEPTION WHEN check_violation THEN
        PERFORM pg_temp.as_postgres();
        RAISE NOTICE 'ok % - a shredded subject can never be re-keyed (erasure is irreversible by design)', n; n := n + 1;
    END;

    PERFORM pg_temp.as_postgres();
    RAISE NOTICE 'E2EE KEY CEREMONIES (S0.5) SUITE: ALL % CHECKS PASSED', n - 1;
END $$;

ROLLBACK;
