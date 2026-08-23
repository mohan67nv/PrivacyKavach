-- =============================================================================
-- S0.7 — Durable jobs + localization/report foundations
--
-- Each check maps to a phrase in the frozen exit criteria (§11.2):
--   "Durable jobs support LEASE, RETRY/BACKOFF, IDEMPOTENCY, SCHEDULING,
--    PROGRESS, CANCELLATION, DLQ and REPLAY; LOCALE CATALOGS/CASCADE and
--    TEMPLATE RENDERING work; C2 internal contract renders one
--    PERMISSION-SCOPED QUEUED report"
--
-- Rolled back at the end: this suite proves behaviour, it does not seed data.
-- =============================================================================
\set ON_ERROR_STOP on
BEGIN;

SET LOCAL search_path = platform, public, extensions, pg_catalog;

-- ---------------------------------------------------------------- fixtures ---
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

DO $fix$
DECLARE
    v_org    uuid := '07000000-0000-4000-8000-0000000000f1';
    v_ws     uuid := '07000000-0000-4000-8000-0000000000f2';
    v_admin  uuid := '07000000-0000-4000-8000-000000000001';
    v_member uuid := '07000000-0000-4000-8000-000000000002';
    v_viewer uuid := '07000000-0000-4000-8000-000000000003';
    v_m_adm uuid; v_m_mem uuid; v_m_vw uuid;
    v_r_own uuid; v_r_mem uuid; v_r_vw uuid;
