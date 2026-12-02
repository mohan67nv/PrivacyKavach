-- =============================================================================
-- S0.8 — AI/model + policy/usage foundations
--
-- Each check maps to a phrase in the frozen exit criteria (§11.2):
--   "B6 ROUTES ON-DEVICE OCR/CLASSIFY/PII with REGISTRY/CALIBRATION and
--    PURPOSE-GATED FALLBACK; B7 EVALUATES MINIMUM RULES; D13 USAGE COUNTER,
--    FREE-TIER DEFAULTS and the C1 TRIAL-ELIGIBILITY CONTRACT work WITHOUT
--    SYNCHRONOUS BILLING"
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
    v_org  uuid := '08000000-0000-4000-8000-0000000000f1';
    v_ws   uuid := '08000000-0000-4000-8000-0000000000f2';
    v_user uuid := '08000000-0000-4000-8000-000000000001';
    v_dev  uuid; v_wsk uuid;
BEGIN
    INSERT INTO auth.users(instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES ('00000000-0000-0000-0000-000000000000', v_user, 'authenticated','authenticated','s08@test.local','{}','{}',now(),now())
    ON CONFLICT (id) DO NOTHING;
    INSERT INTO public.organizations(id, name) VALUES (v_org, 'S08 Org') ON CONFLICT DO NOTHING;
    INSERT INTO public.workspaces(id, organization_id, name, slug, is_default)
    VALUES (v_ws, v_org, 'S08 WS', 's08-ws', true) ON CONFLICT DO NOTHING;
    INSERT INTO public.memberships(workspace_id, user_id, status) VALUES (v_ws, v_user, 'active')
    ON CONFLICT DO NOTHING;

    PERFORM pg_temp.as_user(v_user);
    v_dev := public.enroll_device_key('s08-dev', 'S08_PUB');
    v_wsk := public.create_workspace_key(v_ws, v_dev, 'WSK', 'strict', NULL);
    PERFORM public.register_subject_key(v_ws, 'subject-s08', 'SUBJ_WRAPPED');
    PERFORM pg_temp.as_postgres();

    CREATE TEMP TABLE fx(k text PRIMARY KEY, v uuid) ON COMMIT DROP;
    INSERT INTO fx VALUES ('ws', v_ws), ('org', v_org), ('user', v_user);
END $fix$;

-- The checks switch role to `authenticated` to exercise the real auth path, so
-- the fixture table has to be readable from there too.
GRANT SELECT ON fx TO authenticated;

CREATE OR REPLACE FUNCTION pg_temp.fx(k text) RETURNS uuid
LANGUAGE sql STABLE AS $$ SELECT v FROM fx WHERE fx.k = $1 $$;

-- ================================================ 1 — B6 ROUTES ON-DEVICE FIRST ==
-- D8, the founding AI decision: OCR, classification and PII detection run ON THE
-- DEVICE. Not "usually". Not "on the paid tier". The privacy posture never varies
-- by tier — so we do not even consult the purpose gate, because nothing leaves.
DO $$
DECLARE r jsonb; task text;
BEGIN
    FOREACH task IN ARRAY ARRAY['ocr','classify','pii'] LOOP
        r := platform.route_ai_task(pg_temp.fx('ws'), task);
        IF r->>'execution' <> 'on_device' THEN
            RAISE EXCEPTION 'FAIL 1: task % routed to % — it must run ON DEVICE', task, r->>'execution';
        END IF;
        IF (r->>'cost_per_1k')::numeric <> 0 THEN
            RAISE EXCEPTION 'FAIL 1: on-device task % has a marginal cost', task;
        END IF;
    END LOOP;
    RAISE NOTICE 'ok 1  B6 ON-DEVICE FIRST — ocr/classify/pii all route on_device at zero marginal cost (D8)';
END $$;

-- ======================================= 2 — CLOUD MUST BE EARNED: CLASS-3 OPT-IN ==
-- `summarize` has no on-device model, so it WANTS the cloud. It does not get it.
-- The workspace has not opted in to server-side processing (S0.5 Class-3), and
-- the ABSENCE of an opt-in is a NO, not a maybe.
DO $$
DECLARE r jsonb;
BEGIN
    r := platform.route_ai_task(pg_temp.fx('ws'), 'summarize', 'subject-s08', 'AI_SUMMARY', 1::smallint);
    IF r->>'execution' <> 'refused' OR r->>'reason' <> 'class3_not_opted_in' THEN
        RAISE EXCEPTION 'FAIL 2: cloud task was allowed without a Class-3 opt-in (%)', r;
    END IF;
    RAISE NOTICE 'ok 2  CLOUD IS EARNED (a) — no Class-3 opt-in => REFUSED, not silently downgraded';
END $$;

-- ================================== 3 — CLOUD MUST BE EARNED: THE PURPOSE GATE ==
-- Now the workspace HAS opted in. That is still not enough: INV-4 stands. Without
-- a lawful basis for this subject and purpose, the purpose gate refuses — and the
-- AI gateway cannot route around it.
DO $$
DECLARE r jsonb;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('user'));
    PERFORM public.set_workspace_privacy_policy(pg_temp.fx('ws'), true);
    PERFORM pg_temp.as_postgres();

    r := platform.route_ai_task(pg_temp.fx('ws'), 'summarize', 'subject-s08', 'AI_SUMMARY', 1::smallint);
    IF r->>'execution' <> 'refused' OR r->>'reason' <> 'purpose_denied' THEN
        RAISE EXCEPTION 'FAIL 3: cloud routing bypassed INV-4 (%)', r;
    END IF;
    RAISE NOTICE 'ok 3  CLOUD IS EARNED (b) — opted in, but NO LAWFUL BASIS => the purpose gate still refuses (INV-4 is not routable-around)';
