-- =============================================================================
-- S1.9 Sync Engine Foundations — SQL Test Suite
-- =============================================================================
BEGIN;

-- ① 4 conflict resolution policies seeded
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM platform.conflict_resolution_policies) = 4,
    'expected 4 conflict resolution policies';
  RAISE NOTICE 'check 1 passed — 4 conflict resolution policies';
END $$;

-- ② All 4 strategies present
DO $$
BEGIN
  ASSERT (SELECT count(DISTINCT strategy) FROM platform.conflict_resolution_policies) = 4,
    'expected 4 distinct strategies';
  RAISE NOTICE 'check 2 passed — 4 distinct strategies';
END $$;

-- ③ sync_write_queue exists with RLS enabled
DO $$
BEGIN
  ASSERT (SELECT relrowsecurity FROM pg_class WHERE relname = 'sync_write_queue'),
    'sync_write_queue RLS not enabled';
  RAISE NOTICE 'check 3 passed — sync_write_queue RLS enabled';
END $$;

-- ④ sync_cursors exists with RLS enabled
DO $$
BEGIN
  ASSERT (SELECT relrowsecurity FROM pg_class WHERE relname = 'sync_cursors'),
    'sync_cursors RLS not enabled';
  RAISE NOTICE 'check 4 passed — sync_cursors RLS enabled';
END $$;

-- ⑤ tombstones table exists with RLS enabled
DO $$
BEGIN
  ASSERT (SELECT relrowsecurity FROM pg_class WHERE relname = 'tombstones'),
    'tombstones RLS not enabled';
  RAISE NOTICE 'check 5 passed — tombstones RLS enabled';
END $$;

-- ⑥ workspace_key_cache exists with RLS enabled
DO $$
BEGIN
  ASSERT (SELECT relrowsecurity FROM pg_class WHERE relname = 'workspace_key_cache'),
    'workspace_key_cache RLS not enabled';
  RAISE NOTICE 'check 6 passed — workspace_key_cache RLS enabled';
END $$;

-- ⑦ sync_conflicts table exists with RLS enabled
DO $$
BEGIN
  ASSERT (SELECT relrowsecurity FROM pg_class WHERE relname = 'sync_conflicts'),
    'sync_conflicts RLS not enabled';
  RAISE NOTICE 'check 7 passed — sync_conflicts RLS enabled';
END $$;

-- ⑧ 10 sync/workspace events registered
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM platform.event_types
    WHERE type LIKE 'sync.%' OR type = 'workspace.switch_cleared' OR type = 'workspace.replay_validated') = 10,
    'expected 10 sync events';
  RAISE NOTICE 'check 8 passed — 10 sync events registered';
END $$;

-- ⑨ Events on correct lanes (domain/audit/analytics)
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM platform.event_types
    WHERE type LIKE 'sync.%' AND lane NOT IN ('domain','audit','analytics')) = 0,
    'sync events on wrong lanes';
  RAISE NOTICE 'check 9 passed — sync events on correct lanes';
END $$;

-- ⑩ 3 sync preference keys
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM public.preference_definitions
    WHERE key IN ('sync_mode','offline_cache_ttl','conflict_notify')) = 3,
    'expected 3 sync preference keys';
  RAISE NOTICE 'check 10 passed — 3 sync preference keys';
END $$;

-- ⑪ workspace_switch_log has cleared_targets column
DO $$
BEGIN
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'platform' AND table_name = 'workspace_switch_log'
      AND column_name = 'cleared_targets'
  ), 'workspace_switch_log missing cleared_targets column';
  RAISE NOTICE 'check 11 passed — workspace_switch_log has cleared_targets';
END $$;

-- ⑫ Event catalog lockstep
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM platform.event_types) >= 148,
    'event catalog lockstep failed (expected >= 148)';
  RAISE NOTICE 'check 12 passed — event catalog lockstep (>= 148)';
END $$;

ROLLBACK;
