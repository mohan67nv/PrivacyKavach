-- =============================================================================
-- Platform S4.2 — Sharing + E2EE Lifecycle
-- Incoming/outgoing/requested views; purpose/expiry/access audit/revoke;
-- cross-workspace re-encryption grants; rotation, recovery, escrow,
-- member removal and cached-download limitations.
-- =============================================================================

-- ─── Tables ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.share_records (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id          uuid NOT NULL REFERENCES public.workspaces(id),
  document_id           uuid NOT NULL,
  direction             text NOT NULL CHECK (direction IN ('incoming','outgoing','requested')),
  status                text NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending','active','expired','revoked','rejected')),
  purpose               text NOT NULL CHECK (purpose IN ('compliance','collaboration','audit','legal_request','export','advisory')),
  recipient_workspace_id uuid,
  recipient_user_id     uuid,
  expires_at            timestamptz,
  download_limitation   text NOT NULL DEFAULT 'none'
                        CHECK (download_limitation IN ('none','view_only','watermarked','time_limited','device_locked')),
  access_count          int NOT NULL DEFAULT 0,
  last_accessed_at      timestamptz,
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.reencryption_grants (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_workspace_id   uuid NOT NULL REFERENCES public.workspaces(id),
  target_workspace_id   uuid NOT NULL REFERENCES public.workspaces(id),
  document_id           uuid NOT NULL,
  status                text NOT NULL DEFAULT 'pending_approval'
                        CHECK (status IN ('pending_approval','approved','active','expired','revoked')),
  granted_by            uuid NOT NULL,
  approved_by           uuid,
  expires_at            timestamptz,
  source_key_fingerprint text NOT NULL,
  target_key_fingerprint text NOT NULL DEFAULT '',
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.key_lifecycle_events (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id          uuid NOT NULL REFERENCES public.workspaces(id),
  action                text NOT NULL
                        CHECK (action IN ('rotation','recovery','escrow_deposit','escrow_release','member_removal','grant_cross_workspace','revoke_cross_workspace')),
  key_fingerprint       text NOT NULL,
  actor_id              uuid NOT NULL,
  affected_members      uuid[] NOT NULL DEFAULT '{}',
  reason                text NOT NULL DEFAULT '',
  performed_at          timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.access_audit_entries (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  share_id              uuid NOT NULL REFERENCES platform.share_records(id),
  user_id               uuid NOT NULL,
  verdict               text NOT NULL CHECK (verdict IN ('permitted','denied','expired','revoked_after_access')),
  accessed_at           timestamptz NOT NULL DEFAULT now(),
  ip_hash               text,
  device_fingerprint    text
);

-- ─── Indexes ─────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_share_records_workspace ON platform.share_records(workspace_id);
CREATE INDEX IF NOT EXISTS idx_share_records_direction ON platform.share_records(direction);
CREATE INDEX IF NOT EXISTS idx_share_records_status ON platform.share_records(status);
CREATE INDEX IF NOT EXISTS idx_share_records_document ON platform.share_records(document_id);
CREATE INDEX IF NOT EXISTS idx_reencryption_grants_source ON platform.reencryption_grants(source_workspace_id);
CREATE INDEX IF NOT EXISTS idx_reencryption_grants_target ON platform.reencryption_grants(target_workspace_id);
CREATE INDEX IF NOT EXISTS idx_key_lifecycle_workspace ON platform.key_lifecycle_events(workspace_id);
CREATE INDEX IF NOT EXISTS idx_access_audit_share ON platform.access_audit_entries(share_id);

-- ─── Preference keys ─────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('sharing_default_expiry_days', 'Default share expiry in days', 'number', '30', 'privacy'),
  ('sharing_require_purpose', 'Require purpose for every share', 'boolean', 'true', 'privacy'),
  ('sharing_download_default', 'Default download limitation', 'text', '"view_only"', 'privacy'),
  ('sharing_escrow_enabled', 'Enable key escrow for recovery', 'boolean', 'false', 'advanced')
ON CONFLICT (key) DO NOTHING;

-- ─── Event types ─────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description)
VALUES
  ('sharing.created', 1, 'domain', 'A document share was created'),
  ('sharing.revoked', 1, 'audit', 'A document share was revoked'),
  ('sharing.expired', 1, 'domain', 'A document share expired'),
  ('sharing.accessed', 1, 'audit', 'A shared document was accessed'),
  ('sharing.access_denied', 1, 'audit', 'Access to shared document was denied'),
  ('sharing.request_created', 1, 'domain', 'An access request was created'),
  ('sharing.request_approved', 1, 'domain', 'An access request was approved'),
  ('sharing.request_rejected', 1, 'domain', 'An access request was rejected'),
  ('sharing.reencrypt_granted', 1, 'audit', 'A cross-workspace re-encryption grant was created'),
  ('sharing.reencrypt_approved', 1, 'audit', 'A re-encryption grant was approved'),
  ('sharing.reencrypt_revoked', 1, 'audit', 'A re-encryption grant was revoked'),
  ('sharing.key_rotated', 1, 'audit', 'An encryption key was rotated'),
  ('sharing.key_recovered', 1, 'audit', 'An encryption key was recovered'),
  ('sharing.escrow_deposited', 1, 'audit', 'A key was deposited in escrow'),
  ('sharing.escrow_released', 1, 'audit', 'A key was released from escrow'),
  ('sharing.member_removed', 1, 'audit', 'A member was removed and keys re-wrapped')
ON CONFLICT (type) DO NOTHING;

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE platform.share_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.reencryption_grants ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.key_lifecycle_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.access_audit_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY share_records_workspace ON platform.share_records
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY reencryption_grants_source ON platform.reencryption_grants
  USING (source_workspace_id = current_setting('app.workspace_id', true)::uuid
      OR target_workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY key_lifecycle_workspace ON platform.key_lifecycle_events
  USING (workspace_id = current_setting('app.workspace_id', true)::uuid);
CREATE POLICY access_audit_share ON platform.access_audit_entries
  USING (share_id IN (
    SELECT id FROM platform.share_records
    WHERE workspace_id = current_setting('app.workspace_id', true)::uuid
  ));
