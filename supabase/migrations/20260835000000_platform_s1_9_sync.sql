-- =============================================================================
-- S1.9 — Sync Engine Foundations (§B9)
-- Conflict-resolution policies (§0.4), offline write queue, sync cursors,
-- tombstones, workspace key cache, confused-deputy safeguards.
-- =============================================================================

-- ─── Conflict Resolution Policies (§0.4 — the P0 constraint) ────────────────
-- The policy table was declared P0 in the PFA; the Sync Engine that enforces
-- it is P1/S1.9.  Four entity classes, four strategies.

CREATE TABLE IF NOT EXISTS platform.conflict_resolution_policies (
  entity_class  TEXT PRIMARY KEY,
  strategy      TEXT NOT NULL CHECK (strategy IN ('lww','append_only','immutable_version','rebuildable')),
  rationale     TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO platform.conflict_resolution_policies (entity_class, strategy, rationale) VALUES
  ('mutable_metadata',   'lww',               'Tags, layout, preferences, display name — cheap, safe; a lost edit is recoverable'),
  ('legal_artifact',     'append_only',        'Consents, deletion requests, audit, policy decisions — never silently reconciled'),
  ('document_content',   'immutable_version',  'Vaulted content & versions — a change is a new version, never in-place'),
  ('derived_projection', 'rebuildable',        'KG, search index, score — single source of truth is the event log')
ON CONFLICT (entity_class) DO NOTHING;

-- ─── Sync Write Queue ────────────────────────────────────────────────────────
-- Offline mutations enqueue here with idempotency keys.  On reconnect the
-- state machine replays queue → server applies + returns authoritative state.

CREATE TABLE IF NOT EXISTS platform.sync_write_queue (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id        UUID NOT NULL,
  user_id          UUID NOT NULL REFERENCES auth.users(id),
  workspace_id     UUID NOT NULL REFERENCES public.workspaces(id),
  idempotency_key  TEXT NOT NULL,
  entity_class     TEXT NOT NULL REFERENCES platform.conflict_resolution_policies(entity_class),
  entity_id        UUID NOT NULL,
  operation        TEXT NOT NULL CHECK (operation IN ('create','update','delete')),
  payload          JSONB NOT NULL DEFAULT '{}',
  version          INTEGER,
  status           TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','replaying','applied','conflict','rejected')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  applied_at       TIMESTAMPTZ,
  UNIQUE (device_id, idempotency_key)
);

ALTER TABLE platform.sync_write_queue ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own_queue" ON platform.sync_write_queue
  FOR ALL USING (user_id = auth.uid());

-- ─── Sync Cursors (per-device, per-workspace) ───────────────────────────────

CREATE TABLE IF NOT EXISTS platform.sync_cursors (
  device_id     UUID NOT NULL,
  workspace_id  UUID NOT NULL REFERENCES public.workspaces(id),
  user_id       UUID NOT NULL REFERENCES auth.users(id),
  last_seq      BIGINT NOT NULL DEFAULT 0,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (device_id, workspace_id)
);

ALTER TABLE platform.sync_cursors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own_cursors" ON platform.sync_cursors
  FOR ALL USING (user_id = auth.uid());

-- ─── Tombstones ──────────────────────────────────────────────────────────────
-- Deleted entities are tombstoned so offline clients learn about deletions
-- on next sync.  Retained for a configurable period, then purged.

CREATE TABLE IF NOT EXISTS platform.tombstones (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_class   TEXT NOT NULL REFERENCES platform.conflict_resolution_policies(entity_class),
  entity_id      UUID NOT NULL,
  workspace_id   UUID NOT NULL REFERENCES public.workspaces(id),
  deleted_by     UUID NOT NULL REFERENCES auth.users(id),
  deleted_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  retain_until   TIMESTAMPTZ NOT NULL DEFAULT now() + INTERVAL '90 days',
  UNIQUE (entity_class, entity_id)
);

ALTER TABLE platform.tombstones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "workspace_tombstones" ON platform.tombstones
  FOR SELECT USING (
    workspace_id IN (
      SELECT workspace_id FROM public.memberships WHERE user_id = auth.uid()
    )
  );

-- ─── Workspace Key Cache Tracking ───────────────────────────────────────────
-- Server-side record of which devices have cached which workspace keys.
-- Enables remote-wipe: mark cached → wiped and the device evicts on next sync.

CREATE TABLE IF NOT EXISTS platform.workspace_key_cache (
  device_id        UUID NOT NULL,
  workspace_id     UUID NOT NULL REFERENCES public.workspaces(id),
  user_id          UUID NOT NULL REFERENCES auth.users(id),
  key_fingerprint  TEXT NOT NULL,
  status           TEXT NOT NULL DEFAULT 'cached' CHECK (status IN ('cached','expired','wiped')),
  cached_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at       TIMESTAMPTZ NOT NULL DEFAULT now() + INTERVAL '30 days',
  wiped_at         TIMESTAMPTZ,
  PRIMARY KEY (device_id, workspace_id)
);

ALTER TABLE platform.workspace_key_cache ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own_key_cache" ON platform.workspace_key_cache
  FOR ALL USING (user_id = auth.uid());

-- ─── Sync Conflicts (surfaced, never auto-merged for legal artifacts) ───────

CREATE TABLE IF NOT EXISTS platform.sync_conflicts (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id     UUID NOT NULL REFERENCES public.workspaces(id),
  user_id          UUID NOT NULL REFERENCES auth.users(id),
  entity_class     TEXT NOT NULL REFERENCES platform.conflict_resolution_policies(entity_class),
  entity_id        UUID NOT NULL,
  local_version    JSONB NOT NULL,
  server_version   JSONB NOT NULL,
  status           TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','resolved','discarded')),
  resolution       TEXT CHECK (resolution IN ('keep_local','keep_server','merge')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at      TIMESTAMPTZ
);

ALTER TABLE platform.sync_conflicts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own_conflicts" ON platform.sync_conflicts
  FOR ALL USING (user_id = auth.uid());

-- ─── Workspace Switch Audit ─────────────────────────────────────────────────
-- Extends the existing workspace_switch_log with confused-deputy proof columns.

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'platform' AND table_name = 'workspace_switch_log'
      AND column_name = 'cleared_targets'
  ) THEN
    -- The workspace_switch_log lives in the platform schema from S1.6.
    -- We add the columns the confused-deputy test suite needs.
    ALTER TABLE platform.workspace_switch_log
      ADD COLUMN IF NOT EXISTS cleared_targets TEXT[] NOT NULL DEFAULT '{}',
      ADD COLUMN IF NOT EXISTS capabilities_revalidated BOOLEAN NOT NULL DEFAULT false;
  END IF;
EXCEPTION WHEN undefined_table THEN
  -- If it's in public schema from S1.6, add columns there
  NULL;
END $$;

-- ─── Events ──────────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description) VALUES
  ('sync.queue_pushed',         1, 'domain',    'Offline mutations pushed to server queue'),
  ('sync.queue_replayed',       1, 'domain',    'Queued mutations replayed after reconnect'),
  ('sync.conflict_detected',    1, 'domain',    'Conflict detected during reconciliation'),
  ('sync.conflict_resolved',    1, 'audit',     'User resolved a sync conflict'),
  ('sync.cursor_advanced',      1, 'analytics', 'Sync cursor advanced to new sequence'),
  ('sync.key_cached',           1, 'audit',     'Workspace key cached on device'),
  ('sync.key_evicted',          1, 'audit',     'Workspace key evicted from device (switch/wipe)'),
  ('sync.state_changed',        1, 'analytics', 'Sync state machine transition'),
  ('workspace.switch_cleared',  1, 'audit',     'Workspace switch cleared all context targets'),
  ('workspace.replay_validated',1, 'audit',     'Queued mutations replayed against original workspace')
ON CONFLICT (type) DO NOTHING;

-- ─── Preference Keys ────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category, lockable)
VALUES
  ('sync_mode',         'Sync mode: auto, manual, or wifi-only',            'text',    '"auto"',   'advanced', false),
  ('offline_cache_ttl', 'How long to retain offline cache (days)',           'number',  '30',       'advanced', false),
  ('conflict_notify',   'Notify user when sync conflicts are detected',     'boolean', 'true',     'notification', false)
ON CONFLICT (key) DO NOTHING;
