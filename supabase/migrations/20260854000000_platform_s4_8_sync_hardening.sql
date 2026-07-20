-- =============================================================================
-- Platform S4.8 — Sync Hardening + M4
-- Offline×realtime×keys matrix; offboarding eviction; event propagation SLOs.
-- =============================================================================

CREATE TABLE IF NOT EXISTS platform.event_propagations (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id        uuid NOT NULL,
  target          text NOT NULL CHECK (target IN ('vault','score','activity','search','ai','reports','notifications')),
  status          text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_flight','delivered','failed','retrying')),
  attempts        int NOT NULL DEFAULT 0,
  last_attempt_at timestamptz,
  delivered_at    timestamptz,
  slo_ms          int NOT NULL DEFAULT 5000,
  actual_ms       int,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.offboarding_processes (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id        uuid NOT NULL REFERENCES public.workspaces(id),
  user_id             uuid NOT NULL,
  stage               text NOT NULL DEFAULT 'initiated'
                      CHECK (stage IN ('initiated','keys_revoked','sessions_terminated','cache_wiped','access_evicted','completed')),
  keys_revoked        boolean NOT NULL DEFAULT false,
  sessions_terminated boolean NOT NULL DEFAULT false,
  cache_wiped         boolean NOT NULL DEFAULT false,
  access_evicted      boolean NOT NULL DEFAULT false,
  initiated_at        timestamptz NOT NULL DEFAULT now(),
  completed_at        timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.sync_hardening_state (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id         uuid NOT NULL,
  workspace_id      uuid NOT NULL REFERENCES public.workspaces(id),
  connectivity      text NOT NULL DEFAULT 'online'
                    CHECK (connectivity IN ('online','offline','intermittent','airplane_mode')),
  pending_ops_count int NOT NULL DEFAULT 0,
  conflict_count    int NOT NULL DEFAULT 0,
  last_synced_at    timestamptz NOT NULL DEFAULT now(),
  offline_queue_size int NOT NULL DEFAULT 0,
  updated_at        timestamptz NOT NULL DEFAULT now(),
  UNIQUE(device_id, workspace_id)
);

-- ─── Indexes ─────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_event_propagations_status ON platform.event_propagations(status);
CREATE INDEX IF NOT EXISTS idx_event_propagations_target ON platform.event_propagations(target);
CREATE INDEX IF NOT EXISTS idx_offboarding_workspace ON platform.offboarding_processes(workspace_id);
CREATE INDEX IF NOT EXISTS idx_offboarding_stage ON platform.offboarding_processes(stage);
CREATE INDEX IF NOT EXISTS idx_sync_hardening_device ON platform.sync_hardening_state(device_id);

-- ─── Preferences ─────────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('sync_propagation_slo_ms', 'Default propagation SLO in milliseconds', 'number', '5000', 'advanced'),
  ('sync_max_retry_attempts', 'Max propagation retry attempts', 'number', '3', 'advanced'),
  ('sync_offboarding_grace_hours', 'Hours before forced eviction', 'number', '24', 'privacy'),
  ('sync_offline_queue_max', 'Max offline queue size', 'number', '1000', 'advanced')
ON CONFLICT (key) DO NOTHING;

-- ─── Event types ─────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description)
VALUES
  ('sync.propagation_started', 1, 'domain', 'Event propagation started to target'),
  ('sync.propagation_delivered', 1, 'domain', 'Event propagation delivered within SLO'),
  ('sync.propagation_failed', 1, 'domain', 'Event propagation failed after retries'),
  ('sync.propagation_slo_breached', 1, 'audit', 'Propagation exceeded SLO threshold'),
  ('sync.offboarding_initiated', 1, 'audit', 'User offboarding process started'),
  ('sync.keys_revoked', 1, 'audit', 'User keys revoked during offboarding'),
  ('sync.sessions_terminated', 1, 'audit', 'User sessions terminated during offboarding'),
  ('sync.access_evicted', 1, 'audit', 'User access evicted after offboarding'),
  ('sync.offboarding_completed', 1, 'audit', 'User offboarding process completed'),
  ('sync.conflict_detected', 1, 'domain', 'Sync conflict detected between devices'),
  ('sync.conflict_resolved', 1, 'domain', 'Sync conflict was resolved'),
  ('sync.legal_conflict_surfaced', 1, 'audit', 'Legal conflict surfaced requiring user action'),
  ('sync.offline_queue_full', 1, 'domain', 'Offline queue reached capacity'),
  ('sync.connectivity_changed', 1, 'domain', 'Device connectivity state changed')
ON CONFLICT (type) DO NOTHING;

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE platform.event_propagations ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.offboarding_processes ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.sync_hardening_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY event_propagations_all ON platform.event_propagations
  USING (true);
CREATE POLICY offboarding_workspace ON platform.offboarding_processes
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY sync_hardening_workspace ON platform.sync_hardening_state
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
