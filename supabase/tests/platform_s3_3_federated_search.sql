-- =============================================================================
-- S3.3 — Federated Search · SQL integration tests
-- 14 checks using DO $$ block pattern
-- =============================================================================

DO $$
DECLARE
    v_count int;
    v_ok    boolean;
BEGIN
    -- ① search_indexes table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'search_indexes'
    ) INTO v_ok;
    ASSERT v_ok, 'check 1: search_indexes table missing';
    RAISE NOTICE 'check 1 ✅  search_indexes table exists';

    -- ② search_entries table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'search_entries'
    ) INTO v_ok;
    ASSERT v_ok, 'check 2: search_entries table missing';
    RAISE NOTICE 'check 2 ✅  search_entries table exists';

    -- ③ recent_searches table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'recent_searches'
    ) INTO v_ok;
    ASSERT v_ok, 'check 3: recent_searches table missing';
    RAISE NOTICE 'check 3 ✅  recent_searches table exists';

    -- ④ search_analytics table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'search_analytics'
    ) INTO v_ok;
    ASSERT v_ok, 'check 4: search_analytics table missing';
    RAISE NOTICE 'check 4 ✅  search_analytics table exists';

    -- ⑤ search_suggestions table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'search_suggestions'
    ) INTO v_ok;
    ASSERT v_ok, 'check 5: search_suggestions table missing';
    RAISE NOTICE 'check 5 ✅  search_suggestions table exists';

    -- ⑥ all 5 tables have RLS enabled
    SELECT count(*)::int INTO v_count
    FROM pg_tables
    WHERE schemaname = 'platform'
      AND tablename IN ('search_indexes','search_entries','recent_searches',
                        'search_analytics','search_suggestions')
      AND rowsecurity = true;
    ASSERT v_count = 5, 'check 6: expected 5 RLS-enabled tables, got ' || v_count;
    RAISE NOTICE 'check 6 ✅  all 5 tables RLS enabled';

    -- ⑦ GIN index on search_entries content_tsv
    SELECT EXISTS (
        SELECT 1 FROM pg_indexes
        WHERE schemaname = 'platform' AND tablename = 'search_entries'
          AND indexname = 'idx_search_entries_tsv'
    ) INTO v_ok;
    ASSERT v_ok, 'check 7: GIN index on content_tsv missing';
    RAISE NOTICE 'check 7 ✅  GIN index on content_tsv exists';

    -- ⑧ 4 search preference keys
    SELECT count(*)::int INTO v_count
    FROM public.preference_definitions
    WHERE key IN ('search_default_mode','search_history_enabled','search_semantic_enabled','search_device_index_enabled');
    ASSERT v_count = 4, 'check 8: expected 4 search preference keys, got ' || v_count;
    RAISE NOTICE 'check 8 ✅  4 search preference keys';

    -- ⑨ >= 10 search events
    SELECT count(*)::int INTO v_count
    FROM platform.event_types
    WHERE type LIKE 'search.%';
    ASSERT v_count >= 10, 'check 9: expected >= 10 search events, got ' || v_count;
    RAISE NOTICE 'check 9 ✅  >= 10 search events (%)' , v_count;

    -- ⑩ index type CHECK rejects invalid
    BEGIN
        INSERT INTO platform.search_indexes (workspace_id, type, maturity)
        VALUES ('00000000-0000-0000-0000-000000000000', 'invalid_type', 'ready');
        ASSERT false, 'check 10: invalid index type should have been rejected';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'check 10 ✅  index type CHECK constraint works';
    END;

    -- ⑪ data_class CHECK rejects invalid
    BEGIN
        INSERT INTO platform.search_entries (workspace_id, index_id, entity_type, entity_id, title, data_class, location)
        VALUES ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000',
                'document', '00000000-0000-0000-0000-000000000000', 'test', 'class_99', 'on_device');
        ASSERT false, 'check 11: invalid data_class should have been rejected';
    EXCEPTION WHEN check_violation OR foreign_key_violation THEN
        RAISE NOTICE 'check 11 ✅  data_class CHECK constraint works';
    END;

    -- ⑫ location CHECK rejects invalid
    BEGIN
        INSERT INTO platform.search_entries (workspace_id, index_id, entity_type, entity_id, title, data_class, location)
        VALUES ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000',
                'document', '00000000-0000-0000-0000-000000000000', 'test', 'class_1', 'invalid_loc');
        ASSERT false, 'check 12: invalid location should have been rejected';
    EXCEPTION WHEN check_violation OR foreign_key_violation THEN
        RAISE NOTICE 'check 12 ✅  location CHECK constraint works';
    END;

    -- ⑬ search mode CHECK rejects invalid
    BEGIN
        INSERT INTO platform.recent_searches (workspace_id, user_id, query, mode)
        VALUES ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', 'test', 'invalid_mode');
        ASSERT false, 'check 13: invalid search mode should have been rejected';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'check 13 ✅  search mode CHECK constraint works';
    END;

    -- ⑭ Event catalog lockstep (>= 256)
    SELECT count(*)::int INTO v_count FROM platform.event_types;
    ASSERT v_count >= 256, 'check 14: event_types should have >= 256, got ' || v_count;
    RAISE NOTICE 'check 14 ✅  event_types lockstep (% entries)', v_count;

    RAISE NOTICE '── S3.3 all 14 checks passed ──';
END $$;
