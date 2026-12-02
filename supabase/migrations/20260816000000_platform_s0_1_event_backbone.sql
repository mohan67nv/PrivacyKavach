-- =============================================================================
-- Platform Sprint S0.1 — Event Backbone core
-- Frozen architecture: PLATFORM_FOUNDATION_ARCHITECTURE.md §A2 (ADR-0013).
-- IMPLEMENTATION_MASTER_PLAN.md §11.2 (S0.1), §14 migration #1.
--
-- The platform's nervous system: a single, ordered, at-least-once,
-- transactionally-consistent event substrate.
--   * Producers emit via platform.emit_event() INSIDE their own transaction
--     (INV-2). The event exists iff the producer's state change commits.
--   * The relay (platform.relay_outbox) moves pending outbox rows into the
--     immutable, month-partitioned event_log, assigning a global monotonic
--     log_seq. It retries with backoff and dead-letters poison rows.
--   * Consumers read the event_log by cursor, idempotently, and any projection
--     is REBUILDABLE by replaying the log (reset_cursor + re-consume).
--
-- Transport for V1 is Postgres-native (outbox table + pg_cron relay), swappable
-- behind the relay without touching producers or consumers.
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS platform;

-- Global monotonic sequence: the cursor order across the partitioned log.
CREATE SEQUENCE IF NOT EXISTS platform.event_log_seq AS bigint;

-- -----------------------------------------------------------------------------
-- Event Catalog (v1) — the enumerated, versioned domain events (the contract).
-- Kept in sync with packages/platform/events/catalog.ts.
-- Lanes (frozen §A2): domain | audit | analytics | integration.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.event_types (
    type        text PRIMARY KEY,
    version     int  NOT NULL DEFAULT 1,
    lane        text NOT NULL CHECK (lane IN ('domain','audit','analytics','integration')),
    description text,
    created_at  timestamptz NOT NULL DEFAULT now()
);

INSERT INTO platform.event_types(type, version, lane, description) VALUES
    -- documents (A6)
    ('document.ingested',            1, 'domain',   'A source item was accepted into the ingestion pipeline'),
    ('document.classified',          1, 'domain',   'A document was classified with a confidence score'),
    ('document.vaulted',             1, 'domain',   'A document was approved and stored (encrypted) in the vault'),
    ('document.version_added',       1, 'domain',   'A new immutable version was added to a document'),
    ('document.shared',              1, 'domain',   'A document was shared with a recipient'),
    ('document.unshared',            1, 'domain',   'A document share was revoked'),
    ('document.deletion_requested',  1, 'domain',   'Deletion of a document/subject was requested'),
    ('document.deleted',             1, 'domain',   'A document was deleted (content shredded), certificate issued'),
    ('document.erased',              1, 'domain',   'A subject was crypto-shredded (right-to-erasure)'),
    ('retention.warning',            1, 'domain',   'A retention obligation entered its warning window'),
    -- consent (A5)
    ('consent.requested',            1, 'domain',   'A consent request was created'),
    ('consent.granted',              1, 'domain',   'A data principal granted consent'),
    ('consent.denied',               1, 'domain',   'A data principal denied consent'),
    ('consent.withdrawn',            1, 'domain',   'A data principal withdrew consent'),
    ('consent.expired',              1, 'domain',   'A consent expired'),
    ('processing.performed',         1, 'audit',    'Personal-data processing occurred under a declared purpose'),
    -- policy (B7)
    ('policy.evaluated',             1, 'domain',   'A policy was evaluated over a document/context'),
    ('policy.violated',             1, 'domain',   'A policy violation was detected'),
    -- org / identity / tenancy (B2)
    ('member.invited',               1, 'domain',   'A member was invited to a workspace'),
    ('member.joined',                1, 'domain',   'A member joined a workspace'),
    ('member.removed',               1, 'domain',   'A member was removed from a workspace'),
    ('membership.changed',           1, 'domain',   'A membership or role assignment changed'),
    ('workspace.created',            1, 'domain',   'A workspace was created'),
    ('workspace.switched',           1, 'analytics','A user switched active workspace'),
    ('workspace.template_updated',   1, 'domain',   'A workspace template/capabilities changed'),
    -- capability / billing / flags (A1, C1)
    ('plan.changed',                 1, 'domain',   'A billing plan / entitlement changed'),
    ('maturity.promoted',            1, 'domain',   'A capability maturity was promoted'),
    ('maturity.demoted',             1, 'domain',   'A capability maturity was demoted'),
    ('feature_flag.toggled',         1, 'domain',   'A feature flag value changed'),
    ('capability.denied',            1, 'analytics','A capability check was denied (friction signal)'),
    -- score / ingestion / discovery / notifications / ai / search / reports
    ('score.recomputed',             1, 'domain',   'A privacy/compliance score was recomputed'),
    ('connector.synced',             1, 'domain',   'A connector completed a sync'),
    ('ingestion.duplicate_detected', 1, 'domain',   'A duplicate item was detected during ingestion'),
    ('discovery.item_found',         1, 'domain',   'A discovery agent found a candidate item'),
    ('notification.dispatched',      1, 'domain',   'A notification was dispatched to a channel'),
    ('notification.delivered',       1, 'domain',   'A notification was delivered'),
    ('notification.failed',          1, 'domain',   'A notification delivery failed'),
    ('ai.generated',                 1, 'domain',   'An AI result was generated'),
    ('ai.cost_metered',              1, 'domain',   'AI usage was metered against an entitlement'),
    ('search.performed',             1, 'analytics','A search query was executed'),
    ('evidence.sealed',              1, 'audit',    'An evidence bundle was cryptographically sealed'),
    ('report.generated',            1, 'domain',    'A report was generated'),
    -- migration (A7)
    ('migration.step_completed',     1, 'domain',   'A migration step completed'),
    ('migration.integrity_failed',   1, 'domain',   'A migration integrity gate failed')
