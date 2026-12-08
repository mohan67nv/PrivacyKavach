-- =============================================================================
-- Platform S5.1 — Billing + Entitlements · SQL acceptance tests
-- =============================================================================

-- 1. subscriptions table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='subscriptions')), 'subscriptions must exist'; END $$;

-- 2. payments table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='payments')), 'payments must exist'; END $$;

-- 3. invoices table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='invoices')), 'invoices must exist'; END $$;

-- 4. dunning_states table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='dunning_states')), 'dunning_states must exist'; END $$;

-- 5. meter_warnings table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='meter_warnings')), 'meter_warnings must exist'; END $$;

-- 6. org_trial_requests table exists
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='org_trial_requests')), 'org_trial_requests must exist'; END $$;

-- 7. subscriptions.status CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='subscriptions' AND ccu.column_name='status')), 'subscriptions.status CHECK'; END $$;

-- 8. payments.status CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='payments' AND ccu.column_name='status')), 'payments.status CHECK'; END $$;

-- 9. dunning_states.stage CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='dunning_states' AND ccu.column_name='stage')), 'dunning_states.stage CHECK'; END $$;

-- 10. meter_warnings.level CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='meter_warnings' AND ccu.column_name='level')), 'meter_warnings.level CHECK'; END $$;

-- 11. All 6 tables RLS enabled
DO $$ BEGIN ASSERT ((SELECT count(*) FROM pg_tables WHERE schemaname='platform' AND tablename IN ('subscriptions','payments','invoices','dunning_states','meter_warnings','org_trial_requests') AND rowsecurity=true) = 6), 'All 6 billing tables RLS'; END $$;

-- 12. Billing preferences (4)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM public.preference_definitions WHERE key LIKE 'billing_%') >= 4), 'Must have >= 4 billing preferences'; END $$;

-- 13. Billing events (14)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types WHERE type LIKE 'billing.%') >= 14), 'Must have >= 14 billing.* events'; END $$;

-- 14. Total event count growing
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types) >= 356), 'Total event types must be >= 356'; END $$;
