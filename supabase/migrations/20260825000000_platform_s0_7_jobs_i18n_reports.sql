-- =============================================================================
-- Sprint S0.7 — Durable jobs + localization/report foundations
--
-- Frozen plan §11.2, exit criteria (verbatim):
--   "Durable jobs support lease, retry/backoff, idempotency, scheduling,
--    progress, cancellation, DLQ and replay; locale catalogs/cascade and
--    template rendering work; C2 internal contract renders one permission-scoped
--    queued report"
-- Deliverables: shared A2-backed job runtime; C3 core; C2 internal-BETA
--               renderer/sealer contract; worker/job observability.
--
-- WHY THIS SPRINT EXISTS AT ALL: every asynchronous surface later in the plan
-- (report generation, connector sync, policy sweeps, score recompute, retention
-- ticks, AI batch) needs ONE durable job substrate. Built once here, or built
-- five inconsistent times later.
--
-- ADR-0015 (durable jobs) · ADR-0033 (localization) · ADR-0032 (reports)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Event catalog additions (kept in LOCKSTEP with packages/platform/events/catalog.ts)
-- -----------------------------------------------------------------------------
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('job.enqueued',        1, 'domain', 'A durable job was enqueued'),
    ('job.started',         1, 'domain', 'A worker leased and started a job'),
    ('job.succeeded',       1, 'domain', 'A job completed successfully'),
    ('job.failed',          1, 'domain', 'A job attempt failed and will be retried with backoff'),
    ('job.dead_lettered',   1, 'audit',  'A job exhausted its attempts and was dead-lettered'),
    ('job.cancelled',       1, 'domain', 'A job was cancelled'),
    ('job.replayed',        1, 'audit',  'A dead-lettered job was replayed'),
    ('job.lease_expired',   1, 'domain', 'A worker died holding a lease; the job was recovered to the queue'),
    ('report.requested',    1, 'domain', 'A report was requested and queued'),
    ('report.rendered',     1, 'domain', 'A report was rendered from permission-scoped data'),
    ('report.sealed',       1, 'audit',  'A report was cryptographically sealed into the evidence chain'),
    ('report.failed',       1, 'domain', 'A report failed to render')
ON CONFLICT (type) DO NOTHING;

-- =============================================================================
-- PART 1 — THE DURABLE JOB RUNTIME (A2-backed)
--
-- Not a queue library: a queue TABLE with leases. The lease is the whole point.
-- A worker does not "take" a job, it BORROWS one until `lease_expires_at`. If the
-- worker dies, the lease expires and the job returns to the queue automatically.
-- That is what makes "a queued job recovers after failure" (the M0 criterion) a
-- property of the SUBSTRATE rather than a hope about the worker.
-- =============================================================================

CREATE TABLE IF NOT EXISTS platform.job_types (
    type              text PRIMARY KEY,
    description       text NOT NULL,
    max_attempts      int  NOT NULL DEFAULT 5 CHECK (max_attempts BETWEEN 1 AND 50),
    lease_seconds     int  NOT NULL DEFAULT 60 CHECK (lease_seconds BETWEEN 5 AND 3600),
    -- Backoff base: run_after = now() + base * 2^(attempts-1), capped.
    backoff_base_secs int  NOT NULL DEFAULT 2 CHECK (backoff_base_secs BETWEEN 1 AND 600),
    backoff_cap_secs  int  NOT NULL DEFAULT 3600,
    created_at        timestamptz NOT NULL DEFAULT now()
);

INSERT INTO platform.job_types(type, description, max_attempts, lease_seconds) VALUES
    ('report.generate',   'Render + seal a permission-scoped report (C2)', 3, 300),
    ('connector.sync',    'Incremental sync of a source connector (A3)',   5, 600),
    ('policy.evaluate',   'Evaluate policies over a document (B7)',        5,  60),
    ('score.recompute',   'Recompute the privacy score (B8)',              5,  60),
    ('retention.sweep',   'Scheduled retention obligation sweep (B7/A6)',  3, 300),
    ('test.echo',         'Test-only job used by the platform suites',     3,  30)
ON CONFLICT (type) DO NOTHING;

CREATE TABLE IF NOT EXISTS platform.jobs (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    type              text NOT NULL REFERENCES platform.job_types(type),
    payload           jsonb NOT NULL DEFAULT '{}'::jsonb,

    -- IDEMPOTENCY: the same key in the same workspace is the same job, forever.
    -- An at-least-once producer (the outbox relay!) can therefore enqueue freely.
    idempotency_key   text,

    state             text NOT NULL DEFAULT 'queued'
                        CHECK (state IN ('queued','leased','succeeded','failed','cancelled','dead')),
    priority          int  NOT NULL DEFAULT 100,     -- lower runs first
    run_after         timestamptz NOT NULL DEFAULT now(),

    attempts          int  NOT NULL DEFAULT 0,
    max_attempts      int  NOT NULL,

    -- THE LEASE
    lease_owner       text,
    lease_expires_at  timestamptz,

    -- PROGRESS (so a 40-minute report is not a black box)
    progress          smallint NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
    progress_note     text,

    -- COOPERATIVE CANCELLATION: we ask, the worker honours it at its next
    -- heartbeat. We never kill a worker mid-write.
    cancel_requested  boolean NOT NULL DEFAULT false,

    last_error        text,
    result            jsonb,

    created_by        uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at        timestamptz NOT NULL DEFAULT now(),
    updated_at        timestamptz NOT NULL DEFAULT now(),
    started_at        timestamptz,
    finished_at       timestamptz
);

