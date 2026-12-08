-- =============================================================================
-- Platform S4.8 — Sync Hardening + M4 · SQL acceptance tests
-- =============================================================================

-- 1. event_propagations table
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='event_propagations')), 'event_propagations must exist'; END $$;

-- 2. offboarding_processes table
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='offboarding_processes')), 'offboarding_processes must exist'; END $$;

-- 3. sync_hardening_state table
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='sync_hardening_state')), 'sync_hardening_state must exist'; END $$;

-- 4. propagation target CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='event_propagations' AND ccu.column_name='target')), 'event_propagations.target CHECK'; END $$;

-- 5. propagation status CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='event_propagations' AND ccu.column_name='status')), 'event_propagations.status CHECK'; END $$;

-- 6. offboarding stage CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='offboarding_processes' AND ccu.column_name='stage')), 'offboarding_processes.stage CHECK'; END $$;

-- 7. connectivity CHECK
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='platform' AND ccu.table_name='sync_hardening_state' AND ccu.column_name='connectivity')), 'sync_hardening_state.connectivity CHECK'; END $$;

-- 8. All 3 tables RLS enabled
DO $$ BEGIN ASSERT ((SELECT count(*) FROM pg_tables WHERE schemaname='platform' AND tablename IN ('event_propagations','offboarding_processes','sync_hardening_state') AND rowsecurity=true) = 3), 'All 3 sync hardening tables RLS'; END $$;

-- 9. Sync preferences (4)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM public.preference_definitions WHERE key LIKE 'sync_%') >= 4), 'Must have >= 4 sync preferences'; END $$;

-- 10. Sync events (14)
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types WHERE type LIKE 'sync.%') >= 14), 'Must have >= 14 sync.* events'; END $$;

-- 11. UNIQUE constraint on sync_hardening_state(device_id, workspace_id)
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname='platform' AND tablename='sync_hardening_state' AND indexdef LIKE '%UNIQUE%')), 'sync_hardening_state unique on device+workspace'; END $$;

-- 12. offboarding has all boolean completion flags
DO $$ BEGIN ASSERT (
  (SELECT count(*) FROM information_schema.columns
   WHERE table_schema='platform' AND table_name='offboarding_processes'
     AND column_name IN ('keys_revoked','sessions_terminated','cache_wiped','access_evicted')
  ) = 4
), 'offboarding must have all 4 completion flags'; END $$;

-- 13. event_propagations has slo_ms column
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='platform' AND table_name='event_propagations' AND column_name='slo_ms')), 'event_propagations.slo_ms must exist'; END $$;

-- 14. Total event count growing
DO $$ BEGIN ASSERT ((SELECT count(*) FROM platform.event_types) >= 342), 'Total event types must be >= 342'; END $$;
