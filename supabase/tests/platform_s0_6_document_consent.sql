-- =============================================================================
-- Platform S0.6 — Document Lifecycle (A6) + Consent/Purpose Gate (A5)
-- Verifies ADR-0016 (purpose gate, INV-4) and ADR-0017 (document lifecycle +
-- crypto-shred erasure), and their integration with the S0.5 key substrate.
--
-- Exit criteria under test:
--   * the purpose gate FAILS CLOSED and blocks unconsented processing (INV-4)
--   * document commits emit events; versions are IMMUTABLE
--   * vaulting requires the S0.5 key substrate (protectable => shreddable)
--   * legal hold OVERRIDES deletion and erasure
--   * crypto-shred erasure: content unrecoverable, AUDIT INTACT, certificate sealed
--
-- Self-contained and rolled back.
-- =============================================================================
BEGIN;
SET LOCAL client_min_messages = notice;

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

DO $$
DECLARE
    u_alice uuid := 'a6000000-0000-4000-8000-000000000001';
    org     uuid := 'a6000000-0000-4000-8000-0000000000f1';
    ws      uuid := 'a6000000-0000-4000-8000-0000000000f2';
    subj_ref text := 'pseudonymous-rahul-001';
    dev     uuid; wsk uuid; subj_key uuid;
    doc1 uuid; doc2 uuid; consent uuid; share uuid; req uuid;
    n int := 1;
    v_cnt int; v_json jsonb; v_state text; v_ver int; v_txt text;
