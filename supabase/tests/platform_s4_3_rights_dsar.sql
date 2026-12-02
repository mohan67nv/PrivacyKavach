-- =============================================================================
-- Platform S4.3 — Rights + Complete DSAR · SQL acceptance tests
-- =============================================================================

-- 1. dsar_requests table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'dsar_requests'
  )), 'dsar_requests table must exist';
END $$;

-- 2. erasure_propagations table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'erasure_propagations'
  )), 'erasure_propagations table must exist';
END $$;

-- 3. dsar_certificates table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'dsar_certificates'
  )), 'dsar_certificates table must exist';
END $$;

-- 4. legal_holds table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'legal_holds'
  )), 'legal_holds table must exist';
END $$;

-- 5. request_type CHECK constraint
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'dsar_requests'
      AND ccu.column_name = 'request_type'
  )), 'dsar_requests.request_type must have CHECK constraint';
END $$;

-- 6. stage CHECK constraint
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'dsar_requests'
      AND ccu.column_name = 'stage'
  )), 'dsar_requests.stage must have CHECK constraint';
END $$;

-- 7. erasure target CHECK constraint
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'erasure_propagations'
      AND ccu.column_name = 'target'
  )), 'erasure_propagations.target must have CHECK constraint';
END $$;

-- 8. legal_hold reason CHECK constraint
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'legal_holds'
      AND ccu.column_name = 'reason'
  )), 'legal_holds.reason must have CHECK constraint';
END $$;

-- 9. All 4 tables RLS enabled
DO $$ BEGIN
  ASSERT (
    (SELECT count(*) FROM pg_tables
     WHERE schemaname = 'platform'
       AND tablename IN ('dsar_requests','erasure_propagations','dsar_certificates','legal_holds')
       AND rowsecurity = true) = 4
  ), 'All 4 rights tables must have RLS enabled';
END $$;

-- 10. Rights preferences registered (4 keys)
DO $$ BEGIN
  ASSERT (
    (SELECT count(*) FROM public.preference_definitions
     WHERE key LIKE 'rights_%') >= 4
  ), 'Must have >= 4 rights preference keys';
END $$;

-- 11. Rights event types registered (16 events)
DO $$ BEGIN
  ASSERT (
    (SELECT count(*) FROM platform.event_types
     WHERE type LIKE 'rights.%') >= 16
  ), 'Must have >= 16 rights.* event types';
END $$;

-- 12. Event lockstep (299 + 16 = 315)
DO $$ BEGIN
  ASSERT (
    (SELECT count(*) FROM platform.event_types) >= 315
  ), 'Must have >= 315 total event types';
END $$;

-- 13. Exemption CHECK constraint on dsar_requests
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'dsar_requests'
      AND ccu.column_name = 'exemption'
  )), 'dsar_requests.exemption must have CHECK constraint';
END $$;

-- 14. Verification method CHECK constraint
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'dsar_requests'
      AND ccu.column_name = 'verification_method'
  )), 'dsar_requests.verification_method must have CHECK constraint';
END $$;
