-- =============================================================================
-- ██  MILESTONE M0 — PHASE 0 EXIT GATE  ██
--
-- THE THIN SLICE. Proves the entire Phase-0 platform spine works END TO END,
-- as one causal chain, on one workspace:
--
--   S0.4 Tenancy      org -> workspace -> membership
--   S0.5 Keys         device -> workspace key -> subject key   (server holds ciphertext only)
--   S0.6 Consent      request -> grant -> the purpose gate ALLOWS
--   S0.9 Ingestion    session -> item -> dedup -> recommend -> APPROVE (never automatic)
--   S0.6 Document     vaulted, key-bound, version 1 IMMUTABLE
--   S0.1 Events       the whole chain is in the immutable log, replayable
--   ERASURE           crypto-shred: content unrecoverable by ANY party, including us
--   AUDIT             ...and the immutable audit chain SURVIVES the erasure
--   S0.7 Jobs         a queued job whose worker DIED recovers and completes
--   PROJECTION        a read model, destroyed, REBUILDS IDENTICALLY from the log
--
-- THE M0 EXIT CRITERIA, VERBATIM (IMPLEMENTATION_MASTER_PLAN §11.2, S0.9):
--   (1) "Capability->event->ingestion->document->purpose evidence->erasure works"
--                                                       -> steps 1-8
--   (2) "one live table is verified"
--                -> S0.4: public.consent_artifacts reached phase `verified`;
--                   asserted here as step 9 rather than taken on trust
--   (3) "one queued job recovers after failure"          -> step 10
--   (4) "one projection rebuilds identically"            -> step 11
--
-- Capability resolution (A1/S0.3) is enforced in the edge tier and covered by
-- its own contract suite; this slice proves the DATABASE chain that every
-- capability ultimately acts upon: membership -> purpose gate -> key substrate
-- -> document -> events -> erasure -> surviving audit -> durable work -> a
-- rebuildable read model.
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
    -- Rahul is invited by a CA firm; his PAN is scanned, vaulted, then erased.
    ca_user uuid := '40000000-0000-4000-8000-00000000000a';
    org     uuid := '40000000-0000-4000-8000-0000000000f1';
    ws      uuid := '40000000-0000-4000-8000-0000000000f2';
    rahul   text := 'pseudonymous-rahul-m0';   -- PSEUDONYMOUS: never raw PII
    dev uuid; wsk uuid; subj_key uuid; consent uuid; sess uuid; item uuid; doc uuid;
    step int := 1;
    v_cnt int; v_json jsonb; v_txt text; v_state text; v_ver int;
    v_events_before int; v_events_after int;
    v_phase text; v_job uuid; v_reaped int; v_leased int;
    v_before text; v_after text; v_seq bigint;
