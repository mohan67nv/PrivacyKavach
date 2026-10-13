-- =============================================================================
-- Platform S5.2 — Connected Systems · SQL acceptance tests
-- Pattern: DO $$ ... END $$; with ASSERT (not pgTAP)
-- =============================================================================

-- 1. connector_configs table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'connector_configs'
  )), 'connector_configs table must exist';
END $$;

-- 2. sync_history table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'sync_history'
  )), 'sync_history table must exist';
END $$;

-- 3. connector_health table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'connector_health'
  )), 'connector_health table must exist';
END $$;

-- 4. data_flows table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'data_flows'
  )), 'data_flows table must exist';
END $$;

-- 5. vendor_registry table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'vendor_registry'
  )), 'vendor_registry table must exist';
END $$;

-- 6. processing_activities table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'processing_activities'
  )), 'processing_activities table must exist';
END $$;

-- 7. RLS enabled on connector_configs
DO $$ BEGIN
  ASSERT (SELECT rowsecurity FROM pg_tables
    WHERE schemaname = 'platform' AND tablename = 'connector_configs'
  ), 'connector_configs must have RLS enabled';
END $$;

-- 8. RLS enabled on sync_history
DO $$ BEGIN
  ASSERT (SELECT rowsecurity FROM pg_tables
    WHERE schemaname = 'platform' AND tablename = 'sync_history'
  ), 'sync_history must have RLS enabled';
END $$;

-- 9. Preferences exist
DO $$ BEGIN
  ASSERT (SELECT count(*) = 4 FROM public.preference_definitions
    WHERE key IN (
      'connected_systems_default_frequency',
      'connected_systems_auto_reconnect',
      'connected_systems_max_errors_before_pause',
      'connected_systems_labs_preview_enabled'
    )
  ), 'All 4 connected_systems preferences must exist';
END $$;

-- 10. All 14 S5.2 connector events exist
DO $$ BEGIN
  ASSERT (SELECT count(*) >= 14 FROM platform.event_types
    WHERE type IN (
      'connector.connected', 'connector.disconnected',
      'connector.sync_started', 'connector.sync_completed', 'connector.sync_failed',
      'connector.health_degraded', 'connector.health_restored',
      'connector.credential_expired', 'connector.credential_refreshed',
      'connector.recovery_initiated', 'connector.recovery_completed',
      'connector.paused', 'connector.resumed', 'connector.removed'
    )
  ), 'All 14 S5.2 connector events must exist';
END $$;

-- 11. Vendor registry has 6 providers
DO $$ BEGIN
  ASSERT (SELECT count(*) = 6 FROM platform.vendor_registry
  ), 'Vendor registry must have 6 providers';
END $$;

-- 12. connector_configs has CHECK constraint on provider
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'connector_configs'
      AND ccu.column_name = 'provider'
  )), 'connector_configs.provider must have CHECK constraint';
END $$;

-- 13. connector_configs has CHECK constraint on status
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'connector_configs'
      AND ccu.column_name = 'status'
  )), 'connector_configs.status must have CHECK constraint';
END $$;

-- 14. RLS enabled on processing_activities
DO $$ BEGIN
  ASSERT (SELECT rowsecurity FROM pg_tables
    WHERE schemaname = 'platform' AND tablename = 'processing_activities'
  ), 'processing_activities must have RLS enabled';
END $$;
