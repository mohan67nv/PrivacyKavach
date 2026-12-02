-- =============================================================================
-- Platform S6.4 — Security + Privacy Gate · SQL acceptance tests
-- =============================================================================

-- 1. security_reviews table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='security_reviews')), 'security_reviews must exist'; END $$;

-- 2. security_findings table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='security_findings')), 'security_findings must exist'; END $$;

-- 3. security_test_results table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='security_test_results')), 'security_test_results must exist'; END $$;

-- 4. legal_determinations table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='legal_determinations')), 'legal_determinations must exist'; END $$;

-- 5. sbom_entries table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='sbom_entries')), 'sbom_entries must exist'; END $$;

-- 6. security_reviews.review_type CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='security_reviews' AND ccu.column_name='review_type')), 'security_reviews.review_type CHECK'; END $$;

-- 7. security_reviews.status CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='security_reviews' AND ccu.column_name='status')), 'security_reviews.status CHECK'; END $$;

-- 8. security_findings.severity CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='security_findings' AND ccu.column_name='severity')), 'security_findings.severity CHECK'; END $$;

-- 9. security_test_results.category CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='security_test_results' AND ccu.column_name='category')), 'security_test_results.category CHECK'; END $$;

-- 10. legal_determinations.status CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='legal_determinations' AND ccu.column_name='status')), 'legal_determinations.status CHECK'; END $$;

-- 11. All 5 tables RLS enabled
DO $$ BEGIN ASSERT ((SELECT count(*) FROM pg_tables WHERE schemaname='platform' AND tablename IN ('security_reviews','security_findings','security_test_results','legal_determinations','sbom_entries') AND rowsecurity=true) = 5), 'All 5 security tables RLS'; END $$;

-- 12. Security preferences (4)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM public.preference_definitions WHERE key LIKE 'security_%' OR key LIKE 'legal_%' OR key LIKE 'sbom_%' OR key LIKE 'pen_test_%') >= 4), 'Must have >= 4 security preferences'; END $$;

-- 13. Security events (14)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types WHERE type LIKE 'security.%') >= 14), 'Must have >= 14 security.* events'; END $$;

-- 14. Total event count (480 base + 14 security = 494)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types) >= 494), 'Total event types must be >= 494 after S6.4'; END $$;
