-- =============================================================================
-- Platform S6.1 — Observability + Capacity · SQL acceptance tests
-- =============================================================================

-- 1. slo_definitions table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='slo_definitions')), 'slo_definitions must exist'; END $$;

-- 2. budget_entries table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='budget_entries')), 'budget_entries must exist'; END $$;

-- 3. crash_reports table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='crash_reports')), 'crash_reports must exist'; END $$;

-- 4. lag_metrics table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='lag_metrics')), 'lag_metrics must exist'; END $$;

-- 5. load_profiles table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='load_profiles')), 'load_profiles must exist'; END $$;

-- 6. slo_definitions.slo_type CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='slo_definitions' AND ccu.column_name='slo_type')), 'slo_definitions.slo_type CHECK'; END $$;

-- 7. budget_entries.domain CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='budget_entries' AND ccu.column_name='domain')), 'budget_entries.domain CHECK'; END $$;

-- 8. crash_reports.severity CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='crash_reports' AND ccu.column_name='severity')), 'crash_reports.severity CHECK'; END $$;

-- 9. lag_metrics.source CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='lag_metrics' AND ccu.column_name='source')), 'lag_metrics.source CHECK'; END $$;

-- 10. load_profiles.tier CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='load_profiles' AND ccu.column_name='tier')), 'load_profiles.tier CHECK'; END $$;

-- 11. All 5 tables RLS enabled
DO $$ BEGIN ASSERT ((SELECT count(*) FROM pg_tables WHERE schemaname='platform' AND tablename IN ('slo_definitions','budget_entries','crash_reports','lag_metrics','load_profiles') AND rowsecurity=true) = 5), 'All 5 observability tables RLS'; END $$;

-- 12. Observability preferences (4)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM public.preference_definitions WHERE key LIKE 'observability_%') >= 4), 'Must have >= 4 observability preferences'; END $$;

-- 13. Observability events (14)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types WHERE type LIKE 'observability.%') >= 14), 'Must have >= 14 observability.* events'; END $$;

-- 14. Total event count (438 base + 14 observability = 452)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types) >= 452), 'Total event types must be >= 452 after S6.1'; END $$;
