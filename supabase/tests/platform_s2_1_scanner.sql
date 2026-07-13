-- =============================================================================
-- S2.1 Scanner + On-Device Pipeline — SQL Test Suite
-- =============================================================================
BEGIN;

-- ① 3 device tier budgets seeded
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM platform.device_tier_budgets) = 3,
    'expected 3 device tier budgets';
  RAISE NOTICE 'check 1 passed — 3 device tier budgets';
END $$;

-- ② Tier budgets have decreasing scan times (low > mid > high)
DO $$
DECLARE
  v_low INTEGER;
  v_mid INTEGER;
  v_high INTEGER;
BEGIN
  SELECT max_scan_time_ms INTO v_low FROM platform.device_tier_budgets WHERE tier = 'low';
  SELECT max_scan_time_ms INTO v_mid FROM platform.device_tier_budgets WHERE tier = 'mid';
  SELECT max_scan_time_ms INTO v_high FROM platform.device_tier_budgets WHERE tier = 'high';
  ASSERT v_low > v_mid AND v_mid > v_high,
    'tier budgets should have decreasing scan times';
  RAISE NOTICE 'check 2 passed — tier budgets ordered (low % > mid % > high %)', v_low, v_mid, v_high;
END $$;

-- ③ scanner_sessions table exists with RLS
DO $$
BEGIN
  ASSERT (SELECT relrowsecurity FROM pg_class WHERE relname = 'scanner_sessions'),
    'scanner_sessions RLS not enabled';
  RAISE NOTICE 'check 3 passed — scanner_sessions RLS enabled';
END $$;

-- ④ scanner_items table exists with RLS
DO $$
BEGIN
  ASSERT (SELECT relrowsecurity FROM pg_class WHERE relname = 'scanner_items'),
    'scanner_items RLS not enabled';
  RAISE NOTICE 'check 4 passed — scanner_items RLS enabled';
END $$;

-- ⑤ confidence_calibration table exists with RLS
DO $$
BEGIN
  ASSERT (SELECT relrowsecurity FROM pg_class WHERE relname = 'confidence_calibration'),
    'confidence_calibration RLS not enabled';
  RAISE NOTICE 'check 5 passed — confidence_calibration RLS enabled';
END $$;

-- ⑥ scan_statistics table exists with RLS
DO $$
BEGIN
  ASSERT (SELECT relrowsecurity FROM pg_class WHERE relname = 'scan_statistics'),
    'scan_statistics RLS not enabled';
  RAISE NOTICE 'check 6 passed — scan_statistics RLS enabled';
END $$;

-- ⑦ 8 scanner events registered
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM platform.event_types WHERE type LIKE 'scanner.%') = 8,
    'expected 8 scanner events';
  RAISE NOTICE 'check 7 passed — 8 scanner events registered';
END $$;

-- ⑧ Scanner events on correct lanes
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM platform.event_types
    WHERE type LIKE 'scanner.%' AND lane NOT IN ('domain','audit','analytics')) = 0,
    'scanner events on wrong lanes';
  RAISE NOTICE 'check 8 passed — scanner events on correct lanes';
END $$;

-- ⑨ 3 scanner preference keys
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM public.preference_definitions
    WHERE key IN ('scanner_auto_deskew','scanner_default_source','scanner_batch_mode')) = 3,
    'expected 3 scanner preference keys';
  RAISE NOTICE 'check 9 passed — 3 scanner preference keys';
END $$;

-- ⑩ scanner_items has all required columns
DO $$
BEGIN
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'platform' AND table_name = 'scanner_items'
      AND column_name = 'pii_fields'
  ), 'scanner_items missing pii_fields';
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'platform' AND table_name = 'scanner_items'
      AND column_name = 'confidence_level'
  ), 'scanner_items missing confidence_level';
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'platform' AND table_name = 'scanner_items'
      AND column_name = 'preprocess_ops'
  ), 'scanner_items missing preprocess_ops';
  RAISE NOTICE 'check 10 passed — scanner_items has pii_fields, confidence_level, preprocess_ops';
END $$;

-- ⑪ scanner_sessions references ingestion_sessions
DO $$
BEGIN
  ASSERT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'platform' AND table_name = 'scanner_sessions'
      AND column_name = 'ingestion_session_id'
  ), 'scanner_sessions missing ingestion_session_id FK';
  RAISE NOTICE 'check 11 passed — scanner_sessions references ingestion_sessions';
END $$;

-- ⑫ Event catalog lockstep
DO $$
BEGIN
  ASSERT (SELECT count(*) FROM platform.event_types) >= 156,
    'event catalog lockstep failed (expected >= 156)';
  RAISE NOTICE 'check 12 passed — event catalog lockstep (>= 156)';
END $$;

ROLLBACK;