BEGIN
    -- Fixtures
    INSERT INTO auth.users(instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES ('00000000-0000-0000-0000-000000000000', u_alice, 'authenticated','authenticated','alice.s06@test.local','{}','{}',now(),now())
    ON CONFLICT (id) DO NOTHING;
    INSERT INTO public.organizations(id, name) VALUES (org, 'S06 Org') ON CONFLICT DO NOTHING;
    INSERT INTO public.workspaces(id, organization_id, name, slug, is_default)
    VALUES (ws, org, 'S06 WS', 's06-ws', true) ON CONFLICT DO NOTHING;
    INSERT INTO public.memberships(workspace_id, user_id, status) VALUES (ws, u_alice, 'active')
    ON CONFLICT DO NOTHING;

    -- S0.5 key substrate: enrol device, create workspace key, register subject key.
    PERFORM pg_temp.as_user(u_alice);
    dev := public.enroll_device_key('alice-dev', 'ALICE_PUB');
    wsk := public.create_workspace_key(ws, dev, 'WSK_WRAPPED', 'recoverable', 'ESCROW_WRAPPED');
    subj_key := public.register_subject_key(ws, subj_ref, 'SUBJ_WRAPPED');
    PERFORM pg_temp.as_postgres();

    -- ===== 1. Purpose gate FAILS CLOSED on an unknown purpose ================
    v_json := platform.purpose_gate(ws, subj_ref, 'NO_SUCH_PURPOSE', 1::smallint);
    IF (v_json->>'allowed')::boolean OR v_json->>'reason' <> 'unknown_purpose' THEN
        RAISE EXCEPTION 'FAIL % - gate allowed an unknown purpose: %', n, v_json;
    END IF;
    RAISE NOTICE 'ok % - purpose gate FAILS CLOSED on an unknown purpose', n; n := n + 1;

    -- ===== 2. No lawful basis => DENY ========================================
    v_json := platform.purpose_gate(ws, subj_ref, 'DOCUMENT_STORAGE', 1::smallint);
    IF (v_json->>'allowed')::boolean OR v_json->>'reason' <> 'no_lawful_basis' THEN
        RAISE EXCEPTION 'FAIL % - gate allowed processing with no basis: %', n, v_json;
    END IF;
    RAISE NOTICE 'ok % - no consent and no recorded basis => processing DENIED', n; n := n + 1;

    -- ===== 3. INV-4: vaulting is refused without a lawful basis ==============
    PERFORM pg_temp.as_user(u_alice);
    BEGIN
        PERFORM public.vault_document(ws, subj_ref, 'DOCKEY_WRAPPED', 'HASH1', 'r2://o1');
        PERFORM pg_temp.as_postgres();
        RAISE EXCEPTION 'FAIL % - a document was vaulted with no lawful basis (INV-4 breached)', n;
    EXCEPTION WHEN insufficient_privilege THEN
        PERFORM pg_temp.as_postgres();
        RAISE NOTICE 'ok % - INV-4: vaulting personal data is REFUSED without a lawful basis', n; n := n + 1;
    END;

    -- ===== 4. Consent lifecycle: request -> grant -> gate allows =============
    PERFORM pg_temp.as_user(u_alice);
    consent := public.request_consent(ws, subj_ref, 'DOCUMENT_STORAGE');
    PERFORM public.record_consent_decision(consent, 'grant');
    PERFORM pg_temp.as_postgres();

    v_json := platform.purpose_gate(ws, subj_ref, 'DOCUMENT_STORAGE', 1::smallint);
    IF NOT (v_json->>'allowed')::boolean OR v_json->>'basis' <> 'consent' THEN
        RAISE EXCEPTION 'FAIL % - gate denied after a granted consent: %', n, v_json;
    END IF;
    RAISE NOTICE 'ok % - consent granted => the gate allows, basis=consent', n; n := n + 1;

    -- ===== 5. Vaulting now succeeds; evidence is written =====================
    PERFORM pg_temp.as_user(u_alice);
    doc1 := public.vault_document(ws, subj_ref, 'DOCKEY1_WRAPPED', 'HASH1', 'r2://o1', 'PAN', 0.97);
    PERFORM pg_temp.as_postgres();

    SELECT state, current_version INTO v_state, v_ver FROM platform.documents WHERE id = doc1;
    IF v_state <> 'vaulted' OR v_ver <> 1 THEN
        RAISE EXCEPTION 'FAIL % - document state=% version=% (expected vaulted/1)', n, v_state, v_ver;
    END IF;
    SELECT count(*) INTO v_cnt FROM platform.processing_log
     WHERE workspace_id = ws AND subject_ref = subj_ref AND action = 'vault_document' AND lawful_basis = 'consent';
    IF v_cnt <> 1 THEN RAISE EXCEPTION 'FAIL % - expected 1 evidence row, got %', n, v_cnt; END IF;
    RAISE NOTICE 'ok % - document vaulted; tamper-evident processing evidence recorded (action->purpose->consent)', n; n := n + 1;

    -- ===== 6. Vaulting binds the S0.5 document key ==========================
    SELECT count(*) INTO v_cnt FROM platform.document_keys
     WHERE document_id = doc1 AND subject_key_id = subj_key AND status = 'active' AND wrapped_key IS NOT NULL;
    IF v_cnt <> 1 THEN RAISE EXCEPTION 'FAIL % - document key not bound to the subject key', n; END IF;
    RAISE NOTICE 'ok % - the wrapped document key is bound to the subject key (protectable => shreddable)', n; n := n + 1;

    -- ===== 7. Vaulting REQUIRES the S0.5 key substrate =======================
    PERFORM pg_temp.as_user(u_alice);
    PERFORM public.record_lawful_basis(ws, 'subject-with-no-key', 'DOCUMENT_STORAGE', 'contract', 'engagement letter');
    BEGIN
        PERFORM public.vault_document(ws, 'subject-with-no-key', 'K', 'H', 'r2://x');
        PERFORM pg_temp.as_postgres();
        RAISE EXCEPTION 'FAIL % - vaulted a document for a subject with no registered key', n;
    EXCEPTION WHEN check_violation THEN
        PERFORM pg_temp.as_postgres();
        RAISE NOTICE 'ok % - vaulting is refused when no S0.5 subject key exists (content must be shreddable)', n; n := n + 1;
    END;

    -- ===== 8. A recorded non-consent lawful basis also satisfies the gate ====
    v_json := platform.purpose_gate(ws, 'subject-with-no-key', 'DOCUMENT_STORAGE', 1::smallint);
    IF NOT (v_json->>'allowed')::boolean OR v_json->>'basis' <> 'contract' THEN
        RAISE EXCEPTION 'FAIL % - a recorded contract basis was not honoured: %', n, v_json;
    END IF;
    RAISE NOTICE 'ok % - a recorded non-consent lawful basis (contract) satisfies the gate', n; n := n + 1;

    -- ===== 9. A purpose only accepts bases it permits ========================
    PERFORM pg_temp.as_user(u_alice);
    BEGIN
        -- MARKETING permits ONLY consent.
        PERFORM public.record_lawful_basis(ws, subj_ref, 'MARKETING', 'contract', 'nope');
        PERFORM pg_temp.as_postgres();
        RAISE EXCEPTION 'FAIL % - recorded a basis the purpose does not permit', n;
    EXCEPTION WHEN check_violation THEN
        PERFORM pg_temp.as_postgres();
        RAISE NOTICE 'ok % - a purpose refuses a lawful basis it does not permit (MARKETING = consent only)', n; n := n + 1;
    END;

    -- ===== 10. Versions are IMMUTABLE ========================================
    PERFORM pg_temp.as_user(u_alice);
    v_ver := public.add_document_version(doc1, 'HASH2', 'r2://o1v2');
    PERFORM pg_temp.as_postgres();
    IF v_ver <> 2 THEN RAISE EXCEPTION 'FAIL % - expected version 2, got %', n, v_ver; END IF;

    BEGIN
        UPDATE platform.document_versions SET content_hash = 'TAMPERED' WHERE document_id = doc1 AND version = 1;
        RAISE EXCEPTION 'FAIL % - a committed document version was mutated', n;
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'ok % - document versions are IMMUTABLE-after-commit (a change is a new version)', n; n := n + 1;
    END;

    -- ===== 11. INV-4 on SHARING: refused without a basis for that purpose ====
    PERFORM pg_temp.as_user(u_alice);
    BEGIN
        -- There is consent for DOCUMENT_STORAGE, but none for MARKETING.
        PERFORM public.share_document(doc1, 'acme-corp', 'MARKETING');
        PERFORM pg_temp.as_postgres();
        RAISE EXCEPTION 'FAIL % - shared a document for a purpose with no lawful basis', n;
    EXCEPTION WHEN insufficient_privilege THEN
        PERFORM pg_temp.as_postgres();
        RAISE NOTICE 'ok % - INV-4: sharing is REFUSED for a purpose with no lawful basis', n; n := n + 1;
    END;

    -- ===== 12. Sharing with a basis succeeds and links its evidence ==========
    PERFORM pg_temp.as_user(u_alice);
    consent := public.request_consent(ws, subj_ref, 'DOCUMENT_SHARING');
    PERFORM public.record_consent_decision(consent, 'grant');
    share := public.share_document(doc1, 'acme-corp', 'DOCUMENT_SHARING');
    PERFORM pg_temp.as_postgres();

    SELECT count(*) INTO v_cnt FROM platform.document_shares s
      JOIN platform.processing_log p ON p.id = s.evidence_id
     WHERE s.id = share AND p.purpose_code = 'DOCUMENT_SHARING';
    IF v_cnt <> 1 THEN RAISE EXCEPTION 'FAIL % - the share is not linked to its processing evidence', n; END IF;
    RAISE NOTICE 'ok % - a lawful share succeeds and is linked to its processing evidence', n; n := n + 1;

    -- ===== 13. Withdrawal takes effect immediately ===========================
    PERFORM pg_temp.as_user(u_alice);
    PERFORM public.withdraw_consent(consent);
    PERFORM pg_temp.as_postgres();
    v_json := platform.purpose_gate(ws, subj_ref, 'DOCUMENT_SHARING', 1::smallint);
    IF (v_json->>'allowed')::boolean THEN
        RAISE EXCEPTION 'FAIL % - the gate still allows after consent withdrawal: %', n, v_json;
    END IF;
    RAISE NOTICE 'ok % - consent withdrawal takes effect immediately (the gate now denies)', n; n := n + 1;

    -- ===== 14. A withdrawn consent is terminal (append-only legal artifact) ==
    BEGIN
        UPDATE platform.consents SET status = 'active' WHERE id = consent;
        RAISE EXCEPTION 'FAIL % - a withdrawn consent was resurrected', n;
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'ok % - consents are append-only: a terminal state cannot be reversed', n; n := n + 1;
    END;

    -- ===== 15. LEGAL HOLD overrides deletion =================================
    PERFORM pg_temp.as_user(u_alice);
    PERFORM public.set_legal_hold(doc1, true);
    req := public.request_document_deletion(doc1, 'user request');
    BEGIN
        PERFORM public.complete_document_deletion(req);
        PERFORM pg_temp.as_postgres();
        RAISE EXCEPTION 'FAIL % - a document under legal hold was deleted', n;
    EXCEPTION WHEN check_violation THEN
        PERFORM pg_temp.as_postgres();
        RAISE NOTICE 'ok % - LEGAL HOLD overrides deletion (the law wins over the request)', n; n := n + 1;
    END;

    -- ===== 16. Release the hold => deletion crypto-shreds + seals a certificate
    PERFORM pg_temp.as_user(u_alice);
    PERFORM public.set_legal_hold(doc1, false);
    req := public.request_document_deletion(doc1, 'user request');
    v_json := public.complete_document_deletion(req);
    PERFORM pg_temp.as_postgres();

    SELECT wrapped_key, status INTO v_txt, v_state FROM platform.document_keys WHERE document_id = doc1;
    IF v_txt IS NOT NULL OR v_state <> 'shredded' THEN
        RAISE EXCEPTION 'FAIL % - the document key survived deletion (key=%, status=%)', n, v_txt, v_state;
    END IF;
    IF v_json->>'certificate_hash' IS NULL THEN
        RAISE EXCEPTION 'FAIL % - no sealed deletion certificate was issued', n;
    END IF;
    RAISE NOTICE 'ok % - deletion crypto-shreds the key and seals a tamper-evident certificate', n; n := n + 1;

    -- ===== 17. RIGHT TO ERASURE, end to end =================================
    -- A second document for the same subject, then erase the whole subject.
    PERFORM pg_temp.as_user(u_alice);
    doc2 := public.vault_document(ws, subj_ref, 'DOCKEY2_WRAPPED', 'HASH3', 'r2://o2', 'AADHAAR', 0.99);
    PERFORM pg_temp.as_postgres();

    -- Snapshot the audit BEFORE erasure.
    PERFORM platform.relay_outbox(1000);
    SELECT count(*) INTO v_cnt FROM platform.event_log
     WHERE workspace_id = ws AND type IN ('document.vaulted','consent.granted','document.shared');
    IF v_cnt < 3 THEN RAISE EXCEPTION 'FAIL % - expected pre-erasure audit history, found %', n, v_cnt; END IF;

    PERFORM pg_temp.as_user(u_alice);
    v_json := public.erase_subject(ws, subj_ref);
    PERFORM pg_temp.as_postgres();

    -- The subject key is gone; every document key of the subject cascaded.
    SELECT wrapped_key FROM platform.subject_keys WHERE id = subj_key INTO v_txt;
    IF v_txt IS NOT NULL THEN RAISE EXCEPTION 'FAIL % - the subject key survived erasure', n; END IF;
    SELECT count(*) INTO v_cnt FROM platform.document_keys
     WHERE subject_key_id = subj_key AND (wrapped_key IS NOT NULL OR status <> 'shredded');
    IF v_cnt <> 0 THEN RAISE EXCEPTION 'FAIL % - % document keys survived the erasure cascade', n, v_cnt; END IF;
    -- Every document of the subject is marked erased.
    SELECT count(*) INTO v_cnt FROM platform.documents
     WHERE workspace_id = ws AND subject_ref = subj_ref AND state <> 'erased';
    IF v_cnt <> 0 THEN RAISE EXCEPTION 'FAIL % - % documents were not marked erased', n, v_cnt; END IF;
    IF (v_json->>'irreversible')::boolean IS NOT TRUE OR v_json->>'certificate_hash' IS NULL THEN
        RAISE EXCEPTION 'FAIL % - erasure did not return an irreversible sealed certificate: %', n, v_json;
    END IF;
    RAISE NOTICE 'ok % - RIGHT TO ERASURE: subject key + all document keys shredded, documents erased, certificate sealed', n; n := n + 1;

    -- ===== 18. THE KEYSTONE: the immutable AUDIT SURVIVES the erasure ========
    PERFORM platform.relay_outbox(1000);
    SELECT count(*) INTO v_cnt FROM platform.event_log
     WHERE workspace_id = ws AND type = 'document.erased';
    IF v_cnt <> 1 THEN RAISE EXCEPTION 'FAIL % - the erasure itself was not recorded', n; END IF;
    -- ...and everything that happened BEFORE the erasure is still provable.
    SELECT count(*) INTO v_cnt FROM platform.event_log
     WHERE workspace_id = ws AND type IN ('document.vaulted','consent.granted','document.shared','processing.performed');
    IF v_cnt < 4 THEN
        RAISE EXCEPTION 'FAIL % - pre-erasure audit history was destroyed (found % events)', n, v_cnt;
    END IF;
    RAISE NOTICE 'ok % - the immutable audit chain SURVIVES erasure: provable WHAT happened, with no recoverable content', n; n := n + 1;

    -- ===== 19. Processing evidence is append-only ============================
    BEGIN
        DELETE FROM platform.processing_log WHERE workspace_id = ws;
        RAISE EXCEPTION 'FAIL % - processing evidence was deleted', n;
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'ok % - processing_log is append-only evidence (cannot be deleted or rewritten)', n; n := n + 1;
    END;

    PERFORM pg_temp.as_postgres();
    RAISE NOTICE 'DOCUMENT LIFECYCLE + PURPOSE GATE (S0.6) SUITE: ALL % CHECKS PASSED', n - 1;
END $$;

ROLLBACK;
