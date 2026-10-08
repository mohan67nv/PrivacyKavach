-- =============================================================================
-- Platform S4.5 — Reports & Evidence · SQL acceptance tests
-- =============================================================================

-- 1. reports table
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='reports')), 'reports table must exist'; END $$;

-- 2. report_schedules table
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='report_schedules')), 'report_schedules table must exist'; END $$;

-- 3. evidence_bundles table
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='evidence_bundles')), 'evidence_bundles table must exist'; END $$;

-- 4. evidence_certificates table
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='evidence_certificates')), 'evidence_certificates table must exist'; END $$;

-- 5. reports table has type column (added via S4.5 ALTER)
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='platform' AND table_name='reports' AND column_name='type')), 'reports.type column must exist'; END $$;

-- 6. reports table has format column
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='platform' AND table_name='reports' AND column_name='format')), 'reports.format column must exist'; END $$;

-- 7. schedule frequency CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='report_schedules' AND ccu.column_name='frequency')), 'report_schedules.frequency CHECK'; END $$;

-- 8. evidence bundle_type CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='evidence_bundles' AND ccu.column_name='bundle_type')), 'evidence_bundles.bundle_type CHECK'; END $$;

-- 9. evidence status CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='evidence_bundles' AND ccu.column_name='status')), 'evidence_bundles.status CHECK'; END $$;

-- 10. Report-related tables RLS enabled (reports from S0.7 + 3 new)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM pg_tables WHERE schemaname='platform' AND tablename IN ('reports','report_schedules','evidence_bundles','evidence_certificates') AND rowsecurity=true) >= 4), 'All report/evidence tables RLS enabled'; END $$;

-- 11. Report preferences (4)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM public.preference_definitions WHERE key LIKE 'reports_%' OR key LIKE 'evidence_%') >= 4), 'Must have >= 4 report/evidence preferences'; END $$;

-- 12. Report/evidence events (14)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types WHERE type LIKE 'report.%' OR type LIKE 'evidence.%') >= 14), 'Must have >= 14 report/evidence events'; END $$;

-- 13. Event lockstep (some report events pre-existed from S0.7)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types) >= 342), 'Must have >= 342 total events'; END $$;

-- 14. Report schedule partial index exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname='platform' AND tablename='report_schedules' AND indexname='idx_report_schedules_next')), 'report_schedules partial index on next_run_at'; END $$;