END $$;

-- ============================== 4 — WITH CONSENT, THE CLOUD FALLBACK IS ALLOWED ==
-- Both conditions met: the workspace opted in AND the subject consented to this
-- purpose. Only now does the gateway route to the cloud — and it says so.
DO $$
DECLARE c uuid; r jsonb;
BEGIN
    PERFORM pg_temp.as_user(pg_temp.fx('user'));
    c := public.request_consent(pg_temp.fx('ws'), 'subject-s08', 'AI_SUMMARY');
    PERFORM public.record_consent_decision(c, 'grant');
    PERFORM pg_temp.as_postgres();

    r := platform.route_ai_task(pg_temp.fx('ws'), 'summarize', 'subject-s08', 'AI_SUMMARY', 1::smallint);
    IF r->>'execution' <> 'cloud' OR r->>'reason' <> 'cloud_consented' THEN
        RAISE EXCEPTION 'FAIL 4: consented cloud task was not routed to cloud (%)', r;
    END IF;
    IF (r->>'cost_per_1k')::numeric <= 0 THEN
        RAISE EXCEPTION 'FAIL 4: a cloud model must carry a cost';
    END IF;
    RAISE NOTICE 'ok 4  PURPOSE-GATED FALLBACK — opted in AND consented => cloud is allowed, and priced';
END $$;

-- ========================================================= 5 — CALIBRATION (B6) ==
-- A raw 0.9 from a small on-device model and a 0.9 from a large cloud model do
-- not mean the same thing. S0.9's `recommend_action` acts on that number at a
-- 0.90 threshold — so calibration is what makes the threshold a PRODUCT decision
-- instead of an accident of whichever model happens to be loaded.
DO $$
DECLARE v_cal numeric; v_id numeric;
BEGIN
    -- classify carries a real calibration (a=1.15, b=-0.05): it must MOVE the value.
    v_cal := platform.calibrate_confidence('classify', 'kavach-cls-1.2', 0.90);
    IF v_cal IS NULL THEN RAISE EXCEPTION 'FAIL 5: calibration returned NULL'; END IF;
    IF v_cal = 0.90 THEN
        RAISE EXCEPTION 'FAIL 5: a calibrated model returned its raw score unchanged';
    END IF;
    IF v_cal < 0 OR v_cal > 1 THEN
        RAISE EXCEPTION 'FAIL 5: calibrated confidence % is outside [0,1]', v_cal;
    END IF;

    -- An identity calibration (a=1, b=0) must be a no-op, not noise.
    v_id := platform.calibrate_confidence('pii', 'kavach-pii-1.1', 0.75);
    IF abs(v_id - 0.75) > 0.001 THEN
        RAISE EXCEPTION 'FAIL 5: identity calibration changed 0.75 into %', v_id;
    END IF;
    RAISE NOTICE 'ok 5  CALIBRATION — per-model calibration maps raw -> comparable (classify 0.90 -> %); identity is a no-op', v_cal;
