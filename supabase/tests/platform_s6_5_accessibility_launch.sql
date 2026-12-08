-- =============================================================================
-- Platform S6.5 — Accessibility + Launch · SQL acceptance tests
-- =============================================================================

-- 1. a11y_audits table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='a11y_audits')), 'a11y_audits must exist'; END $$;

-- 2. contrast_results table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='contrast_results')), 'contrast_results must exist'; END $$;

-- 3. assistive_tech_results table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='assistive_tech_results')), 'assistive_tech_results must exist'; END $$;

-- 4. release_waves table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='release_waves')), 'release_waves must exist'; END $$;

-- 5. launch_checklists table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='launch_checklists')), 'launch_checklists must exist'; END $$;

-- 6. a11y_audits.audit_type CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='a11y_audits' AND ccu.column_name='audit_type')), 'a11y_audits.audit_type CHECK'; END $$;

-- 7. a11y_audits.status CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='a11y_audits' AND ccu.column_name='status')), 'a11y_audits.status CHECK'; END $$;

-- 8. contrast_results.target CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='contrast_results' AND ccu.column_name='target')), 'contrast_results.target CHECK'; END $$;

-- 9. assistive_tech_results.technology CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='assistive_tech_results' AND ccu.column_name='technology')), 'assistive_tech_results.technology CHECK'; END $$;

-- 10. release_waves.stage CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='release_waves' AND ccu.column_name='stage')), 'release_waves.stage CHECK'; END $$;

-- 11. All 5 tables RLS enabled
DO $$ BEGIN ASSERT ((SELECT count(*) FROM pg_tables WHERE schemaname='platform' AND tablename IN ('a11y_audits','contrast_results','assistive_tech_results','release_waves','launch_checklists') AND rowsecurity=true) = 5), 'All 5 accessibility tables RLS'; END $$;

-- 12. Accessibility preferences (4)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM public.preference_definitions WHERE key LIKE 'accessibility_%' OR key LIKE 'launch_%') >= 4), 'Must have >= 4 accessibility/launch preferences'; END $$;

-- 13. Accessibility + launch events (14)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types WHERE type LIKE 'accessibility.%' OR type LIKE 'launch.%') >= 14), 'Must have >= 14 accessibility/launch events'; END $$;

-- 14. Total event count (494 base + 14 launch = 508)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types) >= 508), 'Total event types must be >= 508 after S6.5'; END $$;
