-- =============================================================================
-- S3.2 — Copilot + Insights · SQL integration tests
-- 14 checks using DO $$ block pattern
-- =============================================================================

DO $$
DECLARE
    v_count int;
    v_ok    boolean;
BEGIN
    -- ① copilot_conversations table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'copilot_conversations'
    ) INTO v_ok;
    ASSERT v_ok, 'check 1: copilot_conversations table missing';
    RAISE NOTICE 'check 1 ✅  copilot_conversations table exists';

    -- ② copilot_messages table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'copilot_messages'
    ) INTO v_ok;
    ASSERT v_ok, 'check 2: copilot_messages table missing';
    RAISE NOTICE 'check 2 ✅  copilot_messages table exists';

    -- ③ copilot_citations table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'copilot_citations'
    ) INTO v_ok;
    ASSERT v_ok, 'check 3: copilot_citations table missing';
    RAISE NOTICE 'check 3 ✅  copilot_citations table exists';

    -- ④ insights table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'insights'
    ) INTO v_ok;
    ASSERT v_ok, 'check 4: insights table missing';
    RAISE NOTICE 'check 4 ✅  insights table exists';

    -- ⑤ insight_citations table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'insight_citations'
    ) INTO v_ok;
    ASSERT v_ok, 'check 5: insight_citations table missing';
    RAISE NOTICE 'check 5 ✅  insight_citations table exists';

    -- ⑥ eval_runs table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'eval_runs'
    ) INTO v_ok;
    ASSERT v_ok, 'check 6: eval_runs table missing';
    RAISE NOTICE 'check 6 ✅  eval_runs table exists';

    -- ⑦ eval_thresholds table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'eval_thresholds'
    ) INTO v_ok;
    ASSERT v_ok, 'check 7: eval_thresholds table missing';
    RAISE NOTICE 'check 7 ✅  eval_thresholds table exists';

    -- ⑧ all 7 tables have RLS enabled
    SELECT count(*)::int INTO v_count
    FROM pg_tables
    WHERE schemaname = 'platform'
      AND tablename IN ('copilot_conversations','copilot_messages','copilot_citations',
                        'insights','insight_citations','eval_runs','eval_thresholds')
      AND rowsecurity = true;
    ASSERT v_count = 7, 'check 8: expected 7 RLS-enabled tables, got ' || v_count;
    RAISE NOTICE 'check 8 ✅  all 7 tables RLS enabled';

    -- ⑨ 4 copilot/insight preference keys
    SELECT count(*)::int INTO v_count
    FROM public.preference_definitions
    WHERE key IN ('copilot_enabled','copilot_scope_default','insight_auto_dismiss_days','eval_auto_run');
    ASSERT v_count = 4, 'check 9: expected 4 copilot/insight preference keys, got ' || v_count;
    RAISE NOTICE 'check 9 ✅  4 copilot/insight preference keys';

    -- ⑩ >= 14 copilot/insight/eval events
    SELECT count(*)::int INTO v_count
    FROM platform.event_types
    WHERE type LIKE 'copilot.%' OR type LIKE 'insight.%' OR type LIKE 'eval.%';
    ASSERT v_count >= 14, 'check 10: expected >= 14 copilot/insight/eval events, got ' || v_count;
    RAISE NOTICE 'check 10 ✅  >= 14 copilot/insight/eval events (%)' , v_count;

    -- ⑪ copilot scope CHECK rejects invalid values
    BEGIN
        INSERT INTO platform.copilot_conversations (workspace_id, user_id, scope)
        VALUES ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', 'invalid_scope');
        ASSERT false, 'check 11: invalid scope should have been rejected';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'check 11 ✅  scope CHECK constraint works';
    END;

    -- ⑫ insight type CHECK rejects invalid
    BEGIN
        INSERT INTO platform.insights (workspace_id, type, title, explanation, priority)
        VALUES ('00000000-0000-0000-0000-000000000000', 'invalid_type', 'Test', 'Test', 'low');
        ASSERT false, 'check 12: invalid insight type should have been rejected';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'check 12 ✅  insight type CHECK constraint works';
    END;

    -- ⑬ eval verdict CHECK rejects invalid
    BEGIN
        INSERT INTO platform.eval_runs (model_key, model_version, dataset_id, verdict)
        VALUES ('test', 'v1', 'ds1', 'invalid_verdict');
        ASSERT false, 'check 13: invalid eval verdict should have been rejected';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'check 13 ✅  eval verdict CHECK constraint works';
    END;

    -- ⑭ Event catalog lockstep (>= 246)
    SELECT count(*)::int INTO v_count FROM platform.event_types;
    ASSERT v_count >= 246, 'check 14: event_types should have >= 246, got ' || v_count;
    RAISE NOTICE 'check 14 ✅  event_types lockstep (% entries)', v_count;

    RAISE NOTICE '── S3.2 all 14 checks passed ──';
END $$;
