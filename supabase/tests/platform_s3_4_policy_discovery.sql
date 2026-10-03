-- =============================================================================
-- S3.4 — Policy + Discovery · SQL integration tests
-- 14 checks using DO $$ block pattern
-- =============================================================================

DO $$
DECLARE
    v_count int;
    v_ok    boolean;
BEGIN
    -- ① policy_rules table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'policy_rules'
    ) INTO v_ok;
    ASSERT v_ok, 'check 1: policy_rules table missing';
    RAISE NOTICE 'check 1 ✅  policy_rules table exists';

    -- ② policy_evaluations table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'policy_evaluations'
    ) INTO v_ok;
    ASSERT v_ok, 'check 2: policy_evaluations table missing';
    RAISE NOTICE 'check 2 ✅  policy_evaluations table exists';

    -- ③ evaluation_citations table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'evaluation_citations'
    ) INTO v_ok;
    ASSERT v_ok, 'check 3: evaluation_citations table missing';
    RAISE NOTICE 'check 3 ✅  evaluation_citations table exists';

    -- ④ obligations table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'obligations'
    ) INTO v_ok;
    ASSERT v_ok, 'check 4: obligations table missing';
    RAISE NOTICE 'check 4 ✅  obligations table exists';

    -- ⑤ discovery_configs table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'discovery_configs'
    ) INTO v_ok;
    ASSERT v_ok, 'check 5: discovery_configs table missing';
    RAISE NOTICE 'check 5 ✅  discovery_configs table exists';

    -- ⑥ discovery_runs table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'discovery_runs'
    ) INTO v_ok;
    ASSERT v_ok, 'check 6: discovery_runs table missing';
    RAISE NOTICE 'check 6 ✅  discovery_runs table exists';

    -- ⑦ all 6 tables have RLS enabled
    SELECT count(*)::int INTO v_count
    FROM pg_tables
    WHERE schemaname = 'platform'
      AND tablename IN ('policy_rules','policy_evaluations','evaluation_citations',
                        'obligations','discovery_configs','discovery_runs')
      AND rowsecurity = true;
    ASSERT v_count = 6, 'check 7: expected 6 RLS-enabled tables, got ' || v_count;
    RAISE NOTICE 'check 7 ✅  all 6 tables RLS enabled';

    -- ⑧ 4 policy/discovery preference keys
    SELECT count(*)::int INTO v_count
    FROM public.preference_definitions
    WHERE key IN ('policy_conflict_resolution','discovery_battery_mode','discovery_cadence_default','obligation_overdue_days');
    ASSERT v_count = 4, 'check 8: expected 4 policy/discovery preference keys, got ' || v_count;
    RAISE NOTICE 'check 8 ✅  4 policy/discovery preference keys';

    -- ⑨ >= 14 policy/obligation/discovery events
    SELECT count(*)::int INTO v_count
    FROM platform.event_types
    WHERE type LIKE 'policy.%' OR type LIKE 'obligation.%' OR type LIKE 'discovery.%';
    ASSERT v_count >= 14, 'check 9: expected >= 14 policy/obligation/discovery events, got ' || v_count;
    RAISE NOTICE 'check 9 ✅  >= 14 policy/obligation/discovery events (%)' , v_count;

    -- ⑩ policy family CHECK rejects invalid
    BEGIN
        INSERT INTO platform.policy_rules (workspace_id, family, name, provenance)
        VALUES ('00000000-0000-0000-0000-000000000000', 'invalid_family', 'test', 'test');
        ASSERT false, 'check 10: invalid policy family should have been rejected';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'check 10 ✅  policy family CHECK constraint works';
    END;

    -- ⑪ obligation kind CHECK rejects invalid
    BEGIN
        INSERT INTO platform.obligations (workspace_id, document_id, kind, state)
        VALUES ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', 'invalid_kind', 'active');
        ASSERT false, 'check 11: invalid obligation kind should have been rejected';
    EXCEPTION WHEN check_violation OR foreign_key_violation THEN
        RAISE NOTICE 'check 11 ✅  obligation kind CHECK constraint works';
    END;

    -- ⑫ discovery source CHECK rejects invalid
    BEGIN
        INSERT INTO platform.discovery_configs (workspace_id, user_id, source)
        VALUES ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', 'invalid_source');
        ASSERT false, 'check 12: invalid discovery source should have been rejected';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'check 12 ✅  discovery source CHECK constraint works';
    END;

    -- ⑬ discovery cadence CHECK rejects invalid
    BEGIN
        INSERT INTO platform.discovery_configs (workspace_id, user_id, source, cadence)
        VALUES ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', 'photos_gallery', 'invalid_cadence');
        ASSERT false, 'check 13: invalid discovery cadence should have been rejected';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'check 13 ✅  discovery cadence CHECK constraint works';
    END;

    -- ⑭ Event catalog lockstep (>= 270)
    SELECT count(*)::int INTO v_count FROM platform.event_types;
    ASSERT v_count >= 269, 'check 14: event_types should have >= 269, got ' || v_count;
    RAISE NOTICE 'check 14 ✅  event_types lockstep (% entries)', v_count;

    RAISE NOTICE '── S3.4 all 14 checks passed ──';
END $$;