CREATE UNIQUE INDEX IF NOT EXISTS jobs_idempotency
    ON platform.jobs(workspace_id, type, idempotency_key)
    WHERE idempotency_key IS NOT NULL;

-- The lease-acquisition index. Partial: the queue is hot, the history is cold.
CREATE INDEX IF NOT EXISTS jobs_claimable
    ON platform.jobs(type, priority, run_after)
    WHERE state IN ('queued','leased');

CREATE INDEX IF NOT EXISTS jobs_workspace ON platform.jobs(workspace_id, created_at DESC);

CREATE TABLE IF NOT EXISTS platform.job_schedules (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    type            text NOT NULL REFERENCES platform.job_types(type),
    payload         jsonb NOT NULL DEFAULT '{}'::jsonb,
    interval_secs   int  NOT NULL CHECK (interval_secs >= 60),
    enabled         boolean NOT NULL DEFAULT true,
    next_run_at     timestamptz NOT NULL DEFAULT now(),
    last_enqueued_at timestamptz,
    created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS job_schedules_due
    ON platform.job_schedules(next_run_at) WHERE enabled;

ALTER TABLE platform.job_types     ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.jobs          ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.job_schedules ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- enqueue_job — idempotent. Re-enqueueing the same key returns the SAME job id.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enqueue_job(
    p_workspace_id    uuid,
    p_type            text,
    p_payload         jsonb DEFAULT '{}'::jsonb,
    p_idempotency_key text DEFAULT NULL,
    p_run_after       timestamptz DEFAULT now(),
    p_priority        int DEFAULT 100)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user  uuid := auth.uid();
    v_max   int;
    v_id    uuid;
BEGIN
    SELECT max_attempts INTO v_max FROM platform.job_types WHERE type = p_type;
    IF v_max IS NULL THEN
        RAISE EXCEPTION 'Unknown job type: %', p_type USING ERRCODE = 'check_violation';
    END IF;

    -- INV-3: you may only enqueue into a workspace you belong to.
    IF v_user IS NOT NULL AND NOT public.user_has_workspace_membership(p_workspace_id) THEN
        RAISE EXCEPTION 'Not a member of workspace %', p_workspace_id
            USING ERRCODE = 'insufficient_privilege';
    END IF;

    INSERT INTO platform.jobs(workspace_id, type, payload, idempotency_key,
                              run_after, priority, max_attempts, created_by)
    VALUES (p_workspace_id, p_type, COALESCE(p_payload, '{}'::jsonb), p_idempotency_key,
            COALESCE(p_run_after, now()), p_priority, v_max, v_user)
    ON CONFLICT (workspace_id, type, idempotency_key) WHERE idempotency_key IS NOT NULL
    DO NOTHING
    RETURNING id INTO v_id;

    IF v_id IS NULL THEN
        -- Idempotent replay: hand back the job that already exists.
        SELECT id INTO v_id FROM platform.jobs
        WHERE workspace_id = p_workspace_id AND type = p_type
          AND idempotency_key = p_idempotency_key;
        RETURN v_id;
    END IF;

    PERFORM platform.emit_event('job.enqueued',
        jsonb_build_object('job_id', v_id, 'type', p_type, 'priority', p_priority),
        p_workspace_id, NULL, v_user, CASE WHEN v_user IS NULL THEN 'system' ELSE 'user' END,
        'job', v_id::text);

    RETURN v_id;
END;
$$;

-- -----------------------------------------------------------------------------
-- lease_jobs — the heart of the runtime.
--
-- SKIP LOCKED lets N workers drain one queue without coordinating. The second
-- disjunct in the WHERE clause is the CRASH RECOVERY: a `leased` row whose lease
-- has expired is claimable again. A worker that dies mid-job does not lose it.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.lease_jobs(
    p_worker  text,
    p_types   text[] DEFAULT NULL,
    p_batch   int DEFAULT 10)
RETURNS TABLE(job_id uuid, workspace_id uuid, type text, payload jsonb, attempt int)
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_recovered uuid[];
BEGIN
    -- Note which rows we are recovering from a dead worker, so we can say so.
    SELECT array_agg(j.id) INTO v_recovered
    FROM platform.jobs j
    WHERE j.state = 'leased' AND j.lease_expires_at < now();

    RETURN QUERY
    WITH claimable AS (
        SELECT j.id
        FROM platform.jobs j
        JOIN platform.job_types t ON t.type = j.type
        WHERE (p_types IS NULL OR j.type = ANY(p_types))
          AND NOT j.cancel_requested
          AND (
                (j.state = 'queued' AND j.run_after <= now())
             OR (j.state = 'leased' AND j.lease_expires_at < now())   -- <-- recovery
          )
        ORDER BY j.priority, j.run_after, j.created_at
        LIMIT GREATEST(p_batch, 1)
        FOR UPDATE OF j SKIP LOCKED
    )
    UPDATE platform.jobs j
       SET state            = 'leased',
           lease_owner      = p_worker,
           lease_expires_at = now() + (SELECT make_interval(secs => t.lease_seconds)
                                       FROM platform.job_types t WHERE t.type = j.type),
           attempts         = j.attempts + 1,
           started_at       = COALESCE(j.started_at, now()),
           updated_at       = now()
     WHERE j.id IN (SELECT id FROM claimable)
    RETURNING j.id, j.workspace_id, j.type, j.payload, j.attempts;

    -- Recovery is an event, not a silence. If a worker died, we say so.
    IF v_recovered IS NOT NULL THEN
        PERFORM platform.emit_event('job.lease_expired',
            jsonb_build_object('job_id', r.id, 'recovered_by', p_worker),
            r.workspace_id, NULL, NULL, 'system', 'job', r.id::text)
        FROM platform.jobs r WHERE r.id = ANY(v_recovered) AND r.lease_owner = p_worker;
    END IF;
END;
$$;

-- -----------------------------------------------------------------------------
-- heartbeat_job — extends the lease AND reports progress. Returns FALSE when
-- cancellation has been requested: that is how the worker learns to stop.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.heartbeat_job(
    p_job_id   uuid,
    p_worker   text,
    p_progress smallint DEFAULT NULL,
    p_note     text DEFAULT NULL)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_cancel boolean;
BEGIN
    UPDATE platform.jobs j
       SET lease_expires_at = now() + (SELECT make_interval(secs => t.lease_seconds)
                                       FROM platform.job_types t WHERE t.type = j.type),
           progress      = COALESCE(p_progress, j.progress),
           progress_note = COALESCE(p_note, j.progress_note),
           updated_at    = now()
     WHERE j.id = p_job_id AND j.state = 'leased' AND j.lease_owner = p_worker
    RETURNING j.cancel_requested INTO v_cancel;

    IF NOT FOUND THEN
        -- We lost the lease (took too long; someone else has it). Stop working.
        RETURN false;
    END IF;

    RETURN NOT v_cancel;
END;
$$;

CREATE OR REPLACE FUNCTION platform.complete_job(
    p_job_id uuid,
    p_worker text,
    p_result jsonb DEFAULT '{}'::jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_ws uuid;
BEGIN
    UPDATE platform.jobs j
       SET state = 'succeeded', result = p_result, progress = 100,
           lease_owner = NULL, lease_expires_at = NULL,
           finished_at = now(), updated_at = now()
     WHERE j.id = p_job_id AND j.state = 'leased' AND j.lease_owner = p_worker
    RETURNING j.workspace_id INTO v_ws;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Job % is not leased by %', p_job_id, p_worker
            USING ERRCODE = 'check_violation';
    END IF;

    PERFORM platform.emit_event('job.succeeded',
        jsonb_build_object('job_id', p_job_id),
        v_ws, NULL, NULL, 'system', 'job', p_job_id::text);
END;
$$;

-- -----------------------------------------------------------------------------
-- fail_job — retry with EXPONENTIAL BACKOFF, then DEAD-LETTER.
--
-- A job that keeps failing is not retried forever (that is how you take down
-- your own database). It lands in the DLQ, loudly, on the AUDIT lane.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.fail_job(
    p_job_id uuid,
    p_worker text,
    p_error  text)
RETURNS text                       -- the resulting state: 'queued' or 'dead'
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    j        platform.jobs;
    t        platform.job_types;
    v_delay  int;
    v_state  text;
BEGIN
    SELECT * INTO j FROM platform.jobs WHERE id = p_job_id FOR UPDATE;
    IF j.id IS NULL OR j.state <> 'leased' OR j.lease_owner IS DISTINCT FROM p_worker THEN
        RAISE EXCEPTION 'Job % is not leased by %', p_job_id, p_worker
            USING ERRCODE = 'check_violation';
    END IF;
    SELECT * INTO t FROM platform.job_types WHERE type = j.type;

    IF j.attempts >= j.max_attempts THEN
        v_state := 'dead';
        UPDATE platform.jobs SET state = 'dead', last_error = p_error,
               lease_owner = NULL, lease_expires_at = NULL,
               finished_at = now(), updated_at = now()
         WHERE id = p_job_id;

        -- Reuse the S0.1 DLQ. A poisoned job and a poisoned event belong in the
        -- same place: one queue an operator has to look at, not two.
        INSERT INTO platform.dead_letter(event_id, source, type, payload, attempts, last_error)
        VALUES (j.id, 'job-runtime', 'job.dead_lettered',
                jsonb_build_object('job_id', j.id, 'job_type', j.type,
                                   'workspace_id', j.workspace_id, 'payload', j.payload),
                j.attempts, p_error)
        ON CONFLICT (event_id, source) DO UPDATE
           SET attempts = EXCLUDED.attempts, last_error = EXCLUDED.last_error;

        PERFORM platform.emit_event('job.dead_lettered',
            jsonb_build_object('job_id', j.id, 'type', j.type,
                               'attempts', j.attempts, 'error', p_error),
            j.workspace_id, NULL, NULL, 'system', 'job', j.id::text);
    ELSE
        v_state := 'queued';
        v_delay := LEAST(t.backoff_base_secs * (2 ^ (j.attempts - 1))::int, t.backoff_cap_secs);
        UPDATE platform.jobs SET state = 'queued', last_error = p_error,
               run_after = now() + make_interval(secs => v_delay),
               lease_owner = NULL, lease_expires_at = NULL, updated_at = now()
         WHERE id = p_job_id;

        PERFORM platform.emit_event('job.failed',
            jsonb_build_object('job_id', j.id, 'attempt', j.attempts,
                               'retry_in_secs', v_delay, 'error', p_error),
            j.workspace_id, NULL, NULL, 'system', 'job', j.id::text);
    END IF;

    RETURN v_state;
END;
$$;

CREATE OR REPLACE FUNCTION public.cancel_job(p_job_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    j       platform.jobs;
    v_state text;
BEGIN
    SELECT * INTO j FROM platform.jobs WHERE id = p_job_id FOR UPDATE;
    IF j.id IS NULL THEN
        RAISE EXCEPTION 'Job not found' USING ERRCODE = 'no_data_found';
    END IF;
    IF auth.uid() IS NOT NULL AND NOT public.user_has_workspace_membership(j.workspace_id) THEN
        RAISE EXCEPTION 'Not a member of this workspace' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF j.state IN ('succeeded','cancelled','dead') THEN
        RETURN j.state;                      -- terminal; cancellation is a no-op
    END IF;

    IF j.state = 'queued' THEN
        -- Nobody is working on it: cancel outright.
        UPDATE platform.jobs SET state = 'cancelled', cancel_requested = true,
               finished_at = now(), updated_at = now() WHERE id = p_job_id;
        v_state := 'cancelled';
    ELSE
        -- In flight: ASK. The worker honours it at its next heartbeat.
        UPDATE platform.jobs SET cancel_requested = true, updated_at = now()
         WHERE id = p_job_id;
        v_state := 'cancel_requested';
    END IF;

    PERFORM platform.emit_event('job.cancelled',
        jsonb_build_object('job_id', p_job_id, 'result', v_state),
        j.workspace_id, NULL, auth.uid(), 'user', 'job', p_job_id::text);

    RETURN v_state;
END;
$$;

-- Worker-side acknowledgement of a cooperative cancellation.
CREATE OR REPLACE FUNCTION platform.abandon_cancelled_job(p_job_id uuid, p_worker text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
BEGIN
    UPDATE platform.jobs SET state = 'cancelled', lease_owner = NULL,
           lease_expires_at = NULL, finished_at = now(), updated_at = now()
     WHERE id = p_job_id AND lease_owner = p_worker AND cancel_requested;
END;
$$;

-- REPLAY: a dead job is not a lost job. Fix the cause, replay the job.
CREATE OR REPLACE FUNCTION platform.replay_dead_job(p_job_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE v_ws uuid;
BEGIN
    UPDATE platform.jobs
       SET state = 'queued', attempts = 0, cancel_requested = false,
           run_after = now(), last_error = NULL, progress = 0,
           finished_at = NULL, updated_at = now()
     WHERE id = p_job_id AND state = 'dead'
    RETURNING workspace_id INTO v_ws;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Job % is not dead-lettered', p_job_id USING ERRCODE = 'check_violation';
    END IF;

    PERFORM platform.emit_event('job.replayed',
        jsonb_build_object('job_id', p_job_id), v_ws, NULL, auth.uid(),
        CASE WHEN auth.uid() IS NULL THEN 'system' ELSE 'user' END, 'job', p_job_id::text);
    RETURN p_job_id;
END;
$$;

-- SCHEDULING: due schedules become ordinary jobs. The idempotency key is derived
-- from the schedule + its window, so a double tick cannot double-enqueue.
CREATE OR REPLACE FUNCTION platform.run_due_schedules(p_batch int DEFAULT 100)
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    s     platform.job_schedules;
    v_n   int := 0;
    v_max int;
BEGIN
    FOR s IN
        SELECT * FROM platform.job_schedules
        WHERE enabled AND next_run_at <= now()
        ORDER BY next_run_at LIMIT p_batch FOR UPDATE SKIP LOCKED
    LOOP
        SELECT max_attempts INTO v_max FROM platform.job_types WHERE type = s.type;
        INSERT INTO platform.jobs(workspace_id, type, payload, idempotency_key, max_attempts)
        VALUES (s.workspace_id, s.type, s.payload,
                'schedule:' || s.id::text || ':' || extract(epoch FROM s.next_run_at)::bigint::text,
                v_max)
        ON CONFLICT (workspace_id, type, idempotency_key) WHERE idempotency_key IS NOT NULL
        DO NOTHING;

        UPDATE platform.job_schedules
           SET next_run_at = now() + make_interval(secs => s.interval_secs),
               last_enqueued_at = now()
         WHERE id = s.id;
        v_n := v_n + 1;
    END LOOP;
    RETURN v_n;
END;
$$;

-- Sweeper for workers that died without releasing their lease. Leasing already
-- reclaims them opportunistically; this makes the recovery ACTIVE and observable
-- even when no worker is polling that type.
CREATE OR REPLACE FUNCTION platform.reap_expired_leases()
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE v_n int;
BEGIN
    WITH expired AS (
        UPDATE platform.jobs
           SET state = 'queued', lease_owner = NULL, lease_expires_at = NULL,
               last_error = COALESCE(last_error, 'lease expired: worker presumed dead'),
               updated_at = now()
         WHERE state = 'leased' AND lease_expires_at < now()
        RETURNING id, workspace_id
    )
    SELECT count(*)::int INTO v_n FROM expired;
    RETURN v_n;
END;
$$;

-- WORKER/JOB OBSERVABILITY (an S0.7 deliverable). Queue health at a glance:
-- depth, in-flight, dead, and the age of the oldest waiting job — the number
-- that actually tells you the queue is falling behind.
CREATE OR REPLACE VIEW platform.job_queue_health AS
SELECT
    t.type,
    count(*) FILTER (WHERE j.state = 'queued')                       AS queued,
    count(*) FILTER (WHERE j.state = 'leased')                       AS in_flight,
    count(*) FILTER (WHERE j.state = 'dead')                         AS dead,
    count(*) FILTER (WHERE j.state = 'succeeded')                    AS succeeded,
    count(*) FILTER (WHERE j.state = 'leased'
                       AND j.lease_expires_at < now())               AS expired_leases,
    COALESCE(EXTRACT(epoch FROM now() - min(j.run_after)
                     FILTER (WHERE j.state = 'queued' AND j.run_after <= now())), 0)::int
                                                                     AS oldest_queued_secs
FROM platform.job_types t
LEFT JOIN platform.jobs j ON j.type = t.type
GROUP BY t.type;

-- =============================================================================
-- PART 2 — C3 LOCALIZATION CORE
--
-- The engine is P2, but the DISCIPLINE is P1 (PFA §C3): externalise strings from
-- line one, because retrofitting i18n is ruinous. This is the substrate that
-- makes "no hard-coded user-facing string" an enforceable rule rather than a
-- code-review plea — including for notifications, reports and AI responses.
-- =============================================================================

CREATE TABLE IF NOT EXISTS platform.locales (
    code            text PRIMARY KEY,                     -- BCP-47, e.g. 'en', 'hi', 'ta'
    name            text NOT NULL,
    native_name     text NOT NULL,
    direction       text NOT NULL DEFAULT 'ltr' CHECK (direction IN ('ltr','rtl')),
    fallback_locale text REFERENCES platform.locales(code),
    enabled         boolean NOT NULL DEFAULT true
);

INSERT INTO platform.locales(code, name, native_name, direction, fallback_locale, enabled) VALUES
    ('en', 'English',   'English',   'ltr', NULL, true),
    ('hi', 'Hindi',     'हिन्दी',      'ltr', 'en', true),
    ('ta', 'Tamil',     'தமிழ்',      'ltr', 'en', true),
    ('te', 'Telugu',    'తెలుగు',      'ltr', 'en', true),
    ('kn', 'Kannada',   'ಕನ್ನಡ',      'ltr', 'en', true),
    ('mr', 'Marathi',   'मराठी',      'ltr', 'en', true),
    ('bn', 'Bengali',   'বাংলা',       'ltr', 'en', true),
    ('ar', 'Arabic',    'العربية',     'rtl', 'en', false)   -- RTL proves the layout tokens
ON CONFLICT (code) DO NOTHING;

CREATE TABLE IF NOT EXISTS platform.string_catalog (
    locale     text NOT NULL REFERENCES platform.locales(code) ON DELETE CASCADE,
    key        text NOT NULL CHECK (key ~ '^[a-z0-9_]+(\.[a-z0-9_]+)+$'),
    value      text NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (locale, key)
);

INSERT INTO platform.string_catalog(locale, key, value) VALUES
    ('en', 'report.privacy_summary.title',       'Privacy Summary'),
    ('en', 'report.privacy_summary.subtitle',    'Documents you are authorised to see: {{count}}'),
    ('en', 'report.generated_for',               'Generated for {{name}} on {{date}}'),
    ('en', 'consent.expiring.title',             'Consent expiring soon'),
    ('en', 'consent.expiring.body',              '{{count}} consents expire within {{days}} days.'),
    ('hi', 'report.privacy_summary.title',       'गोपनीयता सारांश'),
    ('hi', 'consent.expiring.title',             'सहमति जल्द समाप्त हो रही है'),
    ('hi', 'consent.expiring.body',              '{{count}} सहमतियाँ {{days}} दिनों में समाप्त हो रही हैं।'),
    ('ta', 'report.privacy_summary.title',       'தனியுரிமை சுருக்கம்')
    -- 'hi' deliberately lacks report.privacy_summary.subtitle: the FALLBACK is a
    -- tested property, not an accident.
ON CONFLICT (locale, key) DO NOTHING;

-- -----------------------------------------------------------------------------
-- resolve_locale — the §A4 preference cascade, most-specific-wins:
--     user → workspace → organization → platform default
-- A locked layer wins over anything below it (A4 lock semantics).
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.resolve_locale(
    p_user_id      uuid DEFAULT NULL,
    p_workspace_id uuid DEFAULT NULL)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_org    uuid;
    v_locale text;
    v_locked text;
BEGIN
    IF p_workspace_id IS NOT NULL THEN
        SELECT organization_id INTO v_org FROM public.workspaces WHERE id = p_workspace_id;
    END IF;

    -- A LOCK anywhere above the user beats the user's own preference. That is the
    -- point of a lock: an org that must operate in one language can enforce it.
    SELECT pv.preference_value #>> '{}' INTO v_locked
    FROM public.preference_values pv
    WHERE pv.preference_key = 'locale' AND pv.locked
      AND ((pv.layer = 'organization' AND pv.subject_id = v_org::text)
        OR (pv.layer = 'workspace'    AND pv.subject_id = p_workspace_id::text))
    ORDER BY CASE pv.layer WHEN 'workspace' THEN 1 ELSE 2 END
    LIMIT 1;
    IF v_locked IS NOT NULL THEN RETURN v_locked; END IF;

    SELECT pv.preference_value #>> '{}' INTO v_locale
    FROM public.preference_values pv
    WHERE pv.preference_key = 'locale'
      AND ((pv.layer = 'user'         AND pv.subject_id = p_user_id::text)
        OR (pv.layer = 'workspace'    AND pv.subject_id = p_workspace_id::text)
        OR (pv.layer = 'organization' AND pv.subject_id = v_org::text)
        OR (pv.layer = 'platform'     AND pv.subject_id = 'platform'))
    ORDER BY CASE pv.layer
                WHEN 'user' THEN 1 WHEN 'workspace' THEN 2
                WHEN 'organization' THEN 3 ELSE 4 END
    LIMIT 1;

    RETURN COALESCE(v_locale, 'en');
END;
$$;

-- -----------------------------------------------------------------------------
-- t() — translate with the fallback chain, and interpolate {{vars}}.
-- A MISSING STRING NEVER THROWS and never shows a blank: it falls back down the
-- chain, and finally returns the key. A broken translation must not break the
-- product — but it must be visible.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.t(
    p_key    text,
    p_locale text DEFAULT 'en',
    p_vars   jsonb DEFAULT '{}'::jsonb)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_locale text := p_locale;
    v_value  text;
    v_key    text;
    v_hops   int := 0;
BEGIN
    WHILE v_locale IS NOT NULL AND v_hops < 8 LOOP
        SELECT value INTO v_value FROM platform.string_catalog
        WHERE locale = v_locale AND key = p_key;
        EXIT WHEN v_value IS NOT NULL;
        SELECT fallback_locale INTO v_locale FROM platform.locales WHERE code = v_locale;
        v_hops := v_hops + 1;
    END LOOP;

    -- Untranslated is visible, not blank, and never fatal.
    v_value := COALESCE(v_value, p_key);

    FOR v_key IN SELECT jsonb_object_keys(COALESCE(p_vars, '{}'::jsonb)) LOOP
        v_value := replace(v_value, '{{' || v_key || '}}', COALESCE(p_vars #>> ARRAY[v_key], ''));
    END LOOP;

    RETURN v_value;
END;
$$;

-- =============================================================================
-- PART 3 — C2 REPORTS & EVIDENCE ENGINE (internal BETA contract)
--
-- The exit criterion is precise: "renders ONE PERMISSION-SCOPED QUEUED report".
-- Three words, three properties:
--   QUEUED           — it runs on the Part-1 job runtime, not inline.
--   PERMISSION-SCOPED— the report contains exactly what the REQUESTER may see.
--                      Not the workspace's data: the requester's slice of it.
--                      A report is an ACL surface, and this is where compliance
--                      products leak.
--   SEALED           — the output is hash-sealed into a chain, so an auditor can
--                      prove the PDF they hold is the one we generated.
-- =============================================================================

-- The permission reader. A1 DEFINES permissions; B2 ASSIGNS them (frozen split).
-- This resolves an assignment into an answer, workspace-scoped (INV-3).
CREATE TABLE IF NOT EXISTS platform.system_role_permissions (
    role_name      text PRIMARY KEY,
    permission_ids text[] NOT NULL
);

INSERT INTO platform.system_role_permissions(role_name, permission_ids) VALUES
    ('owner',   ARRAY['*']),
    ('admin',   ARRAY['reports.read_all','reports.request','documents.read_all','manage.policies']),
    ('member',  ARRAY['reports.request']),
    ('viewer',  ARRAY[]::text[])
ON CONFLICT (role_name) DO NOTHING;

CREATE OR REPLACE FUNCTION platform.has_permission(
    p_workspace_id uuid,
    p_user_id      uuid,
    p_permission   text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER SET search_path = platform, public, pg_catalog
SET row_security = off
AS $$
  SELECT EXISTS (
      -- System roles (S0.4 canonical roles), via the A1 permission definitions.
      SELECT 1
      FROM public.memberships m
      JOIN public.membership_role_assignments mra ON mra.membership_id = m.id
      JOIN public.roles r        ON r.id = mra.role_id
      JOIN platform.system_role_permissions srp ON srp.role_name = lower(r.name)
      WHERE m.workspace_id = p_workspace_id
        AND m.user_id = p_user_id
        AND m.status = 'active'
        AND r.kind = 'system'
        AND (srp.permission_ids @> ARRAY[p_permission] OR srp.permission_ids @> ARRAY['*'])
  ) OR EXISTS (
      -- Custom roles (S0.3 permission sets), workspace-scoped.
      SELECT 1
      FROM public.memberships m
      JOIN public.membership_role_assignments mra ON mra.membership_id = m.id
      JOIN public.roles r  ON r.id = mra.role_id
      JOIN public.custom_roles cr        ON cr.id = r.legacy_custom_role_id
      JOIN public.role_permission_sets rps ON rps.role_id = cr.id
      JOIN public.permission_sets ps     ON ps.id = rps.permission_set_id
      WHERE m.workspace_id = p_workspace_id
        AND m.user_id = p_user_id
        AND m.status = 'active'
        AND ps.workspace_id = p_workspace_id
        AND ps.permission_ids @> ARRAY[p_permission]
  );
$$;

CREATE TABLE IF NOT EXISTS platform.report_templates (
    key                 text PRIMARY KEY,
    title_key           text NOT NULL,          -- an i18n key, never a literal
    required_permission text NOT NULL,
    maturity            text NOT NULL DEFAULT 'BETA'
                          CHECK (maturity IN ('READY','BETA','PREVIEW','EARLY_ACCESS')),
    description         text
);

INSERT INTO platform.report_templates(key, title_key, required_permission, maturity, description) VALUES
    ('privacy_summary', 'report.privacy_summary.title', 'reports.request', 'BETA',
     'Per-requester document/consent summary. The internal-BETA C2 contract proof.')
ON CONFLICT (key) DO NOTHING;

CREATE TABLE IF NOT EXISTS platform.reports (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id   uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    template_key   text NOT NULL REFERENCES platform.report_templates(key),
    requested_by   uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    locale         text NOT NULL DEFAULT 'en' REFERENCES platform.locales(code),
    format         text NOT NULL DEFAULT 'json' CHECK (format IN ('json','csv','pdf','xlsx')),
    params         jsonb NOT NULL DEFAULT '{}'::jsonb,
    job_id         uuid REFERENCES platform.jobs(id) ON DELETE SET NULL,

    state          text NOT NULL DEFAULT 'queued'
                     CHECK (state IN ('queued','generating','rendered','sealed','failed')),

    -- Class-2 derived metadata ONLY. A report NEVER contains Class-1 content:
    -- the server cannot read it, and a report that could would be a D7 violation.
    content        jsonb,
    row_count      int,

    -- THE SEAL: sha256(canonical content) chained to the previous seal in this
    -- workspace. Tamper-evident, and verifiable by an auditor who holds only the
    -- output and the chain head.
    content_hash   text,
    prev_seal_hash text,
    seal_hash      text,
    sealed_at      timestamptz,

    error          text,
    created_at     timestamptz NOT NULL DEFAULT now(),
    updated_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS reports_workspace ON platform.reports(workspace_id, created_at DESC);

ALTER TABLE platform.locales               ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.string_catalog        ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.system_role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.report_templates      ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.reports               ENABLE ROW LEVEL SECURITY;

-- Members may read their OWN reports. Not the workspace's reports — their own.
-- (An admin's report and a member's report of the same template hold different
-- data by construction; letting a member read the admin's would undo the scoping.)
DROP POLICY IF EXISTS reports_own ON platform.reports;
CREATE POLICY reports_own ON platform.reports
    FOR SELECT TO authenticated
    USING (requested_by = auth.uid() AND public.user_has_workspace_membership(workspace_id));

DROP POLICY IF EXISTS locales_readable ON platform.locales;
CREATE POLICY locales_readable ON platform.locales FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS strings_readable ON platform.string_catalog;
CREATE POLICY strings_readable ON platform.string_catalog FOR SELECT TO authenticated USING (true);

-- -----------------------------------------------------------------------------
-- request_report — capability-gated, then QUEUED. Returns immediately.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.request_report(
    p_workspace_id uuid,
    p_template_key text,
    p_params       jsonb DEFAULT '{}'::jsonb,
    p_format       text DEFAULT 'json',
    p_locale       text DEFAULT NULL)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_user     uuid := auth.uid();
    v_tpl      platform.report_templates;
    v_locale   text;
    v_report   uuid;
    v_job      uuid;
BEGIN
    IF v_user IS NULL THEN
        RAISE EXCEPTION 'Authentication required' USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT * INTO v_tpl FROM platform.report_templates WHERE key = p_template_key;
    IF v_tpl.key IS NULL THEN
        RAISE EXCEPTION 'Unknown report template: %', p_template_key USING ERRCODE = 'no_data_found';
    END IF;

    -- Maturity is enforced, not advertised (D2).
    IF v_tpl.maturity = 'EARLY_ACCESS' THEN
        RAISE EXCEPTION 'Report template % is EARLY_ACCESS and cannot be generated', p_template_key
            USING ERRCODE = 'feature_not_supported';
    END IF;

    IF NOT platform.has_permission(p_workspace_id, v_user, v_tpl.required_permission) THEN
        RAISE EXCEPTION 'Permission % required to request report %',
            v_tpl.required_permission, p_template_key USING ERRCODE = 'insufficient_privilege';
    END IF;

    v_locale := COALESCE(p_locale, platform.resolve_locale(v_user, p_workspace_id));

    INSERT INTO platform.reports(workspace_id, template_key, requested_by, locale, format, params)
    VALUES (p_workspace_id, p_template_key, v_user, v_locale, p_format, COALESCE(p_params, '{}'::jsonb))
    RETURNING id INTO v_report;

    -- QUEUED, not inline. A 40-minute evidence bundle must not hold a request open.
    v_job := public.enqueue_job(p_workspace_id, 'report.generate',
                jsonb_build_object('report_id', v_report),
                'report:' || v_report::text);

    UPDATE platform.reports SET job_id = v_job WHERE id = v_report;

    PERFORM platform.emit_event('report.requested',
        jsonb_build_object('report_id', v_report, 'template', p_template_key, 'job_id', v_job),
        p_workspace_id, NULL, v_user, 'user', 'report', v_report::text);

    RETURN v_report;
END;
$$;

-- -----------------------------------------------------------------------------
-- render_report — THE PERMISSION-SCOPED QUERY.
--
-- The scoping is decided HERE, from the REQUESTER's permissions, at RENDER time.
-- Two members of the same workspace requesting the same template legitimately get
-- different reports. A privileged worker running with elevated rights is exactly
-- how a compliance report becomes a data leak — so the worker re-derives the
-- requester's authority instead of inheriting its own.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.render_report(p_report_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    r          platform.reports;
    v_read_all boolean;
    v_docs     jsonb;
    v_count    int;
    v_content  jsonb;
BEGIN
    SELECT * INTO r FROM platform.reports WHERE id = p_report_id FOR UPDATE;
    IF r.id IS NULL THEN
        RAISE EXCEPTION 'Report not found' USING ERRCODE = 'no_data_found';
    END IF;

    UPDATE platform.reports SET state = 'generating', updated_at = now() WHERE id = p_report_id;

    -- Re-derive the REQUESTER's scope. Never the worker's.
    v_read_all := platform.has_permission(r.workspace_id, r.requested_by, 'documents.read_all');

    SELECT COALESCE(jsonb_agg(jsonb_build_object(
                'document_id', d.id,
                'classification', d.classification,
                'state', d.state,
                'created_at', d.created_at) ORDER BY d.created_at), '[]'::jsonb),
           count(*)::int
      INTO v_docs, v_count
      FROM platform.documents d
     WHERE d.workspace_id = r.workspace_id
       AND (v_read_all OR d.created_by = r.requested_by);   -- <-- the scope

    v_content := jsonb_build_object(
        'template',   r.template_key,
        'title',      platform.t((SELECT title_key FROM platform.report_templates WHERE key = r.template_key), r.locale),
        'subtitle',   platform.t('report.privacy_summary.subtitle', r.locale,
                                 jsonb_build_object('count', v_count::text)),
        'locale',     r.locale,
        'scope',      CASE WHEN v_read_all THEN 'workspace' ELSE 'requester' END,
        'row_count',  v_count,
        'rows',       v_docs
    );

    UPDATE platform.reports
       SET state = 'rendered', content = v_content, row_count = v_count, updated_at = now()
     WHERE id = p_report_id;

    PERFORM platform.emit_event('report.rendered',
        jsonb_build_object('report_id', p_report_id, 'row_count', v_count,
                           'scope', CASE WHEN v_read_all THEN 'workspace' ELSE 'requester' END),
        r.workspace_id, NULL, r.requested_by, 'user', 'report', p_report_id::text);

    RETURN v_content;
END;
$$;

-- -----------------------------------------------------------------------------
-- seal_report — hash-chained evidence. sha256(content) linked to the previous
-- seal in this workspace, so the chain is append-only and tamper-EVIDENT: alter
-- any earlier report and every later seal stops verifying.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.seal_report(p_report_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, extensions, pg_catalog
AS $$
DECLARE
    r            platform.reports;
    v_prev       text;
    v_chash      text;
    v_seal       text;
BEGIN
    SELECT * INTO r FROM platform.reports WHERE id = p_report_id FOR UPDATE;
    IF r.state <> 'rendered' THEN
        RAISE EXCEPTION 'Only a rendered report can be sealed (state=%)', r.state
            USING ERRCODE = 'check_violation';
    END IF;

    SELECT seal_hash INTO v_prev FROM platform.reports
     WHERE workspace_id = r.workspace_id AND seal_hash IS NOT NULL
     ORDER BY sealed_at DESC LIMIT 1;

    v_chash := encode(digest(r.content::text, 'sha256'), 'hex');
    v_seal  := encode(digest(COALESCE(v_prev, '') || v_chash || p_report_id::text, 'sha256'), 'hex');

    UPDATE platform.reports
       SET state = 'sealed', content_hash = v_chash, prev_seal_hash = v_prev,
           seal_hash = v_seal, sealed_at = now(), updated_at = now()
     WHERE id = p_report_id;

    PERFORM platform.emit_event('report.sealed',
        jsonb_build_object('report_id', p_report_id, 'content_hash', v_chash, 'seal_hash', v_seal),
        r.workspace_id, NULL, r.requested_by, 'user', 'report', p_report_id::text);

    RETURN v_seal;
END;
$$;

-- The worker body for the `report.generate` job type: render → seal → complete.
-- This is the C2 internal contract: the report engine is a JOB CLIENT, like every
-- other async surface will be.
CREATE OR REPLACE FUNCTION platform.process_report_job(p_job_id uuid, p_worker text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_report uuid;
    v_seal   text;
BEGIN
    SELECT (payload->>'report_id')::uuid INTO v_report
    FROM platform.jobs WHERE id = p_job_id;

    IF NOT platform.heartbeat_job(p_job_id, p_worker, 10::smallint, 'rendering') THEN
        PERFORM platform.abandon_cancelled_job(p_job_id, p_worker);
        RETURN NULL;
    END IF;

    PERFORM platform.render_report(v_report);
    PERFORM platform.heartbeat_job(p_job_id, p_worker, 70::smallint, 'sealing');
    v_seal := platform.seal_report(v_report);
    PERFORM platform.complete_job(p_job_id, p_worker,
        jsonb_build_object('report_id', v_report, 'seal_hash', v_seal));

    RETURN v_report;
END;
$$;

-- Verify a sealed report against its own content. An auditor's primitive.
CREATE OR REPLACE FUNCTION platform.verify_report_seal(p_report_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER SET search_path = platform, public, extensions, pg_catalog
AS $$
  SELECT r.seal_hash = encode(digest(
             COALESCE(r.prev_seal_hash, '')
           || encode(digest(r.content::text, 'sha256'), 'hex')
           || r.id::text, 'sha256'), 'hex')
  FROM platform.reports r WHERE r.id = p_report_id AND r.state = 'sealed';
$$;

-- =============================================================================
-- GRANTS — S0.5 rule: nothing in `platform` is executable by PUBLIC.
-- Members may enqueue/cancel jobs and request reports; the worker-side ceremonies
-- (lease/complete/fail/seal) are service_role only. A member who could call
-- `complete_job` could mark an unrun report as done.
-- =============================================================================
DO $$
DECLARE f text;
BEGIN
    FOREACH f IN ARRAY ARRAY[
        'public.enqueue_job(uuid,text,jsonb,text,timestamptz,int)',
        'public.cancel_job(uuid)',
        'public.request_report(uuid,text,jsonb,text,text)'
    ] LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon', f);
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated, service_role', f);
        END IF;
    END LOOP;
END $$;

-- Every platform.* function added by this migration: service_role only.
DO $$
DECLARE f record;
BEGIN
    FOR f IN
        SELECT p.oid::regprocedure AS sig
        FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'platform'
          AND p.prorettype <> 'trigger'::regtype
          AND p.proname IN ('lease_jobs','heartbeat_job','complete_job','fail_job',
                            'abandon_cancelled_job','replay_dead_job','run_due_schedules',
                            'reap_expired_leases','render_report','seal_report',
                            'process_report_job','verify_report_seal','has_permission',
                            'resolve_locale','t')
    LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated', f.sig);
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', f.sig);
        END IF;
    END LOOP;
END $$;

-- `t()` and `resolve_locale()` are needed by authenticated clients to render UI.
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
        GRANT EXECUTE ON FUNCTION platform.t(text,text,jsonb) TO authenticated;
        GRANT EXECUTE ON FUNCTION platform.resolve_locale(uuid,uuid) TO authenticated;
    END IF;
END $$;

GRANT SELECT ON platform.job_queue_health TO service_role;