ON CONFLICT (type) DO NOTHING;

-- -----------------------------------------------------------------------------
-- Outbox — the transactional write buffer. Producers insert here in the same
-- transaction as their state change (via platform.emit_event).
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.outbox (
    event_id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    type            text NOT NULL REFERENCES platform.event_types(type),
    version         int  NOT NULL DEFAULT 1,
    occurred_at     timestamptz NOT NULL DEFAULT now(),
    actor_id        uuid,
    actor_type      text,
    workspace_id    uuid,
    org_id          uuid,
    subject_kind    text,
    subject_id      text,
    lane            text NOT NULL CHECK (lane IN ('domain','audit','analytics','integration')),
    payload         jsonb NOT NULL DEFAULT '{}'::jsonb,
    idempotency_key text,
    causation_id    uuid,
    correlation_id  uuid,
    status          text NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending','publishing','published','dead_letter')),
    attempts        int  NOT NULL DEFAULT 0,
    next_attempt_at timestamptz NOT NULL DEFAULT now(),
    last_error      text,
    created_at      timestamptz NOT NULL DEFAULT now(),
    published_at    timestamptz
);
CREATE INDEX IF NOT EXISTS idx_outbox_pending
    ON platform.outbox (next_attempt_at, created_at) WHERE status = 'pending';

-- -----------------------------------------------------------------------------
-- Event log — the immutable, month-partitioned append log. The single source
-- of truth for history; every projection is rebuildable by replaying it.
-- PK (occurred_at, event_id): partition-key-inclusive; idempotent on re-relay.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.event_log (
    log_seq         bigint NOT NULL DEFAULT nextval('platform.event_log_seq'),
    event_id        uuid NOT NULL,
    type            text NOT NULL,
    version         int  NOT NULL,
    occurred_at     timestamptz NOT NULL,
    actor_id        uuid,
    actor_type      text,
    workspace_id    uuid,
    org_id          uuid,
    subject_kind    text,
    subject_id      text,
    lane            text NOT NULL,
    payload         jsonb NOT NULL,
    idempotency_key text,
    causation_id    uuid,
    correlation_id  uuid,
    logged_at       timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (occurred_at, event_id)
) PARTITION BY RANGE (occurred_at);

CREATE INDEX IF NOT EXISTS idx_event_log_seq ON platform.event_log (log_seq);
CREATE INDEX IF NOT EXISTS idx_event_log_workspace ON platform.event_log (workspace_id, occurred_at);
CREATE INDEX IF NOT EXISTS idx_event_log_subject ON platform.event_log (subject_kind, subject_id, log_seq);

