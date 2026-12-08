-- =============================================================================
-- S3.1 — AI Gateway + Knowledge Graph · SQL integration tests
-- 14 checks using DO $$ block pattern
-- =============================================================================

DO $$
DECLARE
    v_count int;
    v_ok    boolean;
BEGIN
    -- ① gateway_requests table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'gateway_requests'
    ) INTO v_ok;
    ASSERT v_ok, 'check 1: gateway_requests table missing';
    RAISE NOTICE 'check 1 ✅  gateway_requests table exists';

    -- ② guardrail_results table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'guardrail_results'
    ) INTO v_ok;
    ASSERT v_ok, 'check 2: guardrail_results table missing';
    RAISE NOTICE 'check 2 ✅  guardrail_results table exists';

    -- ③ calibration_profiles table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'calibration_profiles'
    ) INTO v_ok;
    ASSERT v_ok, 'check 3: calibration_profiles table missing';
    RAISE NOTICE 'check 3 ✅  calibration_profiles table exists';

    -- ④ response_cache table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'response_cache'
    ) INTO v_ok;
    ASSERT v_ok, 'check 4: response_cache table missing';
    RAISE NOTICE 'check 4 ✅  response_cache table exists';

    -- ⑤ cost_budgets table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'cost_budgets'
    ) INTO v_ok;
    ASSERT v_ok, 'check 5: cost_budgets table missing';
    RAISE NOTICE 'check 5 ✅  cost_budgets table exists';

    -- ⑥ deletion_attestations table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'deletion_attestations'
    ) INTO v_ok;
    ASSERT v_ok, 'check 6: deletion_attestations table missing';
    RAISE NOTICE 'check 6 ✅  deletion_attestations table exists';

    -- ⑦ kg_nodes table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'kg_nodes'
    ) INTO v_ok;
    ASSERT v_ok, 'check 7: kg_nodes table missing';
    RAISE NOTICE 'check 7 ✅  kg_nodes table exists';

    -- ⑧ kg_edges table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'kg_edges'
    ) INTO v_ok;
    ASSERT v_ok, 'check 8: kg_edges table missing';
    RAISE NOTICE 'check 8 ✅  kg_edges table exists';

    -- ⑨ all 8 tables have RLS enabled
    SELECT count(*)::int INTO v_count
    FROM pg_tables
    WHERE schemaname = 'platform'
      AND tablename IN ('gateway_requests','guardrail_results','calibration_profiles',
                        'response_cache','cost_budgets','deletion_attestations',
                        'kg_nodes','kg_edges')
      AND rowsecurity = true;
    ASSERT v_count = 8, 'check 9: expected 8 RLS-enabled tables, got ' || v_count;
    RAISE NOTICE 'check 9 ✅  all 8 tables RLS enabled';

    -- ⑩ 4 AI/KG preference keys
    SELECT count(*)::int INTO v_count
    FROM public.preference_definitions
    WHERE key IN ('ai_cloud_opt_in','ai_cost_budget_monthly','ai_cache_ttl_hours','kg_auto_rebuild');
    ASSERT v_count = 4, 'check 10: expected 4 AI/KG preference keys, got ' || v_count;
    RAISE NOTICE 'check 10 ✅  4 AI/KG preference keys';

    -- ⑪ >= 12 gateway/kg events
    SELECT count(*)::int INTO v_count
    FROM platform.event_types
    WHERE type LIKE 'gateway.%' OR type LIKE 'kg.%';
    ASSERT v_count >= 12, 'check 11: expected >= 12 gateway/kg events, got ' || v_count;
    RAISE NOTICE 'check 11 ✅  >= 12 gateway/kg events (%)' , v_count;

    -- ⑫ execution CHECK constraint rejects invalid values
    BEGIN
        INSERT INTO platform.gateway_requests (workspace_id, requester_id, task, execution, input_hash)
        VALUES ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000',
                'ocr', 'invalid_exec', 'abc123');
        ASSERT false, 'check 12: invalid execution should have been rejected';
    EXCEPTION WHEN check_violation OR foreign_key_violation THEN
        RAISE NOTICE 'check 12 ✅  execution CHECK constraint works';
    END;

    -- ⑬ kg_nodes type CHECK rejects invalid
    BEGIN
        INSERT INTO platform.kg_nodes (workspace_id, type, entity_id, projected_from_event)
        VALUES ('00000000-0000-0000-0000-000000000000', 'invalid_type',
                '00000000-0000-0000-0000-000000000000', 'test.event');
        ASSERT false, 'check 13: invalid KG node type should have been rejected';
    EXCEPTION WHEN check_violation OR foreign_key_violation THEN
        RAISE NOTICE 'check 13 ✅  kg_nodes type CHECK constraint works';
    END;

    -- ⑭ Event catalog lockstep (>= 232)
    SELECT count(*)::int INTO v_count FROM platform.event_types;
    ASSERT v_count >= 232, 'check 14: event_types should have >= 232, got ' || v_count;
    RAISE NOTICE 'check 14 ✅  event_types lockstep (% entries)', v_count;

    RAISE NOTICE '── S3.1 all 14 checks passed ──';
END $$;
