-- =============================================================================
-- Platform S5.4 — EA Surfaces · SQL acceptance tests
-- =============================================================================

-- 1. ea_features table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='ea_features')), 'ea_features must exist'; END $$;

-- 2. waitlist_entries table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='waitlist_entries')), 'waitlist_entries must exist'; END $$;

-- 3. automation_rules table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='automation_rules')), 'automation_rules must exist'; END $$;

-- 4. automation_executions table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='automation_executions')), 'automation_executions must exist'; END $$;

-- 5. approval_requests table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='approval_requests')), 'approval_requests must exist'; END $$;

-- 6. ea_features.feature CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='ea_features' AND ccu.column_name='feature')), 'ea_features.feature CHECK'; END $$;

-- 7. ea_features.status CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='ea_features' AND ccu.column_name='status')), 'ea_features.status CHECK'; END $$;

-- 8. waitlist_entries.status CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='waitlist_entries' AND ccu.column_name='status')), 'waitlist_entries.status CHECK'; END $$;

-- 9. automation_rules.trigger CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='automation_rules' AND ccu.column_name='trigger')), 'automation_rules.trigger CHECK'; END $$;

-- 10. automation_executions.status CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='automation_executions' AND ccu.column_name='status')), 'automation_executions.status CHECK'; END $$;

-- 11. All 5 tables RLS enabled
DO $$ BEGIN ASSERT ((SELECT count(*) FROM pg_tables WHERE schemaname='platform' AND tablename IN ('ea_features','waitlist_entries','automation_rules','automation_executions','approval_requests') AND rowsecurity=true) = 5), 'All 5 EA tables RLS'; END $$;

-- 12. EA preferences (4)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM public.preference_definitions WHERE key LIKE 'ea_%') >= 4), 'Must have >= 4 ea preferences'; END $$;

-- 13. EA events (14)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types WHERE type LIKE 'ea.%') >= 14), 'Must have >= 14 ea.* events'; END $$;

-- 14. Total event count growing
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types) >= 382), 'Total event types must be >= 382'; END $$;
