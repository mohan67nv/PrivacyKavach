-- =============================================================================
-- Platform S0.1 — Event Backbone test suite
-- Validates the S0.1 exit criteria (IMPLEMENTATION_MASTER_PLAN.md §11.2):
--   1. Outbox write is transactional with the state change (atomicity).
--   2. Relay delivers at-least-once (outbox -> event_log, published).
--   3. Replay rebuilds a test projection from the log.
--   4. DLQ traps poison events.
-- Plus: catalog enforcement, relay idempotency, cursor progress.
--
-- Self-contained and rolled back (like tenant_isolation_fuzz.sql): creates its
-- own projection table + handlers, asserts via RAISE NOTICE 'ok N', ROLLBACK.
-- Run: psql -v ON_ERROR_STOP=1 -f supabase/tests/platform_event_backbone.sql
-- =============================================================================
BEGIN;

SET LOCAL client_min_messages = notice;

-- Later migrations may legitimately leave operational events pending. Drain
-- that baseline inside this rolled-back transaction so relay counts below
-- measure only events produced by this test.
DO $$
BEGIN
    PERFORM platform.relay_outbox(10000);
END $$;

-- Test projection + handler (created in-transaction, rolled back at the end).
CREATE TEMP TABLE test_vault_count (workspace_id uuid PRIMARY KEY, cnt int NOT NULL DEFAULT 0);

-- A handler that projects document.vaulted into a per-workspace count, and
-- deliberately raises on a poison-flagged payload (for the DLQ test).
CREATE OR REPLACE FUNCTION pg_temp.test_vault_projection(p_event jsonb)
RETURNS void LANGUAGE plpgsql AS $fn$
BEGIN
    IF (p_event->'payload'->>'poison') = 'true' THEN
        RAISE EXCEPTION 'poison event: %', p_event->>'event_id';
    END IF;
    IF p_event->>'type' = 'document.vaulted' THEN
        INSERT INTO test_vault_count(workspace_id, cnt)
        VALUES ((p_event->>'workspace_id')::uuid, 1)
        ON CONFLICT (workspace_id) DO UPDATE SET cnt = test_vault_count.cnt + 1;
    END IF;
END $fn$;

DO $$
DECLARE
    ws        uuid := '11111111-1111-4111-8111-111111111111';
    n         int := 1;
    v_id      uuid;
    v_cnt     int;
    v_pub     int;
    v_dead    int;
    v_seq     bigint;
    rec       record;
    consumer  text := 'test_vault_projection_consumer';