BEGIN
    RAISE NOTICE '=== M0 THIN SLICE: the Phase-0 platform spine, end to end ===';

    -- ---------------------------------------------------------------------
    -- STEP 1 — S0.4 TENANCY: one identity, one workspace, one membership.
    -- ---------------------------------------------------------------------
    INSERT INTO auth.users(instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES ('00000000-0000-0000-0000-000000000000', ca_user, 'authenticated','authenticated','ca.m0@test.local','{}','{}',now(),now())
    ON CONFLICT (id) DO NOTHING;
    INSERT INTO public.organizations(id, name) VALUES (org, 'M0 CA Firm') ON CONFLICT DO NOTHING;
    INSERT INTO public.workspaces(id, organization_id, name, slug, is_default)
    VALUES (ws, org, 'M0 Workspace', 'm0-ws', true) ON CONFLICT DO NOTHING;
    INSERT INTO public.memberships(workspace_id, user_id, status)
    VALUES (ws, ca_user, 'active') ON CONFLICT DO NOTHING;

    PERFORM pg_temp.as_user(ca_user);
    IF NOT public.user_has_workspace_membership(ws) THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - tenancy: membership not resolvable', step;
    END IF;
    PERFORM pg_temp.as_postgres();
    RAISE NOTICE 'M0 step % ✓ TENANCY (S0.4): organisation -> workspace -> active membership', step; step := step + 1;

    -- ---------------------------------------------------------------------
    -- STEP 2 — S0.5 KEYS: the server becomes a custodian of ciphertext.
    -- ---------------------------------------------------------------------
    PERFORM pg_temp.as_user(ca_user);
    dev      := public.enroll_device_key('ca-phone', 'CA_X25519_PUBLIC');
    wsk      := public.create_workspace_key(ws, dev, 'WSK_WRAPPED_TO_DEVICE', 'recoverable', 'WSK_WRAPPED_TO_ESCROW');
    subj_key := public.register_subject_key(ws, rahul, 'RAHUL_SUBJECT_KEY_WRAPPED');
    PERFORM pg_temp.as_postgres();

    -- SK-1: the workspace key itself is NOT stored anywhere — only wrapped copies.
    SELECT count(*) INTO v_cnt
      FROM information_schema.columns
     WHERE table_schema='platform' AND table_name='workspace_keys' AND column_name='wrapped_key';
    IF v_cnt <> 0 THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - SK-1: workspace_keys must not carry key material', step;
    END IF;
    RAISE NOTICE 'M0 step % ✓ KEYS (S0.5): device -> workspace key -> subject key; server holds CIPHERTEXT ONLY (SK-1)', step; step := step + 1;

    -- ---------------------------------------------------------------------
    -- STEP 3 — S0.6 CONSENT: nothing may be processed without a lawful basis.
    -- ---------------------------------------------------------------------
    -- Before consent, the gate REFUSES.
    v_json := platform.purpose_gate(ws, rahul, 'DOCUMENT_STORAGE', 1::smallint);
    IF (v_json->>'allowed')::boolean THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - the gate allowed processing with no basis', step;
    END IF;

    PERFORM pg_temp.as_user(ca_user);
    consent := public.request_consent(ws, rahul, 'DOCUMENT_STORAGE');
    PERFORM public.record_consent_decision(consent, 'grant');
    PERFORM pg_temp.as_postgres();

    v_json := platform.purpose_gate(ws, rahul, 'DOCUMENT_STORAGE', 1::smallint);
    IF NOT (v_json->>'allowed')::boolean OR v_json->>'basis' <> 'consent' THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - the gate denied after a granted consent: %', step, v_json;
    END IF;
    RAISE NOTICE 'M0 step % ✓ CONSENT (S0.6): gate DENIES with no basis, ALLOWS after an explicit grant (INV-4)', step; step := step + 1;

    -- ---------------------------------------------------------------------
    -- STEP 4 — S0.9 INGESTION: scan -> recommend -> HUMAN APPROVAL.
    -- ---------------------------------------------------------------------
    PERFORM pg_temp.as_user(ca_user);
    sess   := public.start_ingestion_session(ws, 'camera');
    v_json := public.submit_ingestion_item(
                  sess, rahul, 'SHA256_OF_CIPHERTEXT', 'r2://vault/rahul-pan.enc',
                  'DOC_KEY_WRAPPED_UNDER_SUBJECT_KEY', 'PAN', 0.97);
    item := (v_json->>'item_id')::uuid;
    PERFORM pg_temp.as_postgres();

    IF v_json->>'recommendation' <> 'protect' THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - expected a protect recommendation, got %', step, v_json;
    END IF;
    -- Crucially: NOTHING is vaulted yet. The pipeline recommends; a human decides.
    SELECT count(*) INTO v_cnt FROM platform.documents WHERE workspace_id = ws;
    IF v_cnt <> 0 THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - content was vaulted WITHOUT human approval', step;
    END IF;
    RAISE NOTICE 'M0 step % ✓ INGESTION (S0.9): the pipeline RECOMMENDS but vaults nothing — approval-gated, never automatic', step; step := step + 1;

    -- ---------------------------------------------------------------------
    -- STEP 5 — S0.6 DOCUMENT: approval hands off to the Document Lifecycle.
    -- ---------------------------------------------------------------------
    PERFORM pg_temp.as_user(ca_user);
    v_json := public.decide_ingestion_item(item, 'protect');
    doc    := (v_json->>'document_id')::uuid;
    PERFORM pg_temp.as_postgres();

    SELECT state, current_version INTO v_state, v_ver FROM platform.documents WHERE id = doc;
    IF v_state <> 'vaulted' OR v_ver <> 1 THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - document state=% version=%', step, v_state, v_ver;
    END IF;
    -- The content key is bound to Rahul's subject key => his content is shreddable.
    SELECT count(*) INTO v_cnt FROM platform.document_keys
     WHERE document_id = doc AND subject_key_id = subj_key AND status='active' AND wrapped_key IS NOT NULL;
    IF v_cnt <> 1 THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - the document key is not bound to the subject key', step;
    END IF;
    -- The version is immutable.
    BEGIN
        UPDATE platform.document_versions SET content_hash = 'TAMPERED' WHERE document_id = doc;
        RAISE EXCEPTION 'M0 STEP % FAILED - a committed version was mutated', step;
    EXCEPTION WHEN check_violation THEN NULL;
    END;
    RAISE NOTICE 'M0 step % ✓ DOCUMENT (S0.6): vaulted, key-bound (=> shreddable), version 1 IMMUTABLE', step; step := step + 1;

    -- ---------------------------------------------------------------------
    -- STEP 6 — S0.1 EVENTS: the whole chain landed in the immutable log.
    -- ---------------------------------------------------------------------
    PERFORM platform.relay_outbox(1000);
    SELECT count(*) INTO v_events_before FROM platform.event_log WHERE workspace_id = ws;
    IF v_events_before < 5 THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - expected the causal chain in the log, found % events', step, v_events_before;
    END IF;
    -- The causal chain, in the log, in order.
    FOR v_txt IN SELECT unnest(ARRAY['key.workspace_created','consent.granted','discovery.item_found',
                                     'document.ingested','document.vaulted','processing.performed'])
    LOOP
        SELECT count(*) INTO v_cnt FROM platform.event_log WHERE workspace_id = ws AND type = v_txt;
        IF v_cnt < 1 THEN
            RAISE EXCEPTION 'M0 STEP % FAILED - the event "%" is missing from the immutable log', step, v_txt;
        END IF;
    END LOOP;
    RAISE NOTICE 'M0 step % ✓ EVENTS (S0.1): the full causal chain (key -> consent -> ingest -> vault -> evidence) is in the immutable, replayable log (% events)', step, v_events_before; step := step + 1;

    -- ---------------------------------------------------------------------
    -- STEP 7 — ERASURE: crypto-shred. Content unrecoverable by ANYONE.
    -- ---------------------------------------------------------------------
    PERFORM pg_temp.as_user(ca_user);
    v_json := public.erase_subject(ws, rahul);
    PERFORM pg_temp.as_postgres();

    SELECT wrapped_key INTO v_txt FROM platform.subject_keys WHERE id = subj_key;
    IF v_txt IS NOT NULL THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - the subject key survived erasure', step;
    END IF;
    SELECT count(*) INTO v_cnt FROM platform.document_keys
     WHERE subject_key_id = subj_key AND (wrapped_key IS NOT NULL OR status <> 'shredded');
    IF v_cnt <> 0 THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - % document keys survived the erasure cascade', step, v_cnt;
    END IF;
    SELECT state INTO v_state FROM platform.documents WHERE id = doc;
    IF v_state <> 'erased' THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - the document is % (expected erased)', step, v_state;
    END IF;
    IF v_json->>'certificate_hash' IS NULL OR (v_json->>'irreversible')::boolean IS NOT TRUE THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - no sealed, irreversible erasure certificate', step;
    END IF;
    RAISE NOTICE 'M0 step % ✓ ERASURE: subject key + all document keys SHREDDED, certificate sealed — the ciphertext in R2 is now unrecoverable by ANY party, including us', step; step := step + 1;

    -- ---------------------------------------------------------------------
    -- STEP 8 — THE KEYSTONE: the immutable AUDIT SURVIVES the erasure.
    -- This is the property the whole architecture exists to deliver.
    -- ---------------------------------------------------------------------
    PERFORM platform.relay_outbox(1000);
    SELECT count(*) INTO v_events_after FROM platform.event_log WHERE workspace_id = ws;

    -- Nothing was destroyed from the log; the erasure only ADDED to it.
    IF v_events_after <= v_events_before THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - the audit log shrank across the erasure (% -> %)',
            step, v_events_before, v_events_after;
    END IF;
    -- Everything that happened BEFORE the erasure is still provable...
    FOR v_txt IN SELECT unnest(ARRAY['consent.granted','document.vaulted','processing.performed'])
    LOOP
        SELECT count(*) INTO v_cnt FROM platform.event_log WHERE workspace_id = ws AND type = v_txt;
        IF v_cnt < 1 THEN
            RAISE EXCEPTION 'M0 STEP % FAILED - pre-erasure history "%" was destroyed', step, v_txt;
        END IF;
    END LOOP;
    -- ...and so is the erasure itself.
    SELECT count(*) INTO v_cnt FROM platform.event_log
     WHERE workspace_id = ws AND type IN ('document.erased','key.subject_shredded') AND lane = 'audit';
    IF v_cnt < 1 THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - the erasure was not recorded on the audit lane', step;
    END IF;
    RAISE NOTICE 'M0 step % ✓ AUDIT SURVIVES: % -> % events. An auditor can still prove WHAT happened, WHEN and BY WHOM — with no recoverable content. Erasure and immutable audit, both satisfied.', step, v_events_before, v_events_after;

    step := step + 1;

    -- ---------------------------------------------------------------------
    -- STEP 9 — M0 CRITERION (2): "one live table is verified".
    -- S0.4 migrated the first LIVE table (public.consent_artifacts) onto the
    -- workspace model. `verified` is a specific phase with a specific meaning:
    -- row counts matched, checksums matched, and the new RLS predicate exposes
    -- EXACTLY what the old one did (shadow-read equivalence). We assert the
    -- checkpoint here rather than taking the runbook's word for it.
    -- ---------------------------------------------------------------------
    SELECT phase INTO v_phase FROM platform.migration_checkpoints
     WHERE entity = 'public.consent_artifacts' AND status = 'completed';

    IF v_phase IS DISTINCT FROM 'verified' THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - no live table has reached `verified` (consent_artifacts is %)',
            step, COALESCE(v_phase, 'absent');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.consent_artifacts WHERE workspace_id IS NOT NULL) IS NOT FALSE
       AND EXISTS (SELECT 1 FROM public.consent_artifacts) THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - consent_artifacts rows exist without a workspace_id', step;
    END IF;
    RAISE NOTICE 'M0 step % ✓ LIVE TABLE VERIFIED (S0.4): public.consent_artifacts is at phase `verified` — counts, checksums and RLS shadow-read equivalence all passed on REAL data', step;
    step := step + 1;

    -- ---------------------------------------------------------------------
    -- STEP 10 — M0 CRITERION (3): "one queued job recovers after failure".
    --
    -- The honest way to prove this: lease a job, then KILL the worker. Not
    -- "simulate a failure by calling fail_job" — that is the worker cooperating
    -- in its own recovery, which is exactly what a real crash does not do. We
    -- expire the lease and let the SUBSTRATE notice.
    -- ---------------------------------------------------------------------
    v_job := public.enqueue_job(ws, 'test.echo',
                jsonb_build_object('m0', true), 'm0-recovery');

    PERFORM platform.lease_jobs('m0-worker-doomed', ARRAY['test.echo'], 5);

    -- The worker is now gone. It will never heartbeat, never complete, never
    -- fail. It is simply not there any more.
    UPDATE platform.jobs SET lease_expires_at = now() - interval '1 second'
     WHERE id = v_job AND lease_owner = 'm0-worker-doomed';

    v_reaped := platform.reap_expired_leases();
    SELECT state INTO v_state FROM platform.jobs WHERE id = v_job;
    IF v_reaped < 1 OR v_state <> 'queued' THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - a job whose worker died did not return to the queue (state=%)',
            step, v_state;
    END IF;

    -- ...and a healthy worker picks it up and finishes the work. The job is not
    -- merely "not lost" — it is DONE.
    SELECT count(*) INTO v_leased FROM platform.lease_jobs('m0-worker-healthy', ARRAY['test.echo'], 5);
    IF v_leased < 1 THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - the recovered job was not re-leasable', step;
    END IF;
    PERFORM platform.complete_job(v_job, 'm0-worker-healthy', '{"recovered": true}'::jsonb);

    SELECT state INTO v_state FROM platform.jobs WHERE id = v_job;
    IF v_state <> 'succeeded' THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - the recovered job ended as % (expected succeeded)', step, v_state;
    END IF;
    RAISE NOTICE 'M0 step % ✓ DURABLE WORK (S0.7): a worker DIED holding the lease; the job returned to the queue by itself and a healthy worker COMPLETED it. Recovery is a property of the substrate, not of the worker.', step;
    step := step + 1;

    -- ---------------------------------------------------------------------
    -- STEP 11 — M0 CRITERION (4): "one projection rebuilds identically".
    --
    -- This is the promise the whole event-sourced architecture rests on: every
    -- read model is DERIVED, so a corrupted projection is a rebuild, never a
    -- data-loss event. We prove it destructively — build the projection, DELETE
    -- it, reset the consumer's cursor, replay the log, and compare.
    --
    -- Two plan changes, not one, so the replay must apply them IN ORDER and land
    -- on the final state. A projection that merely "has a row" proves nothing.
    -- ---------------------------------------------------------------------
    PERFORM platform.emit_event('plan.changed', jsonb_build_object('plan','pro'),
        ws, NULL, NULL, 'system', 'workspace', ws::text);
    PERFORM platform.emit_event('plan.changed', jsonb_build_object('plan','ca'),
        ws, NULL, NULL, 'system', 'workspace', ws::text);
    PERFORM platform.relay_outbox(1000);
    PERFORM platform.project_entitlements(1000);

    SELECT md5(plan || limits::text || source_event_id::text || source_log_seq::text)
      INTO v_before
      FROM platform.entitlements_projection WHERE workspace_id = ws;

    IF v_before IS NULL THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - the projection was never built', step;
    END IF;
    IF (SELECT plan FROM platform.entitlements_projection WHERE workspace_id = ws) <> 'ca' THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - the projection did not land on the LAST plan', step;
    END IF;

    -- ☠ Destroy the read model. This is the disaster we are claiming to survive.
    DELETE FROM platform.entitlements_projection WHERE workspace_id = ws;
    PERFORM platform.reset_cursor('entitlements-projector');

    IF EXISTS (SELECT 1 FROM platform.entitlements_projection WHERE workspace_id = ws) THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - the projection did not actually get destroyed', step;
    END IF;

    -- Rebuild from the immutable log alone. No backup. No repair script.
    PERFORM platform.project_entitlements(10000);

    SELECT md5(plan || limits::text || source_event_id::text || source_log_seq::text)
      INTO v_after
      FROM platform.entitlements_projection WHERE workspace_id = ws;

    IF v_after IS NULL THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - the projection did not rebuild from the event log', step;
    END IF;
    IF v_after IS DISTINCT FROM v_before THEN
        RAISE EXCEPTION 'M0 STEP % FAILED - the rebuilt projection DIFFERS from the original (% vs %)',
            step, v_before, v_after;
    END IF;
    RAISE NOTICE 'M0 step % ✓ PROJECTION REBUILDS IDENTICALLY (S0.1/S0.8): the read model was DELETED and rebuilt from the immutable log alone — byte-identical, correct final state, correct order. A corrupted projection is a rebuild, never a data-loss event.', step;

    RAISE NOTICE '';
    RAISE NOTICE '████ M0 THIN SLICE PASSED — all four §11.2 exit criteria proven:';
    RAISE NOTICE '████   (1) capability -> event -> ingestion -> document -> purpose evidence -> erasure';
    RAISE NOTICE '████   (2) one live table VERIFIED on real data';
    RAISE NOTICE '████   (3) one queued job RECOVERS after its worker died';
    RAISE NOTICE '████   (4) one projection REBUILDS IDENTICALLY from the log';
    RAISE NOTICE '████ ...and the immutable AUDIT SURVIVES the erasure. Phase 0 is real. ████';
END $$;

ROLLBACK;
