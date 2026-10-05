-- =============================================================================
-- Platform S4.1 — CA Firm Console
-- Client management, assignments, reusable approvals, staff/custom roles,
-- tax categories, deadlines, and private-vault boundaries.
-- =============================================================================

-- ─── Tables ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.ca_clients (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id),
  name          text NOT NULL,
  status        text NOT NULL DEFAULT 'onboarding'
                CHECK (status IN ('active','onboarding','suspended','offboarded','archived')),
  tax_categories text[] NOT NULL DEFAULT '{}',
  assigned_staff_id uuid,
  vault_boundary text NOT NULL DEFAULT 'client_private'
                CHECK (vault_boundary IN ('client_private','firm_shared','staff_workspace')),
  onboarded_at  timestamptz,
  next_deadline date,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.ca_staff (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id),
  user_id       uuid NOT NULL,
  role          text NOT NULL DEFAULT 'associate'
                CHECK (role IN ('partner','manager','senior_associate','associate','intern','admin')),
  display_name  text NOT NULL,
  active        boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.ca_assignments (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id),
  client_id     uuid NOT NULL REFERENCES platform.ca_clients(id),
  staff_id      uuid NOT NULL REFERENCES platform.ca_staff(id),
  tax_category  text NOT NULL
                CHECK (tax_category IN ('itr_individual','itr_business','gst_monthly','gst_quarterly','gst_annual','tds_quarterly','tds_annual','audit_statutory','audit_tax','roc_compliance','advisory','other')),
  status        text NOT NULL DEFAULT 'draft'
                CHECK (status IN ('draft','assigned','in_progress','review','completed','cancelled')),
  priority      text NOT NULL DEFAULT 'normal'
                CHECK (priority IN ('low','normal','high','urgent')),
  title         text NOT NULL,
  due_date      date NOT NULL,
  completed_at  timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.ca_deadlines (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id),
  tax_category  text NOT NULL
                CHECK (tax_category IN ('itr_individual','itr_business','gst_monthly','gst_quarterly','gst_annual','tds_quarterly','tds_annual','audit_statutory','audit_tax','roc_compliance','advisory','other')),
  title         text NOT NULL,
  due_date      date NOT NULL,
  status        text NOT NULL DEFAULT 'upcoming'
                CHECK (status IN ('upcoming','due_soon','overdue','completed','extended','not_applicable')),
  client_ids    uuid[] NOT NULL DEFAULT '{}',
  assignment_ids uuid[] NOT NULL DEFAULT '{}',
  statutory     boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.ca_approval_templates (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id),
  type            text NOT NULL
                  CHECK (type IN ('document_share','filing_submission','fee_adjustment','client_onboarding','data_export','deadline_extension')),
  name            text NOT NULL,
  required_role   text NOT NULL DEFAULT 'partner'
                  CHECK (required_role IN ('partner','manager','senior_associate','associate','intern','admin')),
  auto_expire_days int NOT NULL DEFAULT 7,
  reusable        boolean NOT NULL DEFAULT true,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.ca_approval_usages (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id     uuid NOT NULL REFERENCES platform.ca_approval_templates(id),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id),
  used_by         uuid NOT NULL,
  client_id       uuid REFERENCES platform.ca_clients(id),
  approved_at     timestamptz NOT NULL DEFAULT now(),
  expires_at      timestamptz
);

CREATE TABLE IF NOT EXISTS platform.ca_vault_boundaries (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id       uuid NOT NULL REFERENCES platform.ca_clients(id),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id),
  boundary_type   text NOT NULL DEFAULT 'client_private'
                  CHECK (boundary_type IN ('client_private','firm_shared','staff_workspace')),
  can_access_staff_ids uuid[] NOT NULL DEFAULT '{}',
  encryption_key_fingerprint text NOT NULL DEFAULT '',
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE(client_id)
);

-- ─── Indexes ─────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_ca_clients_workspace ON platform.ca_clients(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ca_clients_status ON platform.ca_clients(status);
CREATE INDEX IF NOT EXISTS idx_ca_staff_workspace ON platform.ca_staff(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ca_assignments_client ON platform.ca_assignments(client_id);
CREATE INDEX IF NOT EXISTS idx_ca_assignments_staff ON platform.ca_assignments(staff_id);
CREATE INDEX IF NOT EXISTS idx_ca_assignments_status ON platform.ca_assignments(status);
CREATE INDEX IF NOT EXISTS idx_ca_deadlines_workspace ON platform.ca_deadlines(workspace_id);
CREATE INDEX IF NOT EXISTS idx_ca_deadlines_due ON platform.ca_deadlines(due_date);

-- ─── Preference keys ─────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('ca_console_default_view', 'Default CA console landing view', 'text', '"assignments"', 'advanced'),
  ('ca_console_deadline_warning_days', 'Days before deadline to show warning', 'number', '7', 'notification'),
  ('ca_console_auto_assign', 'Auto-assign new clients to staff', 'boolean', 'false', 'advanced'),
  ('ca_console_vault_strict_mode', 'Enforce strict vault boundaries', 'boolean', 'true', 'privacy')
ON CONFLICT (key) DO NOTHING;

-- ─── Event types ─────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description)
VALUES
  ('ca.client_onboarded', 1, 'domain', 'A client was onboarded to the CA firm'),
  ('ca.client_offboarded', 1, 'domain', 'A client was offboarded from the CA firm'),
  ('ca.client_suspended', 1, 'audit', 'A client account was suspended'),
  ('ca.staff_assigned', 1, 'domain', 'Staff was assigned to a client'),
  ('ca.assignment_created', 1, 'domain', 'A work assignment was created'),
  ('ca.assignment_completed', 1, 'domain', 'A work assignment was completed'),
  ('ca.assignment_cancelled', 1, 'domain', 'A work assignment was cancelled'),
  ('ca.deadline_created', 1, 'domain', 'A compliance deadline was created'),
  ('ca.deadline_overdue', 1, 'audit', 'A compliance deadline became overdue'),
  ('ca.approval_template_created', 1, 'domain', 'A reusable approval template was created'),
  ('ca.approval_used', 1, 'domain', 'An approval template was used'),
  ('ca.vault_boundary_set', 1, 'audit', 'A private vault boundary was configured'),
  ('ca.vault_access_granted', 1, 'audit', 'Vault access was granted to staff'),
  ('ca.vault_access_revoked', 1, 'audit', 'Vault access was revoked from staff')
ON CONFLICT (type) DO NOTHING;

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE platform.ca_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.ca_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.ca_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.ca_deadlines ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.ca_approval_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.ca_approval_usages ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.ca_vault_boundaries ENABLE ROW LEVEL SECURITY;

CREATE POLICY ca_clients_workspace ON platform.ca_clients
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY ca_staff_workspace ON platform.ca_staff
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY ca_assignments_workspace ON platform.ca_assignments
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY ca_deadlines_workspace ON platform.ca_deadlines
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY ca_approval_templates_workspace ON platform.ca_approval_templates
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY ca_approval_usages_workspace ON platform.ca_approval_usages
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY ca_vault_boundaries_workspace ON platform.ca_vault_boundaries
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