BEGIN
    -- ----- 1. Catalog enforcement -------------------------------------------------
    BEGIN
        PERFORM platform.emit_event('does.not.exist', '{}'::jsonb);
        RAISE EXCEPTION 'FAIL % - unknown event type was accepted', n;
    EXCEPTION WHEN foreign_key_violation THEN
        RAISE NOTICE 'ok % - unknown event type is rejected by the catalog', n; n := n + 1;
    END;

    -- ----- 2. Outbox atomicity: rollback path -------------------------------------
    -- Emit inside a subtransaction that is then rolled back (by raising), and
    -- assert the event is gone: the event lives or dies with the producer's
    -- transaction (INV-2 / transactional outbox).
    BEGIN
        v_id := platform.emit_event('document.vaulted', jsonb_build_object('doc','rolled-back'), ws);
        RAISE EXCEPTION 'force rollback of this subtransaction';
    EXCEPTION WHEN OTHERS THEN
        NULL;  -- the emit above is rolled back with the subtransaction
    END;
    SELECT count(*) INTO v_cnt FROM platform.outbox WHERE workspace_id = ws;
    IF v_cnt <> 0 THEN RAISE EXCEPTION 'FAIL % - rolled-back emit left % outbox rows', n, v_cnt; END IF;
    RAISE NOTICE 'ok % - a rolled-back producer transaction leaves no event (atomicity)', n; n := n + 1;

    -- ----- 3. Outbox atomicity: commit path ---------------------------------------
    v_id := platform.emit_event('document.vaulted', jsonb_build_object('doc','d1'), ws);
    v_id := platform.emit_event('document.vaulted', jsonb_build_object('doc','d2'), ws);
    v_id := platform.emit_event('document.vaulted', jsonb_build_object('doc','d3'), ws);
    SELECT count(*) INTO v_cnt FROM platform.outbox WHERE workspace_id = ws AND status = 'pending';
    IF v_cnt <> 3 THEN RAISE EXCEPTION 'FAIL % - expected 3 pending, got %', n, v_cnt; END IF;
    RAISE NOTICE 'ok % - committed emits are durably queued in the outbox (3 pending)', n; n := n + 1;

    -- ----- 4. Relay: outbox -> event_log, at-least-once ---------------------------
    SELECT published, dead_lettered INTO v_pub, v_dead FROM platform.relay_outbox(100);
    IF v_pub <> 3 OR v_dead <> 0 THEN RAISE EXCEPTION 'FAIL % - relay published=% dead=%', n, v_pub, v_dead; END IF;
    SELECT count(*) INTO v_cnt FROM platform.event_log WHERE workspace_id = ws;
    IF v_cnt <> 3 THEN RAISE EXCEPTION 'FAIL % - event_log has % rows, expected 3', n, v_cnt; END IF;
    SELECT count(*) INTO v_cnt FROM platform.outbox WHERE workspace_id = ws AND status = 'published';
    IF v_cnt <> 3 THEN RAISE EXCEPTION 'FAIL % - outbox published count %, expected 3', n, v_cnt; END IF;
    RAISE NOTICE 'ok % - relay moved 3 events to the immutable log and marked them published', n; n := n + 1;

    -- ----- 5. Relay idempotency ----------------------------------------------------
    -- Re-running the relay must not duplicate already-published events.
    SELECT published, dead_lettered INTO v_pub, v_dead FROM platform.relay_outbox(100);
    SELECT count(*) INTO v_cnt FROM platform.event_log WHERE workspace_id = ws;
    IF v_cnt <> 3 THEN RAISE EXCEPTION 'FAIL % - re-relay duplicated log rows (now %)', n, v_cnt; END IF;
    RAISE NOTICE 'ok % - re-running the relay is idempotent (still 3 log rows)', n; n := n + 1;

    -- ----- 6. Consumer builds the projection --------------------------------------
    PERFORM platform.consume(consumer, 'pg_temp.test_vault_projection', 100, 5);
    SELECT cnt INTO v_cnt FROM test_vault_count WHERE workspace_id = ws;
    IF v_cnt <> 3 THEN RAISE EXCEPTION 'FAIL % - projection count %, expected 3', n, v_cnt; END IF;
    SELECT last_seq INTO v_seq FROM platform.consumer_cursors WHERE consumer_id = consumer;
    IF v_seq IS NULL OR v_seq = 0 THEN RAISE EXCEPTION 'FAIL % - consumer cursor did not advance', n; END IF;
    RAISE NOTICE 'ok % - consumer projected 3 document.vaulted events and advanced its cursor', n; n := n + 1;

    -- ----- 7. Replay rebuilds the projection from the log -------------------------
    TRUNCATE test_vault_count;
    PERFORM platform.reset_cursor(consumer);
    PERFORM platform.consume(consumer, 'pg_temp.test_vault_projection', 100, 5);
    SELECT cnt INTO v_cnt FROM test_vault_count WHERE workspace_id = ws;
    IF v_cnt <> 3 THEN RAISE EXCEPTION 'FAIL % - replay rebuilt count %, expected 3', n, v_cnt; END IF;
    RAISE NOTICE 'ok % - replay (reset_cursor + re-consume) rebuilt the projection identically', n; n := n + 1;

    -- ----- 8. DLQ traps a poison event without blocking the stream ----------------
    -- Emit good, poison, good; relay; then drive the poison consumer to its
    -- max attempts. It must dead-letter the poison and still process the tail.
    PERFORM platform.emit_event('document.vaulted', jsonb_build_object('doc','g1'), ws);
    PERFORM platform.emit_event('document.vaulted', jsonb_build_object('doc','p1','poison', true), ws);
    PERFORM platform.emit_event('document.vaulted', jsonb_build_object('doc','g2'), ws);
    PERFORM platform.relay_outbox(100);

    -- Drive the consumer up to max attempts (stops on transient failure each run).
    FOR v_cnt IN 1..6 LOOP
        SELECT dead_lettered INTO v_dead FROM platform.consume(consumer, 'pg_temp.test_vault_projection', 100, 3);
        EXIT WHEN EXISTS (SELECT 1 FROM platform.dead_letter WHERE source = consumer);
    END LOOP;

    SELECT count(*) INTO v_cnt FROM platform.dead_letter WHERE source = consumer;
    IF v_cnt <> 1 THEN RAISE EXCEPTION 'FAIL % - expected 1 dead-lettered event, got %', n, v_cnt; END IF;
    RAISE NOTICE 'ok % - a poison event is dead-lettered after max attempts', n; n := n + 1;

    -- After dead-lettering the poison, the consumer must have processed the tail:
    -- total good document.vaulted for ws = 3 (initial) + g1 + g2 = 5.
    SELECT cnt INTO v_cnt FROM test_vault_count WHERE workspace_id = ws;
    IF v_cnt <> 5 THEN RAISE EXCEPTION 'FAIL % - post-DLQ projection count %, expected 5', n, v_cnt; END IF;
    RAISE NOTICE 'ok % - the stream continues past the dead-lettered event (tail processed)', n; n := n + 1;

    RAISE NOTICE 'EVENT BACKBONE (S0.1) TEST SUITE: ALL % CHECKS PASSED', n - 1;
END $$;

ROLLBACK;
