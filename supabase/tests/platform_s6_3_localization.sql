-- =============================================================================
-- Platform S6.3 — Localization + Telemetry Completion · SQL acceptance tests
-- =============================================================================

-- 1. locale_configs table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='locale_configs')), 'locale_configs must exist'; END $$;

-- 2. string_bundles table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='string_bundles')), 'string_bundles must exist'; END $$;

-- 3. telemetry_policies table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='telemetry_policies')), 'telemetry_policies must exist'; END $$;

-- 4. pseudonym_records table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='pseudonym_records')), 'pseudonym_records must exist'; END $$;

-- 5. opt_out_configs table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='opt_out_configs')), 'opt_out_configs must exist'; END $$;

-- 6. locale_configs.locale CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='locale_configs' AND ccu.column_name='locale')), 'locale_configs.locale CHECK'; END $$;

-- 7. telemetry_policies.schema CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='telemetry_policies' AND ccu.column_name='schema')), 'telemetry_policies.schema CHECK'; END $$;

-- 8. pseudonym_records.strategy CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='pseudonym_records' AND ccu.column_name='strategy')), 'pseudonym_records.strategy CHECK'; END $$;

-- 9. opt_out_configs.level CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='opt_out_configs' AND ccu.column_name='level')), 'opt_out_configs.level CHECK'; END $$;

-- 10. All 5 tables RLS enabled
DO $$ BEGIN ASSERT ((SELECT count(*) FROM pg_tables WHERE schemaname='platform' AND tablename IN ('locale_configs','string_bundles','telemetry_policies','pseudonym_records','opt_out_configs') AND rowsecurity=true) = 5), 'All 5 localization tables RLS'; END $$;

-- 11. Localization preferences (4)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM public.preference_definitions WHERE key LIKE 'localization_%' OR key LIKE 'telemetry_%') >= 4), 'Must have >= 4 localization/telemetry preferences'; END $$;

-- 12. Localization events (5 localization.*)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types WHERE type LIKE 'localization.%') >= 5), 'Must have >= 5 localization.* events'; END $$;

-- 13. Telemetry events (8 telemetry.*)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types WHERE type LIKE 'telemetry.%') >= 8), 'Must have >= 8 telemetry.* events'; END $$;

-- 14. Total event count (466 base + 14 localization = 480)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types) >= 480), 'Total event types must be >= 480 after S6.3'; END $$;