END $$;

-- ============================================ 6 — THE EVAL GATE BLOCKS REGRESSION ==
-- "The new model is better, trust me" is not a deployment strategy. A candidate
-- that scores worse than the incumbent CANNOT be promoted — and the blocked
-- attempt is an AUDIT event, because someone trying to ship a worse model is
-- exactly the thing you want a record of.
DO $$
DECLARE r jsonb; v_active text; ev int;
BEGIN
    -- A candidate that REGRESSES (0.85 vs the incumbent's 0.912).
    INSERT INTO platform.model_registry(model_key, version, execution, cost_per_1k, maturity, active)
    VALUES ('classify', 'kavach-cls-2.0-bad', 'on_device', 0, 'BETA', false);
    INSERT INTO platform.model_evals(model_key, version, dataset, accuracy, precision_, recall)
    VALUES ('classify', 'kavach-cls-2.0-bad', 'synthetic-v1', 0.8500, 0.8400, 0.8300);

    r := platform.promote_model('classify', 'kavach-cls-2.0-bad');
    IF (r->>'allowed')::boolean THEN
        RAISE EXCEPTION 'FAIL 6: a REGRESSING model was promoted (%)', r;
    END IF;
    IF r->>'reason' <> 'eval_regression' THEN
        RAISE EXCEPTION 'FAIL 6: blocked for the wrong reason (%)', r->>'reason';
    END IF;

    SELECT version INTO v_active FROM platform.model_registry
     WHERE model_key = 'classify' AND execution = 'on_device' AND active;
    IF v_active <> 'kavach-cls-1.2' THEN
        RAISE EXCEPTION 'FAIL 6: the incumbent was displaced by a blocked candidate (%)', v_active;
    END IF;

    SELECT count(*) INTO ev FROM platform.outbox WHERE type = 'model.promotion_blocked';
    IF ev < 1 THEN RAISE EXCEPTION 'FAIL 6: a blocked promotion was SILENT'; END IF;

    -- An UNEVALUATED model is also not a safe model.
    INSERT INTO platform.model_registry(model_key, version, execution, cost_per_1k, active)
    VALUES ('classify', 'kavach-cls-3.0-untested', 'on_device', 0, false);
    r := platform.promote_model('classify', 'kavach-cls-3.0-untested');
    IF (r->>'allowed')::boolean OR r->>'reason' <> 'no_eval_for_candidate' THEN
        RAISE EXCEPTION 'FAIL 6: an UNEVALUATED model was promoted (%)', r;
    END IF;

    RAISE NOTICE 'ok 6  EVAL GATE — a regressing model is BLOCKED (audit event), the incumbent survives, and an unevaluated model cannot ship';
END $$;

-- ================================================== 7 — A BETTER MODEL PROMOTES ==
DO $$
DECLARE r jsonb; v_active text; n_active int;
BEGIN
    INSERT INTO platform.model_registry(model_key, version, execution, cost_per_1k, maturity, active)
    VALUES ('classify', 'kavach-cls-2.1-good', 'on_device', 0, 'BETA', false);
    INSERT INTO platform.model_evals(model_key, version, dataset, accuracy, precision_, recall)
    VALUES ('classify', 'kavach-cls-2.1-good', 'synthetic-v1', 0.9450, 0.9400, 0.9300);

    r := platform.promote_model('classify', 'kavach-cls-2.1-good');
    IF NOT (r->>'allowed')::boolean THEN
        RAISE EXCEPTION 'FAIL 7: a BETTER model was blocked (%)', r;
    END IF;

    SELECT version INTO v_active FROM platform.model_registry
     WHERE model_key = 'classify' AND execution = 'on_device' AND active;
    IF v_active <> 'kavach-cls-2.1-good' THEN
        RAISE EXCEPTION 'FAIL 7: promotion did not swap the active version (%)', v_active;
    END IF;

    -- Exactly ONE active version per (model_key, execution). Two would mean the
    -- product's behaviour depends on which row the planner returns first.
    SELECT count(*) INTO n_active FROM platform.model_registry
     WHERE model_key = 'classify' AND execution = 'on_device' AND active;
    IF n_active <> 1 THEN RAISE EXCEPTION 'FAIL 7: % active versions', n_active; END IF;

    RAISE NOTICE 'ok 7  PROMOTION — a model that beats the incumbent promotes, atomically, exactly one active version';
END $$;

-- ============================ 8 — FREE-TIER DEFAULTS WITHOUT SYNCHRONOUS BILLING ==
-- THE FROZEN CONSTRAINT: A1 reads entitlements as an EVENT-PROJECTED READ MODEL,
-- never synchronously. So a workspace Billing has never heard of does not error
-- and does not get unlimited — it gets the FREE TIER. Fail-closed means failing
-- to the SMALLEST entitlement.
DO $$
DECLARE e jsonb;
BEGIN
    IF EXISTS (SELECT 1 FROM platform.entitlements_projection WHERE workspace_id = pg_temp.fx('ws')) THEN
        RAISE EXCEPTION 'FAIL 8: the fixture workspace already has a projection row';
    END IF;

    e := platform.resolve_entitlements(pg_temp.fx('ws'));
    IF e->>'plan' <> 'free' THEN
        RAISE EXCEPTION 'FAIL 8: an unprojected workspace resolved to plan % (expected free)', e->>'plan';
    END IF;
    IF (e->'limits'->>'ai_analysis')::int <> 20 THEN
        RAISE EXCEPTION 'FAIL 8: free-tier ai_analysis limit is %', e->'limits'->>'ai_analysis';
    END IF;
    RAISE NOTICE 'ok 8  FREE-TIER DEFAULTS — no projection row is not an error, it is the FREE TIER (never-widen)';
END $$;

-- ============================== 9 — ENTITLEMENTS ARE PROJECTED FROM EVENTS ONLY ==
-- A plan change arrives as a `plan.changed` EVENT and is projected. No synchronous
-- call into Billing exists anywhere in this path — which is why authorization
-- keeps resolving when Razorpay is down.
DO $$
DECLARE e jsonb; n int; v_src uuid;
BEGIN
    PERFORM platform.emit_event('plan.changed',
        jsonb_build_object('plan', 'ca'), pg_temp.fx('ws'), NULL, NULL, 'system',
        'workspace', pg_temp.fx('ws')::text);
    PERFORM platform.relay_outbox();

    n := platform.project_entitlements();
    IF n < 1 THEN RAISE EXCEPTION 'FAIL 9: the projector consumed nothing'; END IF;

    e := platform.resolve_entitlements(pg_temp.fx('ws'));
    IF e->>'plan' <> 'ca' THEN
        RAISE EXCEPTION 'FAIL 9: the plan.changed event did not project (plan=%)', e->>'plan';
    END IF;
    IF (e->'limits'->>'ai_analysis')::int <> 2000 THEN
        RAISE EXCEPTION 'FAIL 9: ca limits did not project (%)', e->'limits';
    END IF;

    -- Provenance: the projection must trace back to the event that produced it,
    -- or it is a projection you cannot rebuild or trust.
    SELECT source_event_id INTO v_src FROM platform.entitlements_projection
     WHERE workspace_id = pg_temp.fx('ws');
    IF v_src IS NULL THEN
        RAISE EXCEPTION 'FAIL 9: the projection has no source event';
    END IF;
    RAISE NOTICE 'ok 9  EVENT-PROJECTED ENTITLEMENTS — plan.changed -> projection -> resolve (NO synchronous Billing call), with provenance';
END $$;

-- ======================================================== 10 — D13 USAGE COUNTER ==
-- The meter fails CLOSED at the limit. Downgrade to free (20), spend 20, and the
-- 21st is refused — not throttled, not billed, refused.
DO $$
DECLARE r jsonb; i int;
BEGIN
    -- Move to free by projecting a plan.changed, exactly as Billing would.
    PERFORM platform.emit_event('plan.changed', jsonb_build_object('plan','free'),
        pg_temp.fx('ws'), NULL, NULL, 'system', 'workspace', pg_temp.fx('ws')::text);
    PERFORM platform.relay_outbox();
    PERFORM platform.project_entitlements();

    FOR i IN 1..20 LOOP
        r := platform.consume_usage(pg_temp.fx('ws'), 'ai_analysis', 1);
        IF NOT (r->>'allowed')::boolean THEN
            RAISE EXCEPTION 'FAIL 10: refused at unit % of an allowance of 20', i;
        END IF;
    END LOOP;

    r := platform.consume_usage(pg_temp.fx('ws'), 'ai_analysis', 1);
    IF (r->>'allowed')::boolean THEN
        RAISE EXCEPTION 'FAIL 10: the 21st analysis was allowed on a 20-unit plan';
    END IF;
    IF r->>'reason' <> 'limit_reached' THEN
        RAISE EXCEPTION 'FAIL 10: refused for the wrong reason (%)', r->>'reason';
    END IF;

    -- The refusal must not have consumed a unit.
    IF (SELECT used FROM platform.usage_counters
         WHERE workspace_id = pg_temp.fx('ws') AND metric = 'ai_analysis'
           AND period = to_char(now(),'YYYY-MM')) <> 20 THEN
        RAISE EXCEPTION 'FAIL 10: a REFUSED request still consumed a unit';
    END IF;
    RAISE NOTICE 'ok 10 D13 USAGE COUNTER — 20 allowed, the 21st REFUSED (fails closed), and the refusal consumes nothing';
END $$;

-- ================================================== 11 — D13: NEVER METER DOCUMENTS ==
-- The founding pricing decision (D13): we meter AI ANALYSES, never DOCUMENTS.
-- Metering documents would price people out of protecting their own data, which
-- inverts the entire product. This is a CHECK CONSTRAINT, not a code review note:
-- a future engineer cannot casually start metering documents.
DO $$
DECLARE v_blocked boolean := false;
BEGIN
    BEGIN
        INSERT INTO platform.usage_counters(workspace_id, period, metric, used)
        VALUES (pg_temp.fx('ws'), to_char(now(),'YYYY-MM'), 'documents', 1);
    EXCEPTION WHEN check_violation THEN
        v_blocked := true;
    END;
    IF NOT v_blocked THEN
        RAISE EXCEPTION 'FAIL 11: DOCUMENTS CAN BE METERED — D13 is violated at the schema level';
    END IF;
    RAISE NOTICE 'ok 11 D13 — `documents` is NOT a meterable metric; the database itself refuses (never meter documents)';
END $$;

-- ============================================ 12 — C1 TRIAL ELIGIBILITY (no Billing) ==
-- Eligibility is consumed ONCE. Otherwise "start a trial" is an infinite free tier.
DO $$
DECLARE e jsonb; ent jsonb; v_denied boolean := false;
BEGIN
    e := platform.trial_eligibility(pg_temp.fx('ws'));
    IF NOT (e->>'eligible')::boolean THEN
        RAISE EXCEPTION 'FAIL 12: a free workspace that has never trialled is ineligible (%)', e;
    END IF;

    PERFORM pg_temp.as_user(pg_temp.fx('user'));
    ent := public.start_trial(pg_temp.fx('ws'), 14);
    PERFORM pg_temp.as_postgres();

    -- An active trial LENDS the pro limits without changing the plan.
    IF NOT (ent->>'trial_active')::boolean THEN
        RAISE EXCEPTION 'FAIL 12: the trial did not activate (%)', ent;
    END IF;
    IF (ent->'limits'->>'ai_analysis')::int <> 500 THEN
        RAISE EXCEPTION 'FAIL 12: the trial did not lend the pro limits (%)', ent->'limits';
    END IF;
    IF ent->>'plan' <> 'free' THEN
        RAISE EXCEPTION 'FAIL 12: the trial changed the PLAN (it must only lend limits)';
    END IF;

    -- And it cannot be taken twice.
    e := platform.trial_eligibility(pg_temp.fx('ws'));
    IF (e->>'eligible')::boolean THEN
        RAISE EXCEPTION 'FAIL 12: the trial is still available after being consumed';
    END IF;

    PERFORM pg_temp.as_user(pg_temp.fx('user'));
    BEGIN
        PERFORM public.start_trial(pg_temp.fx('ws'), 14);
    EXCEPTION WHEN check_violation THEN v_denied := true;
    END;
    PERFORM pg_temp.as_postgres();
    IF NOT v_denied THEN
        RAISE EXCEPTION 'FAIL 12: a second trial was granted — the free tier is now infinite';
    END IF;

    RAISE NOTICE 'ok 12 C1 TRIAL — eligible once; the trial LENDS pro limits without changing the plan; a second trial is refused. No Billing call anywhere.';
END $$;

-- ================================================= 13 — B7 EVALUATES MINIMUM RULES ==
-- Policies are DATA. A health record inherits the 7-year rule; the default rule
-- also matches. MOST-RESTRICTIVE WINS — and here that means the *default* 5-year
-- retention beats the health rule's 7 years, because a privacy engine that
-- resolves conflicts in the PERMISSIVE direction is not a privacy engine.
DO $$
DECLARE d uuid; r jsonb; o platform.obligations;
BEGIN
    INSERT INTO platform.documents(workspace_id, subject_ref, state, data_class, created_by, classification)
    VALUES (pg_temp.fx('ws'), 'subject-s08', 'vaulted', 2, pg_temp.fx('user'), 'health_record')
    RETURNING id INTO d;

    r := platform.evaluate_policies(d);

    IF (r->>'policies_matched')::int < 2 THEN
        RAISE EXCEPTION 'FAIL 13: expected the default AND the health policy to match (got %)',
            r->>'policies_matched';
    END IF;

    -- The health policy says 2555 days; the default says 1825. The SHORTER wins.
    IF (r->>'retention_days')::int <> 1825 THEN
        RAISE EXCEPTION 'FAIL 13: conflict resolved to % days — the MOST RESTRICTIVE (1825) must win',
            r->>'retention_days';
    END IF;
    IF NOT (r->>'consent_required')::boolean OR NOT (r->>'encryption_required')::boolean THEN
        RAISE EXCEPTION 'FAIL 13: obligations did not latch on (%)', r;
    END IF;

    SELECT * INTO o FROM platform.obligations WHERE document_id = d AND kind = 'retention';
    IF o.due_at IS NULL THEN RAISE EXCEPTION 'FAIL 13: no retention obligation was emitted'; END IF;

    -- Re-evaluation is idempotent: obligations upsert, they do not duplicate.
    PERFORM platform.evaluate_policies(d);
    IF (SELECT count(*) FROM platform.obligations WHERE document_id = d AND kind = 'retention') <> 1 THEN
        RAISE EXCEPTION 'FAIL 13: re-evaluation duplicated the obligation';
    END IF;

    RAISE NOTICE 'ok 13 B7 MINIMUM RULES — policies are data; conflicts resolve MOST-RESTRICTIVE (1825 < 2555); obligations emitted; re-evaluation idempotent';
END $$;

-- ================================== 14 — AN UNMATCHED DOCUMENT IS NEVER "COMPLIANT" ==
-- If no policy matched, that is not "no obligations". It is a document we cannot
-- vouch for, and it is flagged — never silently treated as compliant.
DO $$
DECLARE d uuid; r jsonb; ev int;
BEGIN
    -- A workspace-scoped policy set that matches nothing this document is.
    INSERT INTO platform.policies(workspace_id, name, scope, obligation, priority, enabled)
    VALUES (pg_temp.fx('ws'), 'disable defaults for this check', '{"classification":"__never__"}'::jsonb,
            '{"retention_days": 1}'::jsonb, 1, true);

    UPDATE platform.policies SET enabled = false WHERE workspace_id IS NULL;

    INSERT INTO platform.documents(workspace_id, subject_ref, state, data_class, created_by, classification)
    VALUES (pg_temp.fx('ws'), 'subject-s08', 'vaulted', 2, pg_temp.fx('user'), 'unknown_thing')
    RETURNING id INTO d;

    r := platform.evaluate_policies(d);
    IF NOT (r->'violations' @> '["no_policy_matched"]'::jsonb) THEN
        RAISE EXCEPTION 'FAIL 14: an unmatched document was not flagged (%)', r;
    END IF;

    SELECT count(*) INTO ev FROM platform.outbox
     WHERE type = 'policy.violated' AND payload->>'document_id' = d::text;
    IF ev < 1 THEN RAISE EXCEPTION 'FAIL 14: the violation was silent'; END IF;

    UPDATE platform.policies SET enabled = true WHERE workspace_id IS NULL;
    RAISE NOTICE 'ok 14 B7 FAIL-VISIBLE — a document no policy matched is FLAGGED for review, never silently compliant';
END $$;

-- ============================================= 15 — THE RETENTION STATE MACHINE ==
-- A document is never silently deleted at expiry: active -> warn -> grace ->
-- deletion_requested, and A6 (which still honours legal hold) takes it from there.
DO $$
DECLARE d uuid; o platform.obligations; n int; ev int;
BEGIN
    INSERT INTO platform.documents(workspace_id, subject_ref, state, data_class, created_by, classification)
    VALUES (pg_temp.fx('ws'), 'subject-s08', 'vaulted', 2, pg_temp.fx('user'), 'aadhaar')
    RETURNING id INTO d;
    PERFORM platform.evaluate_policies(d);

    -- Bring the deadline inside the warning window.
    UPDATE platform.obligations SET due_at = now() + interval '10 days'
     WHERE document_id = d AND kind = 'retention';
    n := platform.sweep_retention(30, 7);

    SELECT * INTO o FROM platform.obligations WHERE document_id = d AND kind = 'retention';
    IF o.state <> 'warn' THEN
        RAISE EXCEPTION 'FAIL 15: an approaching deadline gave state % (expected warn)', o.state;
    END IF;
    SELECT count(*) INTO ev FROM platform.outbox
     WHERE type = 'retention.warning' AND payload->>'document_id' = d::text;
    IF ev < 1 THEN RAISE EXCEPTION 'FAIL 15: the retention warning was silent'; END IF;

    -- Past due -> grace, not deletion.
    UPDATE platform.obligations SET due_at = now() - interval '1 day' WHERE id = o.id;
    PERFORM platform.sweep_retention(30, 7);
    SELECT * INTO o FROM platform.obligations WHERE id = o.id;
    IF o.state <> 'grace' THEN
        RAISE EXCEPTION 'FAIL 15: an expired obligation went to % (expected grace)', o.state;
    END IF;

    -- Grace elapsed -> deletion_requested. STILL not deleted: A6 decides, and A6
    -- honours legal hold.
    UPDATE platform.obligations SET due_at = now() - interval '30 days' WHERE id = o.id;
    PERFORM platform.sweep_retention(30, 7);
    SELECT * INTO o FROM platform.obligations WHERE id = o.id;
    IF o.state <> 'deletion_requested' THEN
        RAISE EXCEPTION 'FAIL 15: after grace the state is % (expected deletion_requested)', o.state;
    END IF;

    IF (SELECT state FROM platform.documents WHERE id = d) <> 'vaulted' THEN
        RAISE EXCEPTION 'FAIL 15: THE POLICY ENGINE DELETED A DOCUMENT — it may only REQUEST deletion';
    END IF;

    RAISE NOTICE 'ok 15 RETENTION MACHINE — active -> warn (evented) -> grace -> deletion_requested; B7 REQUESTS deletion, it never performs it';
END $$;

DO $$ BEGIN
    RAISE NOTICE '████ S0.8 PASSED — B6 (on-device-first routing · calibration · purpose-gated cloud fallback · eval-gated promotion), B7 (minimum rules · most-restrictive conflicts · retention machine), D13/C1 (free-tier defaults · usage meter fails closed · never meter documents · trial eligibility) — ALL WITHOUT A SYNCHRONOUS BILLING CALL ████';
END $$;

ROLLBACK;
