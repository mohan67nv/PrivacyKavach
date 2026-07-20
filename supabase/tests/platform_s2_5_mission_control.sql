-- =============================================================================
-- Platform S2.5 — Mission Control + Activity Center · DO $$ block
-- Tests: 14 checks
-- =============================================================================
\set ON_ERROR_STOP on

DO $$
DECLARE
    v_count int;
BEGIN
    RAISE NOTICE '── S2.5 Mission Control + Activity Center ──';

    -- ① dashboard_configs table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'dashboard_configs';
    ASSERT v_count >= 7, 'check 1: dashboard_configs should have >= 7 columns, got ' || v_count;
    RAISE NOTICE 'check 1 ✅  dashboard_configs table exists (% columns)', v_count;

    -- ② activity_entries table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'activity_entries';
    ASSERT v_count >= 9, 'check 2: activity_entries should have >= 9 columns, got ' || v_count;
    RAISE NOTICE 'check 2 ✅  activity_entries table exists (% columns)', v_count;

    -- ③ activity_read_status table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'activity_read_status';
    ASSERT v_count >= 4, 'check 3: activity_read_status should have >= 4 columns, got ' || v_count;
    RAISE NOTICE 'check 3 ✅  activity_read_status table exists (% columns)', v_count;

    -- ④ trend_data_points table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'trend_data_points';
    ASSERT v_count >= 5, 'check 4: trend_data_points should have >= 5 columns, got ' || v_count;
    RAISE NOTICE 'check 4 ✅  trend_data_points table exists (% columns)', v_count;

    -- ⑤ org_status_snapshots table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'org_status_snapshots';
    ASSERT v_count >= 7, 'check 5: org_status_snapshots should have >= 7 columns, got ' || v_count;
    RAISE NOTICE 'check 5 ✅  org_status_snapshots table exists (% columns)', v_count;

    -- ⑥ my_day_actions table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'my_day_actions';
    ASSERT v_count >= 8, 'check 6: my_day_actions should have >= 8 columns, got ' || v_count;
    RAISE NOTICE 'check 6 ✅  my_day_actions table exists (% columns)', v_count;

    -- ⑦ activity_exports table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'activity_exports';
    ASSERT v_count >= 8, 'check 7: activity_exports should have >= 8 columns, got ' || v_count;
    RAISE NOTICE 'check 7 ✅  activity_exports table exists (% columns)', v_count;

    -- ⑧ dashboard_widget_state table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'dashboard_widget_state';
    ASSERT v_count >= 8, 'check 8: dashboard_widget_state should have >= 8 columns, got ' || v_count;
    RAISE NOTICE 'check 8 ✅  dashboard_widget_state table exists (% columns)', v_count;

    -- ⑨ All 8 tables have RLS enabled
    SELECT count(*)::int INTO v_count
      FROM pg_tables t
      JOIN pg_class c ON c.relname = t.tablename
           AND c.relnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'platform')
     WHERE t.schemaname = 'platform'
       AND t.tablename IN (
           'dashboard_configs','activity_entries','activity_read_status',
           'trend_data_points','org_status_snapshots','my_day_actions',
           'activity_exports','dashboard_widget_state')
       AND c.relrowsecurity = true;
    ASSERT v_count = 8, 'check 9: 8 tables should have RLS, got ' || v_count;
    RAISE NOTICE 'check 9 ✅  all 8 tables have RLS enabled';

    -- ⑩ 3 new widgets in registry (hero_summary, my_day, role_status)
    SELECT count(*)::int INTO v_count
      FROM public.widget_registry
     WHERE id IN ('hero_summary','my_day','role_status');
    ASSERT v_count = 3, 'check 10: 3 new widgets expected in registry, got ' || v_count;
    RAISE NOTICE 'check 10 ✅  3 new widgets registered (hero_summary, my_day, role_status)';

    -- ⑪ Widget registry now has >= 18 entries
    SELECT count(*)::int INTO v_count FROM public.widget_registry;
    ASSERT v_count >= 18, 'check 11: widget_registry should have >= 18, got ' || v_count;
    RAISE NOTICE 'check 11 ✅  widget_registry has % entries', v_count;

    -- ⑫ 10 dashboard/activity/org events registered
    SELECT count(*)::int INTO v_count
      FROM platform.event_types
     WHERE type LIKE 'dashboard.%' OR type LIKE 'activity.%' OR type LIKE 'org.%';
    ASSERT v_count >= 10, 'check 12: should have >= 10 dashboard/activity/org events, got ' || v_count;
    RAISE NOTICE 'check 12 ✅  dashboard/activity/org events (% entries)', v_count;

    -- ⑬ 4 dashboard preference keys
    SELECT count(*)::int INTO v_count
      FROM public.preference_definitions
     WHERE key IN ('dashboard_mode','activity_severity_filter',
                   'activity_auto_dismiss_days','org_status_refresh_interval');
    ASSERT v_count = 4, 'check 13: 4 dashboard preference keys expected, got ' || v_count;
    RAISE NOTICE 'check 13 ✅  4 dashboard preference keys';

    -- ⑭ Event catalog lockstep (>= 198)
    SELECT count(*)::int INTO v_count FROM platform.event_types;
    ASSERT v_count >= 198, 'check 14: event_types should have >= 198, got ' || v_count;
    RAISE NOTICE 'check 14 ✅  event_types lockstep (% entries)', v_count;

    RAISE NOTICE '── S2.5 all 14 checks passed ──';
END $$;
