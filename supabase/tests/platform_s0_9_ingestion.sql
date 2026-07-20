-- =============================================================================
-- Platform S0.9 — Unified Ingestion Pipeline (A3) test suite
-- Verifies ADR-0014.
--
--   * ONE pipeline, MANY adapters (adding a source = a new adapter row)
--   * the pipeline is always READY; ADAPTERS carry the maturity (D2)
--   * EARLY_ACCESS adapters are waitlist cards and CANNOT ingest
--   * CROSS-SOURCE DEDUP: the same content from gallery AND gmail collapses
--   * vaulting is APPROVAL-GATED, never automatic (D8) — and the approval path
--     inherits A6's purpose gate (INV-4) and S0.5 key requirement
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
LANGUAGE plpgsql AS $$ BEGIN PERFORM set_config('role','postgres',true); END $$;

DO $$
DECLARE
    u    uuid := 'a7000000-0000-4000-8000-000000000001';
    org  uuid := 'a7000000-0000-4000-8000-0000000000f1';
    ws   uuid := 'a7000000-0000-4000-8000-0000000000f2';
    subj text := 'pseudonymous-subject-s07';
    dev uuid; wsk uuid; sk uuid; sess uuid; sess2 uuid;
    n int := 1;
    v_cnt int; v_json jsonb; v_txt text; doc uuid; item uuid;
