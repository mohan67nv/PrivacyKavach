-- =============================================================================
-- Platform S4.6 — Audit Center · SQL acceptance tests
-- =============================================================================

-- 1. audit_entries table
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='audit_entries')), 'audit_entries table must exist'; END $$;

-- 2. audit_exports table
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='audit_exports')), 'audit_exports table must exist'; END $$;

-- 3. audit_replays table
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='audit_replays')), 'audit_replays table must exist'; END $$;

-- 4. audit_tamper_checks table
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='audit_tamper_checks')), 'audit_tamper_checks table must exist'; END $$;

-- 5. audit_role_scope_views table
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='audit_role_scope_views')), 'audit_role_scope_views table must exist'; END $$;

-- 6. audit_entries has entry_hash column (tamper detection)
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='platform' AND table_name='audit_entries' AND column_name='entry_hash')), 'audit_entries.entry_hash column must exist'; END $$;

-- 7. audit_entries role CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='audit_entries' AND ccu.column_name='role')), 'audit_entries.role CHECK'; END $$;

-- 8. audit_entries action CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='audit_entries' AND ccu.column_name='action')), 'audit_entries.action CHECK'; END $$;

-- 9. audit_exports format CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='audit_exports' AND ccu.column_name='format')), 'audit_exports.format CHECK'; END $$;

-- 10. All audit tables RLS enabled (5 tables)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM pg_tables WHERE schemaname='platform' AND tablename IN ('audit_entries','audit_exports','audit_replays','audit_tamper_checks','audit_role_scope_views') AND rowsecurity=true) >= 5), 'All audit center tables RLS enabled'; END $$;

-- 11. Audit preferences (4)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM public.preference_definitions WHERE key LIKE 'audit_%') >= 4), 'Must have >= 4 audit preferences'; END $$;

-- 12. Audit center events (14)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types WHERE type LIKE 'audit_center.%') >= 14), 'Must have >= 14 audit_center events'; END $$;

-- 13. Total event count (prev 342 + 14 = 356)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types) >= 356), 'Must have >= 356 total events'; END $$;

-- 14. Composite index on workspace_id + time exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname='platform' AND tablename='audit_entries' AND indexname='idx_audit_entries_time')), 'audit_entries time index must exist'; END $$;
