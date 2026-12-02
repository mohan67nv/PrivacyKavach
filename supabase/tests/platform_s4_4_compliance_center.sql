-- =============================================================================
-- Platform S4.4 — Compliance Center · SQL acceptance tests
-- =============================================================================

-- 1. grievances table
DO $$ BEGIN
  ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='grievances')), 'grievances table must exist';
END $$;

-- 2. breach_assessments table
DO $$ BEGIN
  ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='breach_assessments')), 'breach_assessments table must exist';
END $$;

-- 3. ropa_entries table
DO $$ BEGIN
  ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='ropa_entries')), 'ropa_entries table must exist';
END $$;

-- 4. policy_documents table
DO $$ BEGIN
  ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='policy_documents')), 'policy_documents table must exist';
END $$;

-- 5. consent_templates table
DO $$ BEGIN
  ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='consent_templates')), 'consent_templates table must exist';
END $$;

-- 6. statutory_timers table
DO $$ BEGIN
  ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema='platform' AND table_name='statutory_timers')), 'statutory_timers table must exist';
END $$;

-- 7. grievance status CHECK
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema='platform' AND ccu.table_name='grievances' AND ccu.column_name='status'
  )), 'grievances.status CHECK';
END $$;

-- 8. breach severity CHECK
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema='platform' AND ccu.table_name='breach_assessments' AND ccu.column_name='severity'
  )), 'breach_assessments.severity CHECK';
END $$;

-- 9. consent channel CHECK
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema='platform' AND ccu.table_name='consent_templates' AND ccu.column_name='channel'
  )), 'consent_templates.channel CHECK';
END $$;

-- 10. statutory timer type CHECK
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema='platform' AND ccu.table_name='statutory_timers' AND ccu.column_name='timer_type'
  )), 'statutory_timers.timer_type CHECK';
END $$;

-- 11. All 6 tables RLS enabled
DO $$ BEGIN
  ASSERT (
    (SELECT count(*) FROM pg_tables
     WHERE schemaname='platform'
       AND tablename IN ('grievances','breach_assessments','ropa_entries','policy_documents','consent_templates','statutory_timers')
       AND rowsecurity = true) = 6
  ), 'All 6 compliance tables must have RLS enabled';
END $$;

-- 12. Compliance preferences (4 keys)
DO $$ BEGIN
  ASSERT (
    (SELECT count(*) FROM public.preference_definitions WHERE key LIKE 'compliance_%') >= 4
  ), 'Must have >= 4 compliance preference keys';
END $$;

-- 13. Compliance events (16)
DO $$ BEGIN
  ASSERT (
    (SELECT count(*) FROM platform.event_types WHERE type LIKE 'compliance.%') >= 16
  ), 'Must have >= 16 compliance.* event types';
END $$;

-- 14. Event lockstep (315 + 16 = 331)
DO $$ BEGIN
  ASSERT (
    (SELECT count(*) FROM platform.event_types) >= 331
  ), 'Must have >= 331 total event types';
END $$;
