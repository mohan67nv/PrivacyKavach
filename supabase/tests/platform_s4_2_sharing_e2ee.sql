-- =============================================================================
-- Platform S4.2 — Sharing + E2EE Lifecycle · SQL acceptance tests
-- =============================================================================

-- 1. share_records table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'share_records'
  )), 'share_records table must exist';
END $$;

-- 2. reencryption_grants table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'reencryption_grants'
  )), 'reencryption_grants table must exist';
END $$;

-- 3. key_lifecycle_events table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'key_lifecycle_events'
  )), 'key_lifecycle_events table must exist';
END $$;

-- 4. access_audit_entries table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'access_audit_entries'
  )), 'access_audit_entries table must exist';
END $$;

-- 5. share direction CHECK constraint
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'share_records'
      AND ccu.column_name = 'direction'
  )), 'share_records.direction must have CHECK constraint';
END $$;

-- 6. share purpose CHECK constraint
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'share_records'
      AND ccu.column_name = 'purpose'
  )), 'share_records.purpose must have CHECK constraint';
END $$;

-- 7. download_limitation CHECK constraint
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'share_records'
      AND ccu.column_name = 'download_limitation'
  )), 'share_records.download_limitation must have CHECK constraint';
END $$;

-- 8. reencryption grant status CHECK
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'reencryption_grants'
      AND ccu.column_name = 'status'
  )), 'reencryption_grants.status must have CHECK constraint';
END $$;

-- 9. key lifecycle action CHECK
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'key_lifecycle_events'
      AND ccu.column_name = 'action'
  )), 'key_lifecycle_events.action must have CHECK constraint';
END $$;

-- 10. access audit verdict CHECK
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'access_audit_entries'
      AND ccu.column_name = 'verdict'
  )), 'access_audit_entries.verdict must have CHECK constraint';
END $$;

-- 11. All 4 tables RLS enabled
DO $$ BEGIN
  ASSERT (
    (SELECT count(*) FROM pg_tables
     WHERE schemaname = 'platform'
       AND tablename IN ('share_records','reencryption_grants','key_lifecycle_events','access_audit_entries')
       AND rowsecurity = true) = 4
  ), 'All 4 sharing tables must have RLS enabled';
END $$;

-- 12. Sharing preferences registered (4 keys)
DO $$ BEGIN
  ASSERT (
    (SELECT count(*) FROM public.preference_definitions
     WHERE key LIKE 'sharing_%') >= 4
  ), 'Must have >= 4 sharing preference keys';
END $$;

-- 13. Sharing event types registered (16 events)
DO $$ BEGIN
  ASSERT (
    (SELECT count(*) FROM platform.event_types
     WHERE type LIKE 'sharing.%') >= 16
  ), 'Must have >= 16 sharing.* event types';
END $$;

-- 14. Event lockstep (283 + 16 = 299)
DO $$ BEGIN
  ASSERT (
    (SELECT count(*) FROM platform.event_types) >= 299
  ), 'Must have >= 299 total event types';
END $$;