-- Monthly partition maintenance (a cron/maintenance job calls this ahead of time).
CREATE OR REPLACE FUNCTION platform.ensure_event_log_partition(p_month date)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public
AS $$
DECLARE
    v_start date := date_trunc('month', p_month)::date;
    v_end   date := (date_trunc('month', p_month) + interval '1 month')::date;
    v_name  text := 'event_log_' || to_char(v_start, 'YYYY_MM');
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE c.relname = v_name AND n.nspname = 'platform'
    ) THEN
        EXECUTE format(
            'CREATE TABLE platform.%I PARTITION OF platform.event_log FOR VALUES FROM (%L) TO (%L)',
            v_name, v_start, v_end);
    END IF;
END $$;

-- DEFAULT partition (catch-all so an insert never fails on a missing month),
-- plus current and next month partitions to establish the monthly structure.
CREATE TABLE IF NOT EXISTS platform.event_log_default PARTITION OF platform.event_log DEFAULT;
SELECT platform.ensure_event_log_partition(now()::date);
SELECT platform.ensure_event_log_partition((now() + interval '1 month')::date);

-- -----------------------------------------------------------------------------
-- Dead-letter queue — poison events (relay-side or consumer-side).
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.dead_letter (
    event_id   uuid NOT NULL,
    source     text NOT NULL,             -- 'relay' | consumer_id
    type       text,
    payload    jsonb,
    attempts   int  NOT NULL,
    last_error text,
    envelope   jsonb,                      -- full snapshot for repair/replay
    failed_at  timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (event_id, source)
);