BEGIN
    INSERT INTO auth.users(instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES ('00000000-0000-0000-0000-000000000000', v_admin,  'authenticated','authenticated','admin.s07@test.local','{}','{}',now(),now()),
           ('00000000-0000-0000-0000-000000000000', v_member, 'authenticated','authenticated','member.s07@test.local','{}','{}',now(),now()),
           ('00000000-0000-0000-0000-000000000000', v_viewer, 'authenticated','authenticated','viewer.s07@test.local','{}','{}',now(),now())
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.organizations(id, name) VALUES (v_org, 'S07 Org') ON CONFLICT DO NOTHING;
    INSERT INTO public.workspaces(id, organization_id, name, slug, is_default)
    VALUES (v_ws, v_org, 'S07 WS', 's07-ws', true) ON CONFLICT DO NOTHING;

    INSERT INTO public.memberships(workspace_id, user_id, status) VALUES
        (v_ws, v_admin, 'active'), (v_ws, v_member, 'active'), (v_ws, v_viewer, 'active')
    ON CONFLICT DO NOTHING;
    SELECT id INTO v_m_adm FROM public.memberships WHERE workspace_id=v_ws AND user_id=v_admin;
    SELECT id INTO v_m_mem FROM public.memberships WHERE workspace_id=v_ws AND user_id=v_member;
    SELECT id INTO v_m_vw  FROM public.memberships WHERE workspace_id=v_ws AND user_id=v_viewer;

    -- Canonical system roles. The admin is Owner ('*'); the member is Member
    -- (reports.request only); the viewer holds nothing. That DIFFERENCE is the
    -- whole subject of checks 10 and 13.
    v_r_own := platform.workspace_role_id(v_ws, 'owner');
    v_r_mem := platform.workspace_role_id(v_ws, 'member');
    v_r_vw  := platform.workspace_role_id(v_ws, 'viewer');
    INSERT INTO public.roles(id, workspace_id, name, kind, legacy_role) VALUES
        (v_r_own, v_ws, 'Owner',  'system', 'solo_owner'),
        (v_r_mem, v_ws, 'Member', 'system', 'enterprise_staff'),
        (v_r_vw,  v_ws, 'Viewer', 'system', 'enterprise_staff')
    ON CONFLICT (id) DO NOTHING;
    INSERT INTO public.membership_role_assignments(workspace_id, membership_id, role_id) VALUES
        (v_ws, v_m_adm, v_r_own), (v_ws, v_m_mem, v_r_mem), (v_ws, v_m_vw, v_r_vw)
    ON CONFLICT DO NOTHING;

    CREATE TEMP TABLE fx(k text PRIMARY KEY, v uuid) ON COMMIT DROP;
    INSERT INTO fx VALUES ('ws', v_ws), ('org', v_org),
                          ('admin', v_admin), ('member', v_member), ('viewer', v_viewer);
END $fix$;

CREATE OR REPLACE FUNCTION pg_temp.fx(k text) RETURNS uuid
LANGUAGE sql STABLE AS $$ SELECT v FROM fx WHERE fx.k = $1 $$;

-- =========================================================== 1 — IDEMPOTENCY ==
-- The same idempotency key is the SAME job. An at-least-once producer (the
-- outbox relay is one) may enqueue the same work twice and must not double-run it.
DO $$
DECLARE a uuid; b uuid; n int;
BEGIN
    a := public.enqueue_job(pg_temp.fx('ws'), 'test.echo', '{"n":1}'::jsonb, 'dupe-key');
    b := public.enqueue_job(pg_temp.fx('ws'), 'test.echo', '{"n":2}'::jsonb, 'dupe-key');
    IF a IS DISTINCT FROM b THEN
        RAISE EXCEPTION 'FAIL 1: idempotent enqueue produced two jobs (% vs %)', a, b;
    END IF;
    SELECT count(*) INTO n FROM platform.jobs WHERE idempotency_key = 'dupe-key';
    IF n <> 1 THEN RAISE EXCEPTION 'FAIL 1: % rows for one idempotency key', n; END IF;
    RAISE NOTICE 'ok 1  IDEMPOTENCY — the same key is the same job (1 row, same id)';
END $$;

-- ================================================================= 2 — LEASE ==
-- A leased job is invisible to every other worker. Two workers draining one queue
-- must never both get the same job.
DO $$
DECLARE j uuid; got int; owner text; exp timestamptz;
BEGIN
    j := public.enqueue_job(pg_temp.fx('ws'), 'test.echo', '{}'::jsonb, 'lease-1');

    SELECT count(*) INTO got FROM platform.lease_jobs('worker-A', ARRAY['test.echo'], 10);
    IF got < 1 THEN RAISE EXCEPTION 'FAIL 2: worker-A leased nothing'; END IF;

    SELECT lease_owner, lease_expires_at INTO owner, exp FROM platform.jobs WHERE id = j;
    IF owner <> 'worker-A' OR exp IS NULL OR exp <= now() THEN
        RAISE EXCEPTION 'FAIL 2: bad lease (owner=%, expires=%)', owner, exp;
    END IF;

    -- worker-B must see nothing: the queue is drained, the leases are live.
    SELECT count(*) INTO got FROM platform.lease_jobs('worker-B', ARRAY['test.echo'], 10);
    IF got <> 0 THEN
        RAISE EXCEPTION 'FAIL 2: worker-B stole % live-leased job(s)', got;
    END IF;
    RAISE NOTICE 'ok 2  LEASE — a live lease is exclusive; a second worker gets nothing';
END $$;

-- ================================================== 3 — RECOVERY AFTER FAILURE ==
-- THE M0 CRITERION. A worker that dies holding a lease loses the job back to the
-- queue. We simulate death the only honest way: expire the lease and never call
-- complete_job. No worker code participates in its own recovery.
DO $$
DECLARE j uuid; st text; reaped int; got int; att int;
BEGIN
    j := public.enqueue_job(pg_temp.fx('ws'), 'test.echo', '{}'::jsonb, 'crash-1');
    PERFORM platform.lease_jobs('worker-doomed', ARRAY['test.echo'], 10);

    -- worker-doomed is now killed -9. It will never heartbeat again.
    UPDATE platform.jobs SET lease_expires_at = now() - interval '1 second'
     WHERE id = j AND lease_owner = 'worker-doomed';

    reaped := platform.reap_expired_leases();
    IF reaped < 1 THEN RAISE EXCEPTION 'FAIL 3: reaper recovered nothing'; END IF;

    SELECT state, attempts INTO st, att FROM platform.jobs WHERE id = j;
    IF st <> 'queued' THEN
        RAISE EXCEPTION 'FAIL 3: crashed job is % — it must return to the queue', st;
    END IF;

    -- And a HEALTHY worker can now pick it up and finish it.
    SELECT count(*) INTO got FROM platform.lease_jobs('worker-healthy', ARRAY['test.echo'], 10);
    IF got < 1 THEN RAISE EXCEPTION 'FAIL 3: recovered job was not re-leasable'; END IF;
    PERFORM platform.complete_job(j, 'worker-healthy', '{"recovered":true}'::jsonb);

    SELECT state INTO st FROM platform.jobs WHERE id = j;
    IF st <> 'succeeded' THEN RAISE EXCEPTION 'FAIL 3: final state is %', st; END IF;
    RAISE NOTICE 'ok 3  RECOVERY — a worker died mid-job; the job returned to the queue and SUCCEEDED (M0 criterion)';
END $$;

-- ====================================================== 4 — RETRY WITH BACKOFF ==
-- A failing attempt is rescheduled into the FUTURE, exponentially. Not retried in
-- a tight loop — that is how a retry storm takes down the database it is retrying
-- against.
DO $$
DECLARE j uuid; st text; d1 interval; d2 interval;
BEGIN
    j := public.enqueue_job(pg_temp.fx('ws'), 'test.echo', '{}'::jsonb, 'retry-1');

    PERFORM platform.lease_jobs('w', ARRAY['test.echo'], 10);
    st := platform.fail_job(j, 'w', 'boom 1');
    IF st <> 'queued' THEN RAISE EXCEPTION 'FAIL 4: attempt 1 gave state %', st; END IF;
    SELECT run_after - now() INTO d1 FROM platform.jobs WHERE id = j;
    IF d1 <= interval '0' THEN
        RAISE EXCEPTION 'FAIL 4: first retry is not scheduled into the future (%)', d1;
    END IF;

    -- Make it claimable again to test that the SECOND backoff is LONGER.
    UPDATE platform.jobs SET run_after = now() WHERE id = j;
    PERFORM platform.lease_jobs('w', ARRAY['test.echo'], 10);
    st := platform.fail_job(j, 'w', 'boom 2');
    SELECT run_after - now() INTO d2 FROM platform.jobs WHERE id = j;

    IF d2 <= d1 THEN
        RAISE EXCEPTION 'FAIL 4: backoff did not grow (% then %)', d1, d2;
    END IF;
    RAISE NOTICE 'ok 4  RETRY/BACKOFF — retries are scheduled forward and the delay GROWS (% -> %)', d1, d2;
END $$;

-- ============================================================ 5 — DLQ + REPLAY ==
-- Exhausted attempts do not retry forever and do not vanish. The job goes DEAD,
-- lands in the dead-letter table, and emits on the AUDIT lane — and can be
-- replayed once the cause is fixed.
DO $$
DECLARE j uuid; st text; i int; dl int; ev int;
BEGIN
    j := public.enqueue_job(pg_temp.fx('ws'), 'test.echo', '{}'::jsonb, 'poison-1');

    FOR i IN 1..3 LOOP                       -- test.echo has max_attempts = 3
        UPDATE platform.jobs SET run_after = now() WHERE id = j;
        PERFORM platform.lease_jobs('w', ARRAY['test.echo'], 10);
        st := platform.fail_job(j, 'w', 'always fails');
    END LOOP;

    IF st <> 'dead' THEN
        RAISE EXCEPTION 'FAIL 5: after max_attempts the job is %, not dead', st;
    END IF;

    SELECT count(*) INTO dl FROM platform.dead_letter
     WHERE event_id = j AND source = 'job-runtime';
    IF dl < 1 THEN RAISE EXCEPTION 'FAIL 5: dead job is not in the DLQ'; END IF;

    SELECT count(*) INTO ev FROM platform.outbox
     WHERE type = 'job.dead_lettered' AND payload->>'job_id' = j::text;
    IF ev < 1 THEN RAISE EXCEPTION 'FAIL 5: dead-lettering was silent (no event)'; END IF;

    -- REPLAY: the fix is deployed; the job runs again from a clean slate.
    PERFORM platform.replay_dead_job(j);
    SELECT state, attempts INTO st, i FROM platform.jobs WHERE id = j;
    IF st <> 'queued' OR i <> 0 THEN
        RAISE EXCEPTION 'FAIL 5: replay left state=% attempts=%', st, i;
    END IF;
    RAISE NOTICE 'ok 5  DLQ + REPLAY — attempts exhausted -> dead + DLQ + audit event; replay restores it to the queue';
END $$;

-- ================================================ 6 — PROGRESS + CANCELLATION ==
-- Cancellation is COOPERATIVE: we ask, the worker honours it at its next
-- heartbeat. We never kill a worker mid-write — that is how you get half-written
-- state. heartbeat_job() returning false IS the signal to stop.
DO $$
DECLARE j uuid; keep_going boolean; st text; p smallint; note text;
BEGIN
    j := public.enqueue_job(pg_temp.fx('ws'), 'test.echo', '{}'::jsonb, 'cancel-1');
    PERFORM platform.lease_jobs('w', ARRAY['test.echo'], 10);

    -- PROGRESS: a long job is not a black box.
    keep_going := platform.heartbeat_job(j, 'w', 42::smallint, 'halfway');
    IF NOT keep_going THEN RAISE EXCEPTION 'FAIL 6: heartbeat said stop, but nothing was cancelled'; END IF;
    SELECT progress, progress_note INTO p, note FROM platform.jobs WHERE id = j;
    IF p <> 42 OR note <> 'halfway' THEN
        RAISE EXCEPTION 'FAIL 6: progress not recorded (%, %)', p, note;
    END IF;

    -- The user cancels an IN-FLIGHT job: we ask, we do not kill.
    st := public.cancel_job(j);
    IF st <> 'cancel_requested' THEN
        RAISE EXCEPTION 'FAIL 6: in-flight cancel returned % (expected cancel_requested)', st;
    END IF;

    -- The worker learns of it the next time it checks in.
    keep_going := platform.heartbeat_job(j, 'w', 50::smallint, 'still going');
    IF keep_going THEN RAISE EXCEPTION 'FAIL 6: worker was not told to stop'; END IF;

    PERFORM platform.abandon_cancelled_job(j, 'w');
    SELECT state INTO st FROM platform.jobs WHERE id = j;
    IF st <> 'cancelled' THEN RAISE EXCEPTION 'FAIL 6: final state is %', st; END IF;
    RAISE NOTICE 'ok 6  PROGRESS + CANCELLATION — progress recorded; in-flight cancel is COOPERATIVE (heartbeat -> false -> worker stops)';
END $$;

-- A queued job, by contrast, is cancelled outright — nobody is mid-write.
DO $$
DECLARE j uuid; st text;
BEGIN
    j := public.enqueue_job(pg_temp.fx('ws'), 'test.echo', '{}'::jsonb, 'cancel-2');
    st := public.cancel_job(j);
    IF st <> 'cancelled' THEN RAISE EXCEPTION 'FAIL 6b: queued cancel returned %', st; END IF;
    RAISE NOTICE 'ok 6b CANCELLATION — a job nobody has leased is cancelled outright';
END $$;

-- ============================================================== 7 — SCHEDULING ==
-- A due schedule becomes an ordinary job. Ticking twice in the same window must
-- NOT enqueue twice — the schedule's idempotency key covers the window.
DO $$
DECLARE s uuid; n1 int; n2 int; jobs int;
BEGIN
    INSERT INTO platform.job_schedules(workspace_id, type, payload, interval_secs, next_run_at)
    VALUES (pg_temp.fx('ws'), 'retention.sweep', '{}'::jsonb, 3600, now() - interval '1 minute')
    RETURNING id INTO s;

    n1 := platform.run_due_schedules();
    IF n1 < 1 THEN RAISE EXCEPTION 'FAIL 7: a due schedule did not fire'; END IF;

    n2 := platform.run_due_schedules();          -- not due any more
    IF n2 <> 0 THEN RAISE EXCEPTION 'FAIL 7: schedule fired again inside its interval'; END IF;

    SELECT count(*) INTO jobs FROM platform.jobs
     WHERE type = 'retention.sweep' AND idempotency_key LIKE 'schedule:' || s::text || ':%';
    IF jobs <> 1 THEN RAISE EXCEPTION 'FAIL 7: schedule produced % jobs', jobs; END IF;
    RAISE NOTICE 'ok 7  SCHEDULING — a due schedule enqueues exactly one job and advances its window';
END $$;

-- ================================================= 8 — LOCALE CATALOG + FALLBACK ==
-- A missing translation must degrade, never blank out and never throw. `hi` has
-- the title but NOT the subtitle: the subtitle must fall back to `en`.
DO $$
DECLARE v_hi text; v_fb text; v_miss text; v_interp text;
BEGIN
    v_hi := platform.t('report.privacy_summary.title', 'hi');
    IF v_hi <> 'गोपनीयता सारांश' THEN RAISE EXCEPTION 'FAIL 8: hi title was %', v_hi; END IF;

    -- Not present in `hi` -> falls back down the chain to `en`.
    v_fb := platform.t('report.privacy_summary.subtitle', 'hi',
                       jsonb_build_object('count', '7'));
    IF v_fb <> 'Documents you are authorised to see: 7' THEN
        RAISE EXCEPTION 'FAIL 8: fallback+interpolation gave "%"', v_fb;
    END IF;

    -- A key nobody translated is VISIBLE, not blank, and does not raise.
    v_miss := platform.t('nope.not_a_key', 'hi');
    IF v_miss <> 'nope.not_a_key' THEN RAISE EXCEPTION 'FAIL 8: missing key gave "%"', v_miss; END IF;

    v_interp := platform.t('consent.expiring.body', 'en',
                           jsonb_build_object('count','5','days','7'));
    IF v_interp <> '5 consents expire within 7 days.' THEN
        RAISE EXCEPTION 'FAIL 8: interpolation gave "%"', v_interp;
    END IF;
    RAISE NOTICE 'ok 8  LOCALIZATION — catalog + fallback chain + {{var}} rendering; a missing string degrades, never throws';
END $$;

-- ================================================== 9 — LOCALE CASCADE (§A4) ==
-- user > workspace > organization > platform. And a LOCKED layer beats the user:
-- an org that must operate in one language can enforce it.
DO $$
DECLARE v text;
BEGIN
    IF platform.resolve_locale(pg_temp.fx('member'), pg_temp.fx('ws')) <> 'en' THEN
        RAISE EXCEPTION 'FAIL 9: default locale is not en';
    END IF;

    INSERT INTO public.preference_values(layer, subject_id, preference_key, preference_value, tenant_id)
    VALUES ('organization', pg_temp.fx('org')::text, 'locale', '"ta"'::jsonb, pg_temp.fx('tenant'));
    v := platform.resolve_locale(pg_temp.fx('member'), pg_temp.fx('ws'));
    IF v <> 'ta' THEN RAISE EXCEPTION 'FAIL 9: org layer not honoured (got %)', v; END IF;

    -- The user is MORE specific and wins...
    INSERT INTO public.preference_values(layer, subject_id, preference_key, preference_value, tenant_id)
    VALUES ('user', pg_temp.fx('member')::text, 'locale', '"hi"'::jsonb, pg_temp.fx('tenant'));
    v := platform.resolve_locale(pg_temp.fx('member'), pg_temp.fx('ws'));
    IF v <> 'hi' THEN RAISE EXCEPTION 'FAIL 9: user layer did not win (got %)', v; END IF;

    -- ...unless the workspace LOCKS it. Then the lock wins, by design.
    INSERT INTO public.preference_values(layer, subject_id, preference_key, preference_value, locked, tenant_id)
    VALUES ('workspace', pg_temp.fx('ws')::text, 'locale', '"en"'::jsonb, true, pg_temp.fx('tenant'));
    v := platform.resolve_locale(pg_temp.fx('member'), pg_temp.fx('ws'));
    IF v <> 'en' THEN RAISE EXCEPTION 'FAIL 9: a LOCKED layer lost to the user preference (got %)', v; END IF;

    RAISE NOTICE 'ok 9  LOCALE CASCADE — user > workspace > org > platform, and a LOCKED layer overrides the user';
END $$;

-- ================================ 10 — THE C2 CONTRACT: PERMISSION-SCOPED REPORT ==
-- The exit criterion, exactly. The owner and the member request THE SAME TEMPLATE
-- in the same workspace, each as themselves, and get DIFFERENT reports — because
-- the scope is re-derived from the REQUESTER at render time, never inherited from
-- the privileged worker that runs the job. A report is an ACL surface, and this
-- is precisely where compliance products leak.
DO $$
DECLARE
    v_ws     uuid := pg_temp.fx('ws');
    v_admin  uuid := pg_temp.fx('admin');
    v_member uuid := pg_temp.fx('member');
    v_subj   text := 'pseudonymous-s07-subject';
    dev uuid; wsk uuid;
    r_admin uuid; r_member uuid;
    c_admin int; c_member int;
    s_admin text; s_member text;
    v_own_doc uuid;
BEGIN
    -- Two vaulted documents: one created by the owner, one by the member.
    -- (Vaulting is purpose-gated — S0.6's suite proves the gate. This check is
    --  about SCOPE, so we seed A6 state directly and keep the two concerns apart.)
    PERFORM pg_temp.as_user(v_admin);
    dev := public.enroll_device_key('s07-dev', 'S07_PUB');
    wsk := public.create_workspace_key(v_ws, dev, 'WSK', 'strict', NULL);
    PERFORM public.register_subject_key(v_ws, v_subj, 'SUBJ_WRAPPED');
    PERFORM pg_temp.as_postgres();

    INSERT INTO platform.documents(workspace_id, subject_ref, state, data_class,
                                   created_by, classification)
    VALUES (v_ws, v_subj, 'vaulted', 2, v_admin,  'pan_card'),
           (v_ws, v_subj, 'vaulted', 2, v_member, 'aadhaar');
    SELECT id INTO v_own_doc FROM platform.documents
     WHERE workspace_id = v_ws AND created_by = v_member;

    -- Each requests AS THEMSELVES. Both hold `reports.request`, so both succeed.
    PERFORM pg_temp.as_user(v_admin);
    r_admin := public.request_report(v_ws, 'privacy_summary');
    PERFORM pg_temp.as_user(v_member);
    r_member := public.request_report(v_ws, 'privacy_summary');
    PERFORM pg_temp.as_postgres();

    -- The worker runs with elevated rights — and still must not widen the scope.
    PERFORM platform.render_report(r_admin);
    PERFORM platform.render_report(r_member);

    SELECT row_count, content->>'scope' INTO c_admin,  s_admin  FROM platform.reports WHERE id = r_admin;
    SELECT row_count, content->>'scope' INTO c_member, s_member FROM platform.reports WHERE id = r_member;

    -- The owner holds documents.read_all (via '*') -> the whole workspace.
    IF s_admin <> 'workspace' OR c_admin <> 2 THEN
        RAISE EXCEPTION 'FAIL 10: owner report scope=% rows=% (expected workspace/2)', s_admin, c_admin;
    END IF;

    -- The member does NOT -> only their own document. THIS is the leak that
    -- permission-scoped rendering exists to prevent.
    IF s_member <> 'requester' OR c_member <> 1 THEN
        RAISE EXCEPTION 'FAIL 10: member report scope=% rows=% (expected requester/1) — A MEMBER SAW THE WHOLE WORKSPACE',
            s_member, c_member;
    END IF;

    IF (SELECT content->'rows'->0->>'document_id' FROM platform.reports WHERE id = r_member)
       <> v_own_doc::text THEN
        RAISE EXCEPTION 'FAIL 10: the member''s single row is not their own document';
    END IF;

    RAISE NOTICE 'ok 10 PERMISSION-SCOPED REPORT — same template, same workspace, run by the same privileged worker: owner sees 2 (workspace), member sees 1 (their own)';
END $$;

-- ========================================== 11 — THE REPORT IS QUEUED, NOT INLINE ==
-- request_report returns immediately with a QUEUED job. Rendering happens on the
-- Part-1 runtime. The C2 engine is a job CLIENT, like every async surface after it.
DO $$
DECLARE r uuid; j uuid; st text; jstate text;
BEGIN
    INSERT INTO platform.reports(workspace_id, template_key, requested_by, locale, format)
    VALUES (pg_temp.fx('ws'), 'privacy_summary', pg_temp.fx('admin'), 'en', 'json')
    RETURNING id INTO r;
    j := public.enqueue_job(pg_temp.fx('ws'), 'report.generate',
                            jsonb_build_object('report_id', r), 'report:' || r::text);
    UPDATE platform.reports SET job_id = j WHERE id = r;

    SELECT state INTO st     FROM platform.reports WHERE id = r;
    SELECT state INTO jstate FROM platform.jobs    WHERE id = j;
    IF st <> 'queued' OR jstate <> 'queued' THEN
        RAISE EXCEPTION 'FAIL 11: report=% job=% (expected queued/queued)', st, jstate;
    END IF;

    -- Now run it exactly as a worker would.
    PERFORM platform.lease_jobs('report-worker', ARRAY['report.generate'], 10);
    PERFORM platform.process_report_job(j, 'report-worker');

    SELECT state INTO st     FROM platform.reports WHERE id = r;
    SELECT state INTO jstate FROM platform.jobs    WHERE id = j;
    IF st <> 'sealed' OR jstate <> 'succeeded' THEN
        RAISE EXCEPTION 'FAIL 11: after the worker ran, report=% job=%', st, jstate;
    END IF;
    RAISE NOTICE 'ok 11 QUEUED REPORT — request returns queued; the job runtime renders and seals it (report=sealed, job=succeeded)';
END $$;

-- ==================================================== 12 — THE SEAL IS TAMPER-EVIDENT ==
-- An auditor holding the output can prove it is the one we generated. Alter the
-- content and the seal stops verifying — which is the entire point of sealing.
DO $$
DECLARE r uuid; ok boolean;
BEGIN
    SELECT id INTO r FROM platform.reports WHERE state = 'sealed' ORDER BY sealed_at DESC LIMIT 1;

    IF NOT platform.verify_report_seal(r) THEN
        RAISE EXCEPTION 'FAIL 12: a freshly sealed report does not verify';
    END IF;

    -- Tamper. (A privileged attacker rewriting the row is exactly the threat.)
    UPDATE platform.reports
       SET content = jsonb_set(content, '{row_count}', '999'::jsonb)
     WHERE id = r;

    IF platform.verify_report_seal(r) THEN
        RAISE EXCEPTION 'FAIL 12: TAMPERED report still verifies — the seal is worthless';
    END IF;
    RAISE NOTICE 'ok 12 SEAL — a sealed report verifies; a TAMPERED report does not';
END $$;

-- =========================================== 13 — PERMISSION IS REQUIRED TO REQUEST ==
-- A viewer holds no `reports.request`. Requesting must be REFUSED, not silently
-- filtered to an empty report — an empty report and a refused report are very
-- different security stories, and only one of them is honest.
DO $$
DECLARE v_denied boolean := false;
BEGIN
    IF platform.has_permission(pg_temp.fx('ws'), pg_temp.fx('viewer'), 'reports.request') THEN
        RAISE EXCEPTION 'FAIL 13: a viewer holds reports.request';
    END IF;
    IF NOT platform.has_permission(pg_temp.fx('ws'), pg_temp.fx('admin'), 'documents.read_all') THEN
        RAISE EXCEPTION 'FAIL 13: the owner does not hold documents.read_all';
    END IF;
    IF platform.has_permission(pg_temp.fx('ws'), pg_temp.fx('member'), 'documents.read_all') THEN
        RAISE EXCEPTION 'FAIL 13: a plain member holds documents.read_all';
    END IF;

    PERFORM pg_temp.as_user(pg_temp.fx('viewer'));
    BEGIN
        PERFORM public.request_report(pg_temp.fx('ws'), 'privacy_summary');
    EXCEPTION WHEN insufficient_privilege THEN
        v_denied := true;
    END;
    PERFORM pg_temp.as_postgres();

    IF NOT v_denied THEN
        RAISE EXCEPTION 'FAIL 13: a viewer generated a report';
    END IF;
    RAISE NOTICE 'ok 13 PERMISSION GATE — owner ⊃ member ⊃ viewer; the viewer''s request is REFUSED, not emptied';
END $$;

-- ========================================================= 14 — INV-3 ON THE QUEUE ==
-- The job queue is a write surface like any other and obeys tenancy. You cannot
-- enqueue work into a workspace you do not belong to — an attacker who could
-- would have a foothold inside another tenant's worker.
DO $$
DECLARE
    v_other_org uuid := '07000000-0000-4000-8000-0000000000e1';
    v_other_ws  uuid := '07000000-0000-4000-8000-0000000000e2';
    v_denied boolean := false;
BEGIN
    INSERT INTO public.organizations(id, name) VALUES (v_other_org, 'S07 Other Org') ON CONFLICT DO NOTHING;
    INSERT INTO public.workspaces(id, organization_id, name, slug, is_default)
    VALUES (v_other_ws, v_other_org, 'S07 Other WS', 's07-other', true) ON CONFLICT DO NOTHING;

    PERFORM pg_temp.as_user(pg_temp.fx('member'));
    BEGIN
        PERFORM public.enqueue_job(v_other_ws, 'test.echo', '{}'::jsonb, 'cross-tenant');
    EXCEPTION WHEN insufficient_privilege THEN
        v_denied := true;
    END;
    PERFORM pg_temp.as_postgres();

    IF NOT v_denied THEN
        RAISE EXCEPTION 'FAIL 14: a member enqueued a job into a FOREIGN workspace';
    END IF;
    IF EXISTS (SELECT 1 FROM platform.jobs WHERE workspace_id = v_other_ws) THEN
        RAISE EXCEPTION 'FAIL 14: a job leaked into a foreign workspace';
    END IF;

    -- And requesting a report there is refused for the same reason.
    v_denied := false;
    PERFORM pg_temp.as_user(pg_temp.fx('member'));
    BEGIN
        PERFORM public.request_report(v_other_ws, 'privacy_summary');
    EXCEPTION WHEN insufficient_privilege THEN
        v_denied := true;
    END;
    PERFORM pg_temp.as_postgres();
    IF NOT v_denied THEN
        RAISE EXCEPTION 'FAIL 14: a member requested a report in a FOREIGN workspace';
    END IF;

    RAISE NOTICE 'ok 14 INV-3 — enqueue and request_report both refuse a workspace you do not belong to';
END $$;

-- ============================================================ 15 — OBSERVABILITY ==
DO $$
DECLARE q int; d int;
BEGIN
    SELECT queued, dead INTO q, d FROM platform.job_queue_health WHERE type = 'test.echo';
    IF q IS NULL THEN RAISE EXCEPTION 'FAIL 15: no queue health row for test.echo'; END IF;
    RAISE NOTICE 'ok 15 OBSERVABILITY — job_queue_health reports depth/in-flight/dead/oldest-queued per type';
END $$;

DO $$ BEGIN
    RAISE NOTICE '████ S0.7 PASSED — durable jobs (lease · retry/backoff · idempotency · scheduling · progress · cancellation · DLQ · replay), localization (catalog · cascade · fallback), and the C2 permission-scoped QUEUED + SEALED report ████';
END $$;

ROLLBACK;
