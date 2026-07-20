-- =============================================================================
-- Platform S5.2 — Connected Systems Management
--
-- Google Drive READY, Gmail BETA, OneDrive/Dropbox/SharePoint/Outlook PREVIEW;
-- management page with permissions, credentials, vendor/DPA/residency,
-- processing activities/data flows, health, sync history, recovery.
-- =============================================================================

-- ─── Tables ──────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.connector_configs (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  provider      text NOT NULL CHECK (provider IN ('google_drive','gmail','onedrive','dropbox','sharepoint','outlook')),
  maturity      text NOT NULL CHECK (maturity IN ('ready','beta','preview','early_access')),
  status        text NOT NULL DEFAULT 'disconnected' CHECK (status IN ('connected','disconnected','error','syncing','paused','removing')),
  credential_type text NOT NULL CHECK (credential_type IN ('oauth2','api_key','service_account')),
  sync_frequency text NOT NULL DEFAULT 'daily' CHECK (sync_frequency IN ('realtime','hourly','daily','weekly','manual')),
  residency_region text NOT NULL DEFAULT 'india' CHECK (residency_region IN ('india','eu','us','ap_southeast','global')),
  connected_at  timestamptz NOT NULL DEFAULT now(),
  last_sync_at  timestamptz,
  error_count   int NOT NULL DEFAULT 0,
  metadata      jsonb NOT NULL DEFAULT '{}',
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.sync_history (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connector_id  uuid NOT NULL REFERENCES platform.connector_configs(id) ON DELETE CASCADE,
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  started_at    timestamptz NOT NULL DEFAULT now(),
  completed_at  timestamptz,
  items_synced  int NOT NULL DEFAULT 0,
  errors_count  int NOT NULL DEFAULT 0,
  status        text NOT NULL DEFAULT 'success' CHECK (status IN ('success','failed','partial','cancelled')),
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.connector_health (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connector_id    uuid NOT NULL REFERENCES platform.connector_configs(id) ON DELETE CASCADE,
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  status          text NOT NULL DEFAULT 'unknown' CHECK (status IN ('healthy','degraded','unhealthy','unknown')),
  last_checked_at timestamptz NOT NULL DEFAULT now(),
  uptime_percent  numeric(5,2) NOT NULL DEFAULT 0,
  response_time_ms int NOT NULL DEFAULT 0,
  consecutive_failures int NOT NULL DEFAULT 0,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.data_flows (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connector_id  uuid NOT NULL REFERENCES platform.connector_configs(id) ON DELETE CASCADE,
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  direction     text NOT NULL CHECK (direction IN ('inbound','outbound','bidirectional')),
  purpose       text NOT NULL CHECK (purpose IN ('compliance','backup','analysis','sharing','archival')),
  data_categories jsonb NOT NULL DEFAULT '[]',
  volume_per_day int NOT NULL DEFAULT 0,
  enabled       boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.vendor_registry (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider      text NOT NULL UNIQUE CHECK (provider IN ('google_drive','gmail','onedrive','dropbox','sharepoint','outlook')),
  vendor_name   text NOT NULL,
  dpa_url       text,
  privacy_policy_url text NOT NULL,
  residency_regions jsonb NOT NULL DEFAULT '[]',
  certifications jsonb NOT NULL DEFAULT '[]',
  has_data_processing_agreement boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.processing_activities (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  connector_id  uuid NOT NULL REFERENCES platform.connector_configs(id) ON DELETE CASCADE,
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  purpose       text NOT NULL CHECK (purpose IN ('compliance','backup','analysis','sharing','archival')),
  legal_basis   text NOT NULL,
  data_categories jsonb NOT NULL DEFAULT '[]',
  retention_days int NOT NULL DEFAULT 365,
  cross_border  boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- ─── RLS ─────────────────────────────────────────────────────────────────────

ALTER TABLE platform.connector_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.sync_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.connector_health ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.data_flows ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.vendor_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.processing_activities ENABLE ROW LEVEL SECURITY;

-- ─── Preferences ─────────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('connected_systems_default_frequency', 'Default sync frequency for new connectors', 'text', 'daily', 'advanced'),
  ('connected_systems_auto_reconnect', 'Automatically attempt reconnection on credential expiry', 'boolean', 'true', 'advanced'),
  ('connected_systems_max_errors_before_pause', 'Max consecutive errors before auto-pausing a connector', 'number', '5', 'advanced'),
  ('connected_systems_labs_preview_enabled', 'Enable preview-maturity connectors in Labs', 'boolean', 'false', 'advanced')
ON CONFLICT (key) DO NOTHING;

-- ─── Events ──────────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description) VALUES
  ('connector.connected', 1, 'domain', 'A connector was connected to a provider'),
  ('connector.disconnected', 1, 'domain', 'A connector was disconnected from a provider'),
  ('connector.sync_started', 1, 'domain', 'A connector sync was started'),
  ('connector.sync_completed', 1, 'domain', 'A connector sync completed successfully'),
  ('connector.sync_failed', 1, 'domain', 'A connector sync failed'),
  ('connector.health_degraded', 1, 'domain', 'Connector health degraded'),
  ('connector.health_restored', 1, 'domain', 'Connector health was restored'),
  ('connector.credential_expired', 1, 'audit', 'Connector credentials expired'),
  ('connector.credential_refreshed', 1, 'audit', 'Connector credentials were refreshed'),
  ('connector.recovery_initiated', 1, 'audit', 'A connector recovery was initiated'),
  ('connector.recovery_completed', 1, 'audit', 'A connector recovery was completed'),
  ('connector.paused', 1, 'domain', 'A connector was paused'),
  ('connector.resumed', 1, 'domain', 'A connector was resumed'),
  ('connector.removed', 1, 'audit', 'A connector was removed')
ON CONFLICT (type) DO NOTHING;

-- ─── Seed vendor registry ────────────────────────────────────────────────────

INSERT INTO platform.vendor_registry (provider, vendor_name, dpa_url, privacy_policy_url, residency_regions, certifications, has_data_processing_agreement)
VALUES
  ('google_drive', 'Google LLC', 'https://workspace.google.com/terms/dpa_terms.html', 'https://policies.google.com/privacy', '["us","eu","india","global"]', '["SOC2","ISO27001","GDPR"]', true),
  ('gmail', 'Google LLC', 'https://workspace.google.com/terms/dpa_terms.html', 'https://policies.google.com/privacy', '["us","eu","india","global"]', '["SOC2","ISO27001","GDPR"]', true),
  ('onedrive', 'Microsoft Corporation', 'https://www.microsoft.com/licensing/docs/view/Microsoft-Products-and-Services-Data-Protection-Addendum-DPA', 'https://privacy.microsoft.com/privacystatement', '["us","eu","india","global"]', '["SOC2","ISO27001","GDPR"]', true),
  ('dropbox', 'Dropbox Inc.', 'https://www.dropbox.com/privacy/data-processing-agreement', 'https://www.dropbox.com/privacy', '["us","eu","global"]', '["SOC2","ISO27001"]', true),
  ('sharepoint', 'Microsoft Corporation', 'https://www.microsoft.com/licensing/docs/view/Microsoft-Products-and-Services-Data-Protection-Addendum-DPA', 'https://privacy.microsoft.com/privacystatement', '["us","eu","india","global"]', '["SOC2","ISO27001","GDPR"]', true),
  ('outlook', 'Microsoft Corporation', 'https://www.microsoft.com/licensing/docs/view/Microsoft-Products-and-Services-Data-Protection-Addendum-DPA', 'https://privacy.microsoft.com/privacystatement', '["us","eu","india","global"]', '["SOC2","ISO27001","GDPR"]', true)
ON CONFLICT (provider) DO NOTHING;
