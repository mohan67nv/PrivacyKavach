-- =============================================================================
-- Platform S4.7 — Security Center · SQL acceptance tests
-- Pattern: DO $$ ... END $$; with ASSERT (not pgTAP)
-- =============================================================================

-- 1. sc_devices table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'sc_devices'
  )), 'sc_devices table must exist';
END $$;

-- 2. sc_sessions table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'sc_sessions'
  )), 'sc_sessions table must exist';
END $$;

-- 3. sc_encryption_indicators table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'sc_encryption_indicators'
  )), 'sc_encryption_indicators table must exist';
END $$;

-- 4. sc_who_can_read table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'sc_who_can_read'
  )), 'sc_who_can_read table must exist';
END $$;

-- 5. sc_security_history table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'sc_security_history'
  )), 'sc_security_history table must exist';
END $$;

-- 6. sc_recommendations table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'sc_recommendations'
  )), 'sc_recommendations table must exist';
END $$;

-- 7. sc_remote_wipes table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'sc_remote_wipes'
  )), 'sc_remote_wipes table must exist';
END $$;

-- 8. Device trust_level CHECK constraint
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'sc_devices'
      AND ccu.column_name = 'trust_level'
  )), 'sc_devices.trust_level must have CHECK constraint';
END $$;

-- 9. Session status CHECK constraint
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'sc_sessions'
      AND ccu.column_name = 'status'
  )), 'sc_sessions.status must have CHECK constraint';
END $$;

-- 10. RLS enabled on sc_devices
DO $$ BEGIN
  ASSERT (SELECT relrowsecurity FROM pg_class
    WHERE oid = 'platform.sc_devices'::regclass
  ), 'sc_devices must have RLS enabled';
END $$;

-- 11. RLS enabled on sc_security_history
DO $$ BEGIN
  ASSERT (SELECT relrowsecurity FROM pg_class
    WHERE oid = 'platform.sc_security_history'::regclass
  ), 'sc_security_history must have RLS enabled';
END $$;

-- 12. 14 security.* event types registered
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM platform.event_types
    WHERE type LIKE 'security.%') >= 14,
    'At least 14 security.* event types must be registered';
END $$;

-- 13. Preference definitions for security center
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM public.preference_definitions
    WHERE key LIKE 'security_%') >= 7,
    'At least 7 security_* preference definitions must exist';
END $$;

-- 14. Index on sc_security_history(occurred_at) exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE schemaname = 'platform'
      AND tablename = 'sc_security_history'
      AND indexname = 'idx_sc_history_occurred'
  )), 'idx_sc_history_occurred index must exist';
END $$;
