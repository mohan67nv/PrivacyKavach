-- =============================================================================
-- Platform S4.7 — Security Center
-- Devices/sessions/revoke/remote wipe, key/recovery/class/encryption indicators,
-- who-can-read, security history and recommendations.
-- =============================================================================
BEGIN;

-- ─── Tables ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.sc_devices (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id       uuid NOT NULL,
  name          text NOT NULL,
  trust_level   text NOT NULL DEFAULT 'unverified'
                CHECK (trust_level IN ('trusted','verified','unverified','revoked','wiped')),
  platform      text NOT NULL DEFAULT 'unknown',
  public_key_fingerprint text NOT NULL,
  last_seen_at  timestamptz NOT NULL DEFAULT now(),
  enrolled_at   timestamptz NOT NULL DEFAULT now(),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.sc_sessions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id     uuid NOT NULL REFERENCES platform.sc_devices(id) ON DELETE CASCADE,
  user_id       uuid NOT NULL,
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  status        text NOT NULL DEFAULT 'active'
                CHECK (status IN ('active','idle','expired','revoked')),
  started_at    timestamptz NOT NULL DEFAULT now(),
  last_active_at timestamptz NOT NULL DEFAULT now(),
  ip_address    inet,
  user_agent    text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.sc_encryption_indicators (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id     uuid NOT NULL,
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  encryption_class text NOT NULL DEFAULT 'class_2_e2ee'
                  CHECK (encryption_class IN ('class_1_server','class_2_e2ee','class_3_zero_knowledge','unencrypted')),
  key_version     integer NOT NULL DEFAULT 1,
  recovery_status text NOT NULL DEFAULT 'recoverable'
                  CHECK (recovery_status IN ('recoverable','escrowed','unrecoverable','pending_escrow')),
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (document_id, workspace_id)
);

CREATE TABLE IF NOT EXISTS platform.sc_who_can_read (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id     uuid NOT NULL,
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  principal_id    uuid NOT NULL,
  principal_type  text NOT NULL CHECK (principal_type IN ('user','group','service')),
  granted_at      timestamptz NOT NULL DEFAULT now(),
  expires_at      timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (document_id, workspace_id, principal_id)
);

CREATE TABLE IF NOT EXISTS platform.sc_security_history (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  event_kind    text NOT NULL
                CHECK (event_kind IN ('device_added','device_revoked','device_wiped','session_started','session_revoked','key_rotated','access_granted','access_revoked','recommendation_issued','recommendation_actioned')),
  actor_id      uuid NOT NULL,
  target_id     uuid NOT NULL,
  occurred_at   timestamptz NOT NULL DEFAULT now(),
  metadata      jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.sc_recommendations (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  severity      text NOT NULL DEFAULT 'medium'
                CHECK (severity IN ('critical','high','medium','low','informational')),
  title         text NOT NULL,
  description   text NOT NULL DEFAULT '',
  action_url    text,
  dismissed     boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.sc_remote_wipes (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id       uuid NOT NULL REFERENCES platform.sc_devices(id) ON DELETE CASCADE,
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  ordered_by      uuid NOT NULL,
  status          text NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','acknowledged','completed','failed')),
  ordered_at      timestamptz NOT NULL DEFAULT now(),
  acknowledged_at timestamptz,
  completed_at    timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- ─── Indexes ─────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_sc_devices_workspace ON platform.sc_devices(workspace_id);
CREATE INDEX IF NOT EXISTS idx_sc_devices_user ON platform.sc_devices(user_id);
CREATE INDEX IF NOT EXISTS idx_sc_sessions_workspace ON platform.sc_sessions(workspace_id);
CREATE INDEX IF NOT EXISTS idx_sc_sessions_device ON platform.sc_sessions(device_id);
CREATE INDEX IF NOT EXISTS idx_sc_sessions_user ON platform.sc_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sc_encryption_workspace ON platform.sc_encryption_indicators(workspace_id);
CREATE INDEX IF NOT EXISTS idx_sc_encryption_document ON platform.sc_encryption_indicators(document_id);
CREATE INDEX IF NOT EXISTS idx_sc_who_can_read_workspace ON platform.sc_who_can_read(workspace_id);
CREATE INDEX IF NOT EXISTS idx_sc_who_can_read_document ON platform.sc_who_can_read(document_id);
CREATE INDEX IF NOT EXISTS idx_sc_who_can_read_principal ON platform.sc_who_can_read(principal_id);
CREATE INDEX IF NOT EXISTS idx_sc_history_workspace ON platform.sc_security_history(workspace_id);
CREATE INDEX IF NOT EXISTS idx_sc_history_occurred ON platform.sc_security_history(occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_sc_recommendations_workspace ON platform.sc_recommendations(workspace_id);
CREATE INDEX IF NOT EXISTS idx_sc_remote_wipes_device ON platform.sc_remote_wipes(device_id);

-- ─── RLS Policies ────────────────────────────────────────────────────────────

ALTER TABLE platform.sc_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.sc_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.sc_encryption_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.sc_who_can_read ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.sc_security_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.sc_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.sc_remote_wipes ENABLE ROW LEVEL SECURITY;

CREATE POLICY sc_devices_tenant ON platform.sc_devices
  USING (workspace_id IN (SELECT id FROM public.workspaces));
CREATE POLICY sc_sessions_tenant ON platform.sc_sessions
  USING (workspace_id IN (SELECT id FROM public.workspaces));
CREATE POLICY sc_encryption_tenant ON platform.sc_encryption_indicators
  USING (workspace_id IN (SELECT id FROM public.workspaces));
CREATE POLICY sc_who_can_read_tenant ON platform.sc_who_can_read
  USING (workspace_id IN (SELECT id FROM public.workspaces));
CREATE POLICY sc_history_tenant ON platform.sc_security_history
  USING (workspace_id IN (SELECT id FROM public.workspaces));
CREATE POLICY sc_recommendations_tenant ON platform.sc_recommendations
  USING (workspace_id IN (SELECT id FROM public.workspaces));
CREATE POLICY sc_remote_wipes_tenant ON platform.sc_remote_wipes
  USING (workspace_id IN (SELECT id FROM public.workspaces));

-- ─── Preference Definitions ──────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('security_notify_new_device', 'Notify when a new device is enrolled', 'boolean', 'true', 'privacy'),
  ('security_notify_session_revoked', 'Notify when a session is revoked', 'boolean', 'true', 'privacy'),
  ('security_notify_wipe_ordered', 'Notify when a remote wipe is ordered', 'boolean', 'true', 'privacy'),
  ('security_auto_revoke_idle_days', 'Days of inactivity before auto-revoke session', 'number', '30', 'privacy'),
  ('security_show_who_can_read', 'Show who-can-read indicators on documents', 'boolean', 'true', 'privacy'),
  ('security_show_encryption_class', 'Show encryption class badge on documents', 'boolean', 'true', 'privacy'),
  ('security_recommendations_enabled', 'Enable security recommendations', 'boolean', 'true', 'privacy')
ON CONFLICT (key) DO NOTHING;

-- ─── Event Types ─────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, lane, description)
VALUES
  ('security.device_trusted', 'audit', 'A device was marked as trusted'),
  ('security.device_revoked', 'audit', 'A device was revoked from the security center'),
  ('security.wipe_ordered', 'audit', 'A remote wipe was ordered for a device'),
  ('security.wipe_acknowledged', 'audit', 'A device acknowledged the remote wipe order'),
  ('security.session_revoked', 'audit', 'A session was revoked from security center'),
  ('security.encryption_class_changed', 'audit', 'Document encryption class was changed'),
  ('security.key_rotated', 'audit', 'An encryption key was rotated'),
  ('security.access_granted', 'audit', 'Document access was granted to a principal'),
  ('security.access_revoked', 'audit', 'Document access was revoked from a principal'),
  ('security.recommendation_issued', 'domain', 'A security recommendation was issued'),
  ('security.recommendation_dismissed', 'audit', 'A security recommendation was dismissed'),
  ('security.recommendation_actioned', 'audit', 'A security recommendation was actioned'),
  ('security.history_exported', 'audit', 'Security history was exported'),
  ('security.cross_workspace_synced', 'domain', 'Cross-workspace security state was synced')
ON CONFLICT (type) DO NOTHING;

COMMIT;