BEGIN
    INSERT INTO auth.users(instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES ('00000000-0000-0000-0000-000000000000', u, 'authenticated','authenticated','s07@test.local','{}','{}',now(),now())
    ON CONFLICT (id) DO NOTHING;
    INSERT INTO public.organizations(id, name) VALUES (org, 'S07 Org') ON CONFLICT DO NOTHING;
    INSERT INTO public.workspaces(id, organization_id, name, slug, is_default)
    VALUES (ws, org, 'S07 WS', 's07-ws', true) ON CONFLICT DO NOTHING;
    INSERT INTO public.memberships(workspace_id, user_id, status) VALUES (ws, u, 'active') ON CONFLICT DO NOTHING;

    -- Key substrate (S0.5) + lawful basis (S0.6) so vaulting can succeed.
    PERFORM pg_temp.as_user(u);
    dev := public.enroll_device_key('d', 'PUB');
    wsk := public.create_workspace_key(ws, dev, 'WSK', 'recoverable', 'ESC');
    sk  := public.register_subject_key(ws, subj, 'SUBJ_WRAPPED');
    PERFORM public.record_lawful_basis(ws, subj, 'DOCUMENT_STORAGE', 'contract', 'engagement letter');
    PERFORM pg_temp.as_postgres();

    -- ===== 1. The adapter registry makes D2's maturity map DATA ==============
    SELECT count(*) INTO v_cnt FROM platform.source_adapters WHERE maturity = 'READY';
    IF v_cnt < 4 THEN RAISE EXCEPTION 'FAIL % - expected READY device adapters, got %', n, v_cnt; END IF;
    SELECT maturity INTO v_txt FROM platform.source_adapters WHERE adapter = 'gmail';
    IF v_txt <> 'BETA' THEN RAISE EXCEPTION 'FAIL % - gmail maturity is % (expected BETA per D2)', n, v_txt; END IF;
    SELECT maturity INTO v_txt FROM platform.source_adapters WHERE adapter = 'onedrive';
    IF v_txt <> 'PREVIEW' THEN RAISE EXCEPTION 'FAIL % - onedrive should be PREVIEW', n; END IF;
    RAISE NOTICE 'ok % - adapters carry the D2 maturity (gdrive READY, gmail BETA, onedrive PREVIEW) — the pipeline is always READY', n; n := n + 1;

    -- ===== 2. EARLY_ACCESS adapters CANNOT ingest (waitlist, not software) ===
    PERFORM pg_temp.as_user(u);
    BEGIN
        PERFORM public.start_ingestion_session(ws, 'desktop_agent');
        PERFORM pg_temp.as_postgres();
        RAISE EXCEPTION 'FAIL % - an EARLY_ACCESS adapter was allowed to ingest', n;
    EXCEPTION WHEN check_violation THEN
        PERFORM pg_temp.as_postgres();
        RAISE NOTICE 'ok % - EARLY_ACCESS adapters (desktop agent) are waitlist cards and cannot ingest (D2)', n; n := n + 1;
    END;

    -- ===== 3. Submit via the camera adapter: recommend, do NOT auto-vault ====
    PERFORM pg_temp.as_user(u);
    sess := public.start_ingestion_session(ws, 'camera');
    v_json := public.submit_ingestion_item(sess, subj, 'HASH_PAN_001', 'r2://pan1', 'DOCKEY_1', 'PAN', 0.97);
    PERFORM pg_temp.as_postgres();

    item := (v_json->>'item_id')::uuid;
    IF v_json->>'state' <> 'recommended' OR v_json->>'recommendation' <> 'protect' THEN
        RAISE EXCEPTION 'FAIL % - expected recommended/protect, got %', n, v_json;
    END IF;
    SELECT count(*) INTO v_cnt FROM platform.documents WHERE workspace_id = ws;
    IF v_cnt <> 0 THEN
        RAISE EXCEPTION 'FAIL % - a document was vaulted WITHOUT approval (blind automation)', n;
    END IF;
    RAISE NOTICE 'ok % - high confidence RECOMMENDS "protect" but vaults nothing: approval-gated, never automatic (D8)', n; n := n + 1;

    -- ===== 4. Low confidence recommends review (never blind delete) ==========
    PERFORM pg_temp.as_user(u);
    v_json := public.submit_ingestion_item(sess, subj, 'HASH_BLURRY', 'r2://b', 'DOCKEY_B', 'UNKNOWN', 0.30);
    PERFORM pg_temp.as_postgres();
    IF v_json->>'recommendation' <> 'review' THEN
        RAISE EXCEPTION 'FAIL % - low confidence should recommend review, got %', n, v_json->>'recommendation';
    END IF;
    RAISE NOTICE 'ok % - low confidence recommends REVIEW (the pipeline never blind-deletes)', n; n := n + 1;

    -- ===== 5. Approval hands off to A6 and vaults ============================
    PERFORM pg_temp.as_user(u);
    v_json := public.decide_ingestion_item(item, 'protect');
    PERFORM pg_temp.as_postgres();
    doc := (v_json->>'document_id')::uuid;
    IF doc IS NULL THEN RAISE EXCEPTION 'FAIL % - approval did not vault a document', n; END IF;
    SELECT state INTO v_txt FROM platform.documents WHERE id = doc;
    IF v_txt <> 'vaulted' THEN RAISE EXCEPTION 'FAIL % - document state % (expected vaulted)', n, v_txt; END IF;
    -- ...and the A6 handoff bound the S0.5 document key.
    SELECT count(*) INTO v_cnt FROM platform.document_keys
     WHERE document_id = doc AND status = 'active' AND wrapped_key IS NOT NULL;
    IF v_cnt <> 1 THEN RAISE EXCEPTION 'FAIL % - the vaulted document has no bound key', n; END IF;
    RAISE NOTICE 'ok % - approval hands off to A6: document vaulted, S0.5 key bound, purpose gate satisfied', n; n := n + 1;

    -- ===== 6. CROSS-SOURCE DEDUP: the same content from a DIFFERENT adapter ==
    -- This is the whole reason the pipeline must be unified. The same PAN, now
    -- arriving from Gmail, must collapse to the document scanned by the camera.
    PERFORM pg_temp.as_user(u);
    sess2 := public.start_ingestion_session(ws, 'gmail');
    v_json := public.submit_ingestion_item(sess2, subj, 'HASH_PAN_001', 'r2://gmail-copy', 'DOCKEY_2', 'PAN', 0.99);
    PERFORM pg_temp.as_postgres();

    IF v_json->>'state' <> 'duplicate' THEN
        RAISE EXCEPTION 'FAIL % - the same content from another adapter was NOT deduped: %', n, v_json;
    END IF;
    IF (v_json->>'duplicate_of')::uuid <> doc THEN
        RAISE EXCEPTION 'FAIL % - duplicate points at the wrong document', n;
    END IF;
    IF v_json->>'recommendation' <> 'ignore' THEN
        RAISE EXCEPTION 'FAIL % - a duplicate should recommend ignore', n;
    END IF;
    RAISE NOTICE 'ok % - CROSS-SOURCE DEDUP: the same PAN from camera and Gmail collapses to ONE document', n; n := n + 1;

    -- ===== 7. Discard path ==================================================
    PERFORM pg_temp.as_user(u);
    v_json := public.decide_ingestion_item((v_json->>'item_id')::uuid, 'ignore');
    PERFORM pg_temp.as_postgres();
    IF v_json->>'state' <> 'ignored' THEN RAISE EXCEPTION 'FAIL % - ignore did not mark the item ignored', n; END IF;
    SELECT count(*) INTO v_cnt FROM platform.documents WHERE workspace_id = ws;
    IF v_cnt <> 1 THEN RAISE EXCEPTION 'FAIL % - the ignored duplicate created a second document', n; END IF;
    RAISE NOTICE 'ok % - an ignored duplicate creates no second document', n; n := n + 1;

    -- ===== 8. An item cannot be decided twice ===============================
    PERFORM pg_temp.as_user(u);
    BEGIN
        PERFORM public.decide_ingestion_item(item, 'protect');
        PERFORM pg_temp.as_postgres();
        RAISE EXCEPTION 'FAIL % - an already-approved item was decided again', n;
    EXCEPTION WHEN check_violation THEN
        PERFORM pg_temp.as_postgres();
        RAISE NOTICE 'ok % - an item cannot be decided twice', n; n := n + 1;
    END;

    -- ===== 9. INV-4 still governs the approval path ==========================
    -- A subject with a key but NO lawful basis cannot be vaulted, even via the
    -- pipeline: the approval gate inherits A6's purpose gate.
    PERFORM pg_temp.as_user(u);
    PERFORM public.register_subject_key(ws, 'subject-no-basis', 'SUBJ2_WRAPPED');
    v_json := public.submit_ingestion_item(sess, 'subject-no-basis', 'HASH_X', 'r2://x', 'DOCKEY_X', 'PAN', 0.99);
    BEGIN
        PERFORM public.decide_ingestion_item((v_json->>'item_id')::uuid, 'protect');
        PERFORM pg_temp.as_postgres();
        RAISE EXCEPTION 'FAIL % - the pipeline vaulted a document with no lawful basis (INV-4 bypassed)', n;
    EXCEPTION WHEN insufficient_privilege THEN
        PERFORM pg_temp.as_postgres();
        RAISE NOTICE 'ok % - INV-4 is NOT bypassable via the pipeline: approval still requires a lawful basis', n; n := n + 1;
    END;

    -- ===== 10. Connectors: registration + sync are evented ===================
    PERFORM pg_temp.as_user(u);
    DECLARE v_conn uuid;
    BEGIN
        v_conn := public.register_connector(ws, 'gdrive', 'WRAPPED_OAUTH_TOKEN');
        PERFORM public.record_connector_sync(v_conn, 42, 'cursor-abc');
        PERFORM pg_temp.as_postgres();
        SELECT items_found, sync_cursor INTO v_cnt, v_txt FROM platform.connectors WHERE id = v_conn;
        IF v_cnt <> 42 OR v_txt <> 'cursor-abc' THEN
            RAISE EXCEPTION 'FAIL % - connector sync not recorded (items=%, cursor=%)', n, v_cnt, v_txt;
        END IF;
        -- Credentials are stored WRAPPED, never in plaintext.
        SELECT wrapped_credentials INTO v_txt FROM platform.connectors WHERE id = v_conn;
        IF v_txt <> 'WRAPPED_OAUTH_TOKEN' THEN
            RAISE EXCEPTION 'FAIL % - connector credentials not stored as submitted ciphertext', n;
        END IF;
    END;
    RAISE NOTICE 'ok % - connectors register with WRAPPED credentials and sync is evented (incremental cursor)', n; n := n + 1;

    PERFORM pg_temp.as_postgres();
    RAISE NOTICE 'UNIFIED INGESTION PIPELINE (S0.9) SUITE: ALL % CHECKS PASSED', n - 1;
END $$;

ROLLBACK;
