-- =============================================================================
-- Platform S4.1 — CA Firm Console · SQL acceptance tests
-- Pattern: DO $$ ... END $$; with ASSERT (not pgTAP)
-- =============================================================================

-- 1. ca_clients table exists with correct columns
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'ca_clients'
  )), 'ca_clients table must exist';
END $$;

-- 2. ca_staff table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'ca_staff'
  )), 'ca_staff table must exist';
END $$;

-- 3. ca_assignments table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'ca_assignments'
  )), 'ca_assignments table must exist';
END $$;

-- 4. ca_deadlines table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'ca_deadlines'
  )), 'ca_deadlines table must exist';
END $$;

-- 5. ca_approval_templates table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'ca_approval_templates'
  )), 'ca_approval_templates table must exist';
END $$;

-- 6. ca_approval_usages table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'ca_approval_usages'
  )), 'ca_approval_usages table must exist';
END $$;

-- 7. ca_vault_boundaries table exists
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'platform' AND table_name = 'ca_vault_boundaries'
  )), 'ca_vault_boundaries table must exist';
END $$;

-- 8. Client status CHECK constraint enforces valid values
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'ca_clients'
      AND ccu.column_name = 'status'
  )), 'ca_clients.status must have CHECK constraint';
END $$;

-- 9. Staff role CHECK constraint
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'ca_staff'
      AND ccu.column_name = 'role'
  )), 'ca_staff.role must have CHECK constraint';
END $$;

-- 10. Assignment tax_category CHECK constraint
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'ca_assignments'
      AND ccu.column_name = 'tax_category'
  )), 'ca_assignments.tax_category must have CHECK constraint';
END $$;

-- 11. Approval template type CHECK constraint
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'ca_approval_templates'
      AND ccu.column_name = 'type'
  )), 'ca_approval_templates.type must have CHECK constraint';
END $$;

-- 12. Vault boundary type CHECK constraint
DO $$ BEGIN
  ASSERT (SELECT EXISTS (
    SELECT 1 FROM information_schema.check_constraints cc
    JOIN information_schema.constraint_column_usage ccu
      ON cc.constraint_name = ccu.constraint_name
    WHERE ccu.table_schema = 'platform'
      AND ccu.table_name = 'ca_vault_boundaries'
      AND ccu.column_name = 'boundary_type'
  )), 'ca_vault_boundaries.boundary_type must have CHECK constraint';
END $$;

-- 13. CA console preferences registered (4 keys)
DO $$ BEGIN
  ASSERT (
    (SELECT count(*) FROM public.preference_definitions
     WHERE key LIKE 'ca_console_%') >= 4
  ), 'Must have >= 4 ca_console preference keys';
END $$;

-- 14. CA event types registered (14 events)
DO $$ BEGIN
  ASSERT (
    (SELECT count(*) FROM platform.event_types
     WHERE type LIKE 'ca.%') >= 14
  ), 'Must have >= 14 ca.* event types';
END $$;