-- -----------------------------------------------------------------------------
-- Consumer cursors + per-consumer failure tracking.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.consumer_cursors (
    consumer_id text PRIMARY KEY,
    last_seq    bigint NOT NULL DEFAULT 0,
    updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.consumer_failures (
    consumer_id text NOT NULL,
    event_id    uuid NOT NULL,
    attempts    int  NOT NULL DEFAULT 0,
    last_error  text,
    updated_at  timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (consumer_id, event_id)
);

-- -----------------------------------------------------------------------------
-- emit_event — the ONLY producer entry point. Called inside the producer's
-- transaction; validates against the catalog; inserts into the outbox.
-- SECURITY DEFINER so definer-owned producer triggers can emit through this
-- controlled gate; EXECUTE is granted to service_role only (no direct
-- authenticated forging).
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.emit_event(
    p_type           text,
    p_payload        jsonb       DEFAULT '{}'::jsonb,
    p_workspace_id   uuid        DEFAULT NULL,
    p_org_id         uuid        DEFAULT NULL,
    p_actor_id       uuid        DEFAULT NULL,
    p_actor_type     text        DEFAULT NULL,
    p_subject_kind   text        DEFAULT NULL,
    p_subject_id     text        DEFAULT NULL,
    p_lane           text        DEFAULT NULL,
    p_idempotency_key text       DEFAULT NULL,
    p_causation_id   uuid        DEFAULT NULL,
    p_correlation_id uuid        DEFAULT NULL,
    p_version        int         DEFAULT NULL,
    p_occurred_at    timestamptz DEFAULT now()
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public
AS $$
DECLARE
    v_lane    text;
    v_version int;
    v_id      uuid := gen_random_uuid();
BEGIN
    SELECT lane, version INTO v_lane, v_version FROM platform.event_types WHERE type = p_type;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Unknown event type "%": not in platform.event_types catalog', p_type
            USING ERRCODE = 'foreign_key_violation';
    END IF;

    INSERT INTO platform.outbox(
        event_id, type, version, occurred_at, actor_id, actor_type,
        workspace_id, org_id, subject_kind, subject_id, lane, payload,
        idempotency_key, causation_id, correlation_id)
    VALUES (
        v_id, p_type, COALESCE(p_version, v_version), p_occurred_at, p_actor_id, p_actor_type,
        p_workspace_id, p_org_id, p_subject_kind, p_subject_id, COALESCE(p_lane, v_lane), p_payload,
        p_idempotency_key, p_causation_id, p_correlation_id);

    RETURN v_id;
END $$;

-- -----------------------------------------------------------------------------
-- relay_outbox — moves pending outbox rows into the immutable event_log
-- (assigning log_seq), marking them published. Retries with exponential
-- backoff; dead-letters after p_max_attempts. Idempotent (ON CONFLICT on the
-- log's (occurred_at,event_id) PK). FOR UPDATE SKIP LOCKED = safe concurrency.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.relay_outbox(p_batch int DEFAULT 500, p_max_attempts int DEFAULT 5)
RETURNS TABLE(published int, dead_lettered int)
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public
AS $$
DECLARE
    r          platform.outbox%rowtype;
    v_pub      int := 0;
    v_dead     int := 0;
BEGIN
    FOR r IN
        SELECT * FROM platform.outbox
        WHERE status = 'pending' AND next_attempt_at <= now()
        ORDER BY created_at
        LIMIT p_batch
        FOR UPDATE SKIP LOCKED
    LOOP
        BEGIN
            INSERT INTO platform.event_log(
                log_seq, event_id, type, version, occurred_at, actor_id, actor_type,
                workspace_id, org_id, subject_kind, subject_id, lane, payload,
                idempotency_key, causation_id, correlation_id)
            VALUES (
                nextval('platform.event_log_seq'), r.event_id, r.type, r.version, r.occurred_at,
                r.actor_id, r.actor_type, r.workspace_id, r.org_id, r.subject_kind, r.subject_id,
                r.lane, r.payload, r.idempotency_key, r.causation_id, r.correlation_id)
            ON CONFLICT (occurred_at, event_id) DO NOTHING;

            UPDATE platform.outbox
                SET status = 'published', published_at = now()
                WHERE event_id = r.event_id;
            v_pub := v_pub + 1;
        EXCEPTION WHEN OTHERS THEN
            IF r.attempts + 1 >= p_max_attempts THEN
                INSERT INTO platform.dead_letter(event_id, source, type, payload, attempts, last_error, envelope)
                VALUES (r.event_id, 'relay', r.type, r.payload, r.attempts + 1, SQLERRM, to_jsonb(r))
                ON CONFLICT (event_id, source) DO NOTHING;
                UPDATE platform.outbox
                    SET status = 'dead_letter', attempts = attempts + 1, last_error = SQLERRM
                    WHERE event_id = r.event_id;
                v_dead := v_dead + 1;
            ELSE
                UPDATE platform.outbox
                    SET attempts = attempts + 1,
                        last_error = SQLERRM,
                        next_attempt_at = now() + (interval '1 second' * power(2, attempts + 1))
                    WHERE event_id = r.event_id;
            END IF;
        END;
    END LOOP;

    RETURN QUERY SELECT v_pub, v_dead;
END $$;

-- -----------------------------------------------------------------------------
-- Consumer primitives — read from cursor, advance, reset (replay).
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.read_events(p_consumer text, p_batch int DEFAULT 500)
RETURNS SETOF platform.event_log
LANGUAGE sql STABLE
SECURITY DEFINER SET search_path = platform, public
AS $$
    SELECT e.* FROM platform.event_log e
    WHERE e.log_seq > COALESCE(
        (SELECT last_seq FROM platform.consumer_cursors WHERE consumer_id = p_consumer), 0)
    ORDER BY e.log_seq
    LIMIT p_batch;
$$;

CREATE OR REPLACE FUNCTION platform.advance_cursor(p_consumer text, p_seq bigint)
RETURNS void
LANGUAGE sql
SECURITY DEFINER SET search_path = platform, public
AS $$
    INSERT INTO platform.consumer_cursors(consumer_id, last_seq, updated_at)
    VALUES (p_consumer, p_seq, now())
    ON CONFLICT (consumer_id) DO UPDATE
        SET last_seq = GREATEST(platform.consumer_cursors.last_seq, EXCLUDED.last_seq),
            updated_at = now();
$$;

CREATE OR REPLACE FUNCTION platform.reset_cursor(p_consumer text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER SET search_path = platform, public
AS $$
    INSERT INTO platform.consumer_cursors(consumer_id, last_seq, updated_at)
    VALUES (p_consumer, 0, now())
    ON CONFLICT (consumer_id) DO UPDATE SET last_seq = 0, updated_at = now();
$$;

-- -----------------------------------------------------------------------------
-- consume — generic idempotent consumer runner. Reads events from the cursor,
-- dispatches each to p_handler (a function name taking one jsonb argument),
-- advances the cursor on success. On handler failure: increments a per-event
-- attempt counter; after p_max_attempts, dead-letters the event and advances
-- past it (a single poison event never blocks the stream forever); before that,
-- stops the run to preserve order and retry on the next call. A failed handler's
-- partial writes are rolled back by the per-event subtransaction.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.consume(
    p_consumer text, p_handler text, p_batch int DEFAULT 500, p_max_attempts int DEFAULT 5)
RETURNS TABLE(processed int, dead_lettered int, stopped boolean)
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public
AS $$
DECLARE
    e         platform.event_log%rowtype;
    v_proc    int := 0;
    v_dead    int := 0;
    v_stopped boolean := false;
    v_att     int;
BEGIN
    FOR e IN SELECT * FROM platform.read_events(p_consumer, p_batch) LOOP
        BEGIN
            EXECUTE format('SELECT %s($1)', p_handler) USING to_jsonb(e);
            PERFORM platform.advance_cursor(p_consumer, e.log_seq);
            DELETE FROM platform.consumer_failures WHERE consumer_id = p_consumer AND event_id = e.event_id;
            v_proc := v_proc + 1;
        EXCEPTION WHEN OTHERS THEN
            INSERT INTO platform.consumer_failures(consumer_id, event_id, attempts, last_error)
            VALUES (p_consumer, e.event_id, 1, SQLERRM)
            ON CONFLICT (consumer_id, event_id) DO UPDATE
                SET attempts = platform.consumer_failures.attempts + 1,
                    last_error = EXCLUDED.last_error, updated_at = now()
            RETURNING attempts INTO v_att;

            IF v_att >= p_max_attempts THEN
                INSERT INTO platform.dead_letter(event_id, source, type, payload, attempts, last_error, envelope)
                VALUES (e.event_id, p_consumer, e.type, e.payload, v_att, SQLERRM, to_jsonb(e))
                ON CONFLICT (event_id, source) DO NOTHING;
                PERFORM platform.advance_cursor(p_consumer, e.log_seq);
                DELETE FROM platform.consumer_failures WHERE consumer_id = p_consumer AND event_id = e.event_id;
                v_dead := v_dead + 1;
                -- continue to the next event
            ELSE
                v_stopped := true;
                EXIT;  -- preserve order; retry this event on the next run
            END IF;
        END;
    END LOOP;

    RETURN QUERY SELECT v_proc, v_dead, v_stopped;
END $$;

-- -----------------------------------------------------------------------------
-- App-tier consumer helpers — the TypeScript consumer harness
-- (supabase/functions/_platform/events/consumer.ts) drives failure tracking and
-- dead-lettering through these RPCs, so app-tier consumers behave identically to
-- the in-database platform.consume() runner.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.record_consumer_failure(p_consumer text, p_event_id uuid, p_error text)
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public
AS $$
DECLARE v_att int;
BEGIN
    INSERT INTO platform.consumer_failures(consumer_id, event_id, attempts, last_error)
    VALUES (p_consumer, p_event_id, 1, p_error)
    ON CONFLICT (consumer_id, event_id) DO UPDATE
        SET attempts = platform.consumer_failures.attempts + 1,
            last_error = EXCLUDED.last_error, updated_at = now()
    RETURNING attempts INTO v_att;
    RETURN v_att;
END $$;

CREATE OR REPLACE FUNCTION platform.clear_consumer_failure(p_consumer text, p_event_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER SET search_path = platform, public
AS $$
    DELETE FROM platform.consumer_failures WHERE consumer_id = p_consumer AND event_id = p_event_id;
$$;

CREATE OR REPLACE FUNCTION platform.dead_letter_event(
    p_event_id uuid, p_source text, p_type text, p_payload jsonb,
    p_attempts int, p_error text, p_envelope jsonb)
RETURNS void
LANGUAGE sql
SECURITY DEFINER SET search_path = platform, public
AS $$
    INSERT INTO platform.dead_letter(event_id, source, type, payload, attempts, last_error, envelope)
    VALUES (p_event_id, p_source, p_type, p_payload, p_attempts, p_error, p_envelope)
    ON CONFLICT (event_id, source) DO NOTHING;
$$;

-- -----------------------------------------------------------------------------
-- Security: internal infrastructure. RLS on; service_role only. The
-- SECURITY DEFINER functions are the controlled entry points.
-- -----------------------------------------------------------------------------
ALTER TABLE platform.event_types      ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.outbox           ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.event_log        ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.dead_letter      ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.consumer_cursors ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.consumer_failures ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
        EXECUTE 'GRANT USAGE ON SCHEMA platform TO service_role';
        EXECUTE 'GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA platform TO service_role';
        EXECUTE 'GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA platform TO service_role';
        EXECUTE 'CREATE POLICY platform_service_all ON platform.event_types      FOR ALL TO service_role USING (true) WITH CHECK (true)';
        EXECUTE 'CREATE POLICY platform_service_all ON platform.outbox           FOR ALL TO service_role USING (true) WITH CHECK (true)';
        EXECUTE 'CREATE POLICY platform_service_all ON platform.event_log        FOR ALL TO service_role USING (true) WITH CHECK (true)';
        EXECUTE 'CREATE POLICY platform_service_all ON platform.dead_letter      FOR ALL TO service_role USING (true) WITH CHECK (true)';
        EXECUTE 'CREATE POLICY platform_service_all ON platform.consumer_cursors FOR ALL TO service_role USING (true) WITH CHECK (true)';
        EXECUTE 'CREATE POLICY platform_service_all ON platform.consumer_failures FOR ALL TO service_role USING (true) WITH CHECK (true)';
        -- emit_event is the only producer entry point exposed to the app tier.
        EXECUTE 'GRANT EXECUTE ON FUNCTION platform.emit_event(text,jsonb,uuid,uuid,uuid,text,text,text,text,text,uuid,uuid,int,timestamptz) TO service_role';
        EXECUTE 'GRANT EXECUTE ON FUNCTION platform.relay_outbox(int,int) TO service_role';
        EXECUTE 'GRANT EXECUTE ON FUNCTION platform.read_events(text,int) TO service_role';
        EXECUTE 'GRANT EXECUTE ON FUNCTION platform.advance_cursor(text,bigint) TO service_role';
        EXECUTE 'GRANT EXECUTE ON FUNCTION platform.reset_cursor(text) TO service_role';
        EXECUTE 'GRANT EXECUTE ON FUNCTION platform.consume(text,text,int,int) TO service_role';
        EXECUTE 'GRANT EXECUTE ON FUNCTION platform.record_consumer_failure(text,uuid,text) TO service_role';
        EXECUTE 'GRANT EXECUTE ON FUNCTION platform.clear_consumer_failure(text,uuid) TO service_role';
        EXECUTE 'GRANT EXECUTE ON FUNCTION platform.dead_letter_event(uuid,text,text,jsonb,int,text,jsonb) TO service_role';
        EXECUTE 'GRANT EXECUTE ON FUNCTION platform.ensure_event_log_partition(date) TO service_role';
    END IF;
END $$;

-- -----------------------------------------------------------------------------
-- Relay scheduling — pure-plpgsql relay runs on pg_cron where available.
-- Guarded so raw-Postgres CI (no pg_cron) and sub-minute-unsupported builds
-- both apply cleanly. Falls back to per-minute if seconds syntax is unsupported.
-- -----------------------------------------------------------------------------
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_cron') THEN
        IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'platform-relay-outbox') THEN
            PERFORM cron.unschedule('platform-relay-outbox');
        END IF;
        BEGIN
            PERFORM cron.schedule('platform-relay-outbox', '10 seconds', 'SELECT platform.relay_outbox(500);');
        EXCEPTION WHEN OTHERS THEN
            PERFORM cron.schedule('platform-relay-outbox', '* * * * *', 'SELECT platform.relay_outbox(500);');
        END;
    END IF;
END $$;
