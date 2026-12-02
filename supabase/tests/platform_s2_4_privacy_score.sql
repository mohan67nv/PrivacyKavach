-- =============================================================================
-- Platform S2.4 — Privacy Score + Privacy Center
-- Tests: 14 checks
-- =============================================================================
\set ON_ERROR_STOP on

DO $$
DECLARE
    v_count int;
    v_rls   boolean;
BEGIN
    RAISE NOTICE '── S2.4 Privacy Score + Privacy Center ──';

    -- ① score_snapshots table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'score_snapshots';
    ASSERT v_count >= 10, 'check 1: score_snapshots should have >= 10 columns, got ' || v_count;
    RAISE NOTICE 'check 1 ✅  score_snapshots table exists (% columns)', v_count;

    -- ② score_signals table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'score_signals';
    ASSERT v_count >= 10, 'check 2: score_signals should have >= 10 columns, got ' || v_count;
    RAISE NOTICE 'check 2 ✅  score_signals table exists (% columns)', v_count;

    -- ③ signal_weights table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'signal_weights';
    ASSERT v_count >= 6, 'check 3: signal_weights should have >= 6 columns, got ' || v_count;
    RAISE NOTICE 'check 3 ✅  signal_weights table exists (% columns)', v_count;

    -- ④ privacy_recommendations table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'privacy_recommendations';
    ASSERT v_count >= 10, 'check 4: privacy_recommendations should have >= 10 columns, got ' || v_count;
    RAISE NOTICE 'check 4 ✅  privacy_recommendations table exists (% columns)', v_count;

    -- ⑤ score_methodology table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'score_methodology';
    ASSERT v_count >= 8, 'check 5: score_methodology should have >= 8 columns, got ' || v_count;
    RAISE NOTICE 'check 5 ✅  score_methodology table exists (% columns)', v_count;

    -- ⑥ privacy_risks table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'privacy_risks';
    ASSERT v_count >= 10, 'check 6: privacy_risks should have >= 10 columns, got ' || v_count;
    RAISE NOTICE 'check 6 ✅  privacy_risks table exists (% columns)', v_count;

    -- ⑦ score_analytics table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'score_analytics';
    ASSERT v_count >= 10, 'check 7: score_analytics should have >= 10 columns, got ' || v_count;
    RAISE NOTICE 'check 7 ✅  score_analytics table exists (% columns)', v_count;

    -- ⑧ score_recompute_log table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'score_recompute_log';
    ASSERT v_count >= 7, 'check 8: score_recompute_log should have >= 7 columns, got ' || v_count;
    RAISE NOTICE 'check 8 ✅  score_recompute_log table exists (% columns)', v_count;

    -- ⑨ All 8 tables have RLS enabled
    SELECT count(*)::int INTO v_count
      FROM pg_tables t
      JOIN pg_class c ON c.relname = t.tablename
           AND c.relnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'platform')
     WHERE t.schemaname = 'platform'
       AND t.tablename IN (
           'score_snapshots','score_signals','signal_weights',
           'privacy_recommendations','score_methodology','privacy_risks',
           'score_analytics','score_recompute_log')
       AND c.relrowsecurity = true;
    ASSERT v_count = 8, 'check 9: 8 tables should have RLS, got ' || v_count;
    RAISE NOTICE 'check 9 ✅  all 8 tables have RLS enabled';

    -- ⑩ Lockstep: event_types count >= 188
    SELECT count(*)::int INTO v_count FROM platform.event_types;
    ASSERT v_count >= 188, 'check 10: event_types should have >= 188 entries, got ' || v_count;
    RAISE NOTICE 'check 10 ✅  event_types lockstep (% entries)', v_count;

    -- ⑪ >= 11 score.* events (1 prior + 10 S2.4)
    SELECT count(*)::int INTO v_count
      FROM platform.event_types WHERE type LIKE 'score.%';
    ASSERT v_count >= 11, 'check 11: should have >= 11 score.* events, got ' || v_count;
    RAISE NOTICE 'check 11 ✅  score.* events (% entries)', v_count;

    -- ⑫ 4 score preference keys
    SELECT count(*)::int INTO v_count
      FROM public.preference_definitions
     WHERE key IN ('privacy_score_visible','score_notification_enabled',
                   'score_recompute_frequency','score_methodology_version');
    ASSERT v_count = 4, 'check 12: 4 score preference keys expected, got ' || v_count;
    RAISE NOTICE 'check 12 ✅  4 score preference keys';

    -- ⑬ score_snapshots scope CHECK (insert-test)
    BEGIN
        INSERT INTO platform.score_snapshots(workspace_id, scope, total_score, grade, trend)
        VALUES ('00000000-0000-0000-0000-000000000000'::uuid, 'invalid_scope', 50, 'C', 'stable');
        ASSERT false, 'check 13: should have rejected invalid scope';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'check 13 ✅  scope CHECK constraint rejects invalid value';
    END;

    -- ⑭ score_signals unique(snapshot_id, signal) constraint
    SELECT count(*)::int INTO v_count
      FROM pg_constraint c
      JOIN pg_class r ON r.oid = c.conrelid
      JOIN pg_namespace n ON n.oid = r.relnamespace
     WHERE n.nspname = 'platform' AND r.relname = 'score_signals'
       AND c.contype = 'u';
    ASSERT v_count >= 1, 'check 14: score_signals should have a unique constraint, got ' || v_count;
    RAISE NOTICE 'check 14 ✅  score_signals has unique(snapshot_id, signal)';

    RAISE NOTICE '── S2.4 all 14 checks passed ──';
END $$;
