-- =============================================================================
-- Platform S6.2 — Resilience + Disaster Recovery · SQL acceptance tests
-- =============================================================================

-- 1. degradation_states table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='degradation_states')), 'degradation_states must exist'; END $$;

-- 2. drill_executions table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='drill_executions')), 'drill_executions must exist'; END $$;

-- 3. backup_policies table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='backup_policies')), 'backup_policies must exist'; END $$;

-- 4. backup_records table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='backup_records')), 'backup_records must exist'; END $$;

-- 5. restore_processes table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='restore_processes')), 'restore_processes must exist'; END $$;

-- 6. degradation_states.target CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='degradation_states' AND ccu.column_name='target')), 'degradation_states.target CHECK'; END $$;

-- 7. degradation_states.mode CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='degradation_states' AND ccu.column_name='mode')), 'degradation_states.mode CHECK'; END $$;

-- 8. drill_executions.drill_type CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='drill_executions' AND ccu.column_name='drill_type')), 'drill_executions.drill_type CHECK'; END $$;

-- 9. backup_policies.rpo_rto_class CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='backup_policies' AND ccu.column_name='rpo_rto_class')), 'backup_policies.rpo_rto_class CHECK'; END $$;

-- 10. All 5 tables RLS enabled
DO $$ BEGIN ASSERT ((SELECT count(*) FROM pg_tables WHERE schemaname='platform' AND tablename IN ('degradation_states','drill_executions','backup_policies','backup_records','restore_processes') AND rowsecurity=true) = 5), 'All 5 resilience tables RLS'; END $$;

-- 11. backup_policies has UNIQUE target constraint
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE table_schema='platform' AND table_name='backup_policies' AND constraint_type='UNIQUE')), 'backup_policies UNIQUE target'; END $$;

-- 12. backup_records references backup_policies
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.referential_constraints rc JOIN information_schema.constraint_column_usage ccu ON rc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='backup_records')), 'backup_records FK to backup_policies'; END $$;

-- 13. Resilience preferences (4)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM public.preference_definitions WHERE key LIKE 'resilience_%') >= 4), 'Must have >= 4 resilience preferences'; END $$;

-- 14. Resilience events (14)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types WHERE type LIKE 'resilience.%') >= 14), 'Must have >= 14 resilience.* events'; END $$;

-- 15. Total event count (452 + 14 resilience = 466)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types) >= 466), 'Total event types must be >= 466 after S6.2'; END $$;
