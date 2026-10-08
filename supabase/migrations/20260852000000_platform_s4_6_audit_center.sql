-- =============================================================================
-- Platform S4.6 — Audit Center
-- Timeline/query/detail/filter/export/replay with tamper detection and
-- role-scoped views.
-- =============================================================================

-- ─── Tables ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.audit_entries (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id),
  actor           text NOT NULL,
  role            text NOT NULL CHECK (role IN ('owner','admin','auditor','member','viewer')),
  device          text NOT NULL DEFAULT '',
  ip              text NOT NULL DEFAULT '',
  time            timestamptz NOT NULL DEFAULT now(),
  action          text NOT NULL CHECK (action IN ('create','read','update','delete','share','export','login','logout','approve','reject','escalate','configure')),
  result          text NOT NULL CHECK (result IN ('success','failure','denied','partial','timeout')),
  reason          text NOT NULL DEFAULT '',
  evidence        text NOT NULL DEFAULT '',
  resource_type   text NOT NULL DEFAULT '',
  resource_id     text NOT NULL DEFAULT '',
  prev_hash       text NOT NULL DEFAULT '',
  entry_hash      text NOT NULL DEFAULT '',
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.audit_exports (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id),
  format          text NOT NULL CHECK (format IN ('csv','json','pdf')),
  query_json      jsonb NOT NULL DEFAULT '{}',
  status          text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','generating','ready','expired','failed')),
  download_url    text,
  requested_at    timestamptz NOT NULL DEFAULT now(),
  completed_at    timestamptz,
  expires_at      timestamptz,
  entry_count     int NOT NULL DEFAULT 0,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.audit_replays (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id),
  status          text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','running','completed','failed','cancelled')),
  from_time       timestamptz NOT NULL,
  to_time         timestamptz NOT NULL,
  entry_count     int NOT NULL DEFAULT 0,
  processed_count int NOT NULL DEFAULT 0,
  started_at      timestamptz,
  completed_at    timestamptz,
  error           text,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.audit_tamper_checks (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id),
  status          text NOT NULL DEFAULT 'unverified' CHECK (status IN ('intact','tampered','unverified','repairing')),
  checked_at      timestamptz NOT NULL DEFAULT now(),
  broken_at       timestamptz,
  broken_entry_id uuid,
  total_checked   int NOT NULL DEFAULT 0,
  total_broken    int NOT NULL DEFAULT 0,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.audit_role_scope_views (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id        uuid NOT NULL REFERENCES public.workspaces(id),
  role_scope          text NOT NULL CHECK (role_scope IN ('owner','admin','auditor','member','viewer')),
  allowed_actions     text[] NOT NULL DEFAULT '{}',
  allowed_fields      text[] NOT NULL DEFAULT '{}',
  max_retention_days  int NOT NULL DEFAULT 365,
  created_at          timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, role_scope)
);

-- ─── Indexes ────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_audit_entries_workspace ON platform.audit_entries(workspace_id);
CREATE INDEX IF NOT EXISTS idx_audit_entries_time ON platform.audit_entries(workspace_id, time DESC);
CREATE INDEX IF NOT EXISTS idx_audit_entries_actor ON platform.audit_entries(workspace_id, actor);
CREATE INDEX IF NOT EXISTS idx_audit_entries_action ON platform.audit_entries(workspace_id, action);
CREATE INDEX IF NOT EXISTS idx_audit_entries_result ON platform.audit_entries(workspace_id, result);
CREATE INDEX IF NOT EXISTS idx_audit_exports_workspace ON platform.audit_exports(workspace_id);
CREATE INDEX IF NOT EXISTS idx_audit_replays_workspace ON platform.audit_replays(workspace_id);
CREATE INDEX IF NOT EXISTS idx_audit_tamper_checks_workspace ON platform.audit_tamper_checks(workspace_id);

-- ─── Preferences ────────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('audit_retention_days', 'Number of days to retain audit entries', 'number', '365', 'privacy'),
  ('audit_tamper_check_interval', 'Hours between automated tamper checks', 'number', '24', 'advanced'),
  ('audit_export_max_entries', 'Maximum entries per export', 'number', '100000', 'advanced'),
  ('audit_hash_algorithm', 'Hash algorithm for tamper detection chain', 'text', '"sha256"', 'advanced')
ON CONFLICT (key) DO NOTHING;

-- ─── Event types ────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description)
VALUES
  ('audit_center.entry_created', 1, 'audit', 'An audit entry was created'),
  ('audit_center.entry_queried', 1, 'analytics', 'Audit entries were queried'),
  ('audit_center.entry_viewed', 1, 'analytics', 'An audit entry detail was viewed'),
  ('audit_center.timeline_viewed', 1, 'analytics', 'Audit timeline was viewed'),
  ('audit_center.filter_applied', 1, 'analytics', 'An audit filter was applied'),
  ('audit_center.export_requested', 1, 'audit', 'An audit export was requested'),
  ('audit_center.export_completed', 1, 'audit', 'An audit export was completed'),
  ('audit_center.export_failed', 1, 'audit', 'An audit export failed'),
  ('audit_center.replay_started', 1, 'audit', 'An audit replay was started'),
  ('audit_center.replay_completed', 1, 'audit', 'An audit replay completed'),
  ('audit_center.replay_cancelled', 1, 'audit', 'An audit replay was cancelled'),
  ('audit_center.tamper_detected', 1, 'audit', 'Tampering was detected in audit hash chain'),
  ('audit_center.tamper_check_passed', 1, 'audit', 'Audit tamper check passed (chain intact)'),
  ('audit_center.role_scope_updated', 1, 'audit', 'An audit role scope view was updated')
ON CONFLICT (type) DO NOTHING;

-- ─── RLS ────────────────────────────────────────────────────────────────────

ALTER TABLE platform.audit_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.audit_exports ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.audit_replays ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.audit_tamper_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.audit_role_scope_views ENABLE ROW LEVEL SECURITY;

CREATE POLICY audit_entries_workspace ON platform.audit_entries
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY audit_exports_workspace ON platform.audit_exports
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY audit_replays_workspace ON platform.audit_replays
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY audit_tamper_checks_workspace ON platform.audit_tamper_checks
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY audit_role_scope_views_workspace ON platform.audit_role_scope_views
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
