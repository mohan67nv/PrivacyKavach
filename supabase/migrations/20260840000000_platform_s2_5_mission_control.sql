-- =============================================================================
-- Platform Sprint S2.5 — Mission Control + Activity Center (B3)
--
-- Dashboard assembly, hero/My Day/role widgets, trend drill-down,
-- Activity Center search/filter/export, org status live-update.
--
-- Tables:
--   1. dashboard_configs          — per-user dashboard mode + widget config
--   2. activity_entries           — workspace activity feed
--   3. activity_read_status       — per-user read tracking
--   4. trend_data_points          — cached trend data for drill-down
--   5. org_status_snapshots       — org health snapshots for live-update
--   6. my_day_actions             — per-user daily action items
--   7. activity_exports           — async activity export jobs
--   8. dashboard_widget_state     — per-user widget runtime state
--
-- Also: 3 new widgets added to widget_registry (hero_summary, my_day, role_status)
-- =============================================================================

-- =============================================================================
-- ADD NEW WIDGETS to the existing S1.7 registry
-- =============================================================================
INSERT INTO public.widget_registry (id, name, description, category, maturity, required_capabilities, data_sources, refresh_policy, refresh_interval_ms, realtime_channels, sizes, default_size)
VALUES
    ('hero_summary',  'Hero Summary',   'Privacy posture at a glance with score, docs, consents',  'overview', 'ready', '{}',          '{privacy_score,document_counts,consent_summary}', 'event_driven', NULL, '{workspace_events}', '{M,L}',   'L'),
    ('my_day',        'My Day',         'Today''s action items, urgencies, and recommendations',   'overview', 'ready', '{}',          '{my_day_actions}',                                'realtime',     NULL, '{user_notifications}','{M,L}',  'M'),
    ('role_status',   'Role Status',    'Organization membership, roles, and health overview',     'overview', 'ready', '{team.read}', '{team_summary,org_health}',                       'event_driven', NULL, '{workspace_events}', '{S,M,L}', 'M')
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- 1. DASHBOARD CONFIGS — per-user dashboard mode + widget config
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.dashboard_configs (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    mode            text NOT NULL DEFAULT 'standard' CHECK (mode IN ('standard','compact','focus')),
    pinned_widgets  text[] NOT NULL DEFAULT '{}',
    hidden_widgets  text[] NOT NULL DEFAULT '{}',
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, user_id)
);

-- =============================================================================
-- 2. ACTIVITY ENTRIES — workspace activity feed
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.activity_entries (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    category        text NOT NULL CHECK (category IN (
                        'all','security','consent','document',
                        'scan','membership','settings','system')),
    severity        text NOT NULL DEFAULT 'info' CHECK (severity IN (
                        'info','warning','error','critical')),
    title           text NOT NULL CHECK (btrim(title) <> ''),
    description     text NOT NULL DEFAULT '',
    actor_id        uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    entity_type     text,
    entity_id       text,
    metadata        jsonb NOT NULL DEFAULT '{}',
    occurred_at     timestamptz NOT NULL DEFAULT now(),
    created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activity_entries_workspace
    ON platform.activity_entries(workspace_id, occurred_at DESC);

CREATE INDEX IF NOT EXISTS idx_activity_entries_category
    ON platform.activity_entries(workspace_id, category, occurred_at DESC);

CREATE INDEX IF NOT EXISTS idx_activity_entries_severity
    ON platform.activity_entries(workspace_id, severity, occurred_at DESC);

CREATE INDEX IF NOT EXISTS idx_activity_entries_search
    ON platform.activity_entries USING gin(to_tsvector('english', title || ' ' || description));

-- =============================================================================
-- 3. ACTIVITY READ STATUS — per-user read tracking
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.activity_read_status (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    activity_id     uuid NOT NULL REFERENCES platform.activity_entries(id) ON DELETE CASCADE,
    user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    read_at         timestamptz NOT NULL DEFAULT now(),
    dismissed       boolean NOT NULL DEFAULT false,
    UNIQUE (activity_id, user_id)
);

-- =============================================================================
-- 4. TREND DATA POINTS — cached trend data for drill-down
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.trend_data_points (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    metric          text NOT NULL CHECK (metric IN (
                        'privacy_score','document_count','consent_coverage',
                        'risk_level','scan_volume','storage_usage')),
    value           numeric(12,4) NOT NULL,
    label           text,
    recorded_at     timestamptz NOT NULL DEFAULT now(),
    created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_trend_data_points_workspace
    ON platform.trend_data_points(workspace_id, metric, recorded_at DESC);

-- =============================================================================
-- 5. ORG STATUS SNAPSHOTS — org health snapshots for live-update
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.org_status_snapshots (
    id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id        uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    total_members       int NOT NULL DEFAULT 0 CHECK (total_members >= 0),
    active_members      int NOT NULL DEFAULT 0 CHECK (active_members >= 0),
    pending_invitations int NOT NULL DEFAULT 0 CHECK (pending_invitations >= 0),
    role_distribution   jsonb NOT NULL DEFAULT '{}',
    health              text NOT NULL DEFAULT 'healthy' CHECK (health IN (
                            'healthy','attention','warning','critical')),
    snapshot_at         timestamptz NOT NULL DEFAULT now(),
    created_at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_org_status_snapshots_workspace
    ON platform.org_status_snapshots(workspace_id, snapshot_at DESC);

-- =============================================================================
-- 6. MY DAY ACTIONS — per-user daily action items
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.my_day_actions (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    type            text NOT NULL CHECK (type IN (
                        'consent_expiring','document_review','approval_pending',
                        'scan_recommended','retention_due','risk_alert',
                        'invitation_pending','report_ready')),
    title           text NOT NULL CHECK (btrim(title) <> ''),
    priority        text NOT NULL DEFAULT 'normal' CHECK (priority IN ('urgent','normal','low')),
    due_at          timestamptz,
    completed       boolean NOT NULL DEFAULT false,
    completed_at    timestamptz,
    created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_my_day_actions_user
    ON platform.my_day_actions(user_id, workspace_id, completed, created_at DESC);

-- =============================================================================
-- 7. ACTIVITY EXPORTS — async activity export jobs
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.activity_exports (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    requested_by    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    format          text NOT NULL CHECK (format IN ('csv','json','pdf')),
    filters         jsonb NOT NULL DEFAULT '{}',
    status          text NOT NULL DEFAULT 'pending' CHECK (status IN (
                        'pending','processing','completed','failed','expired')),
    total_entries   int CHECK (total_entries IS NULL OR total_entries >= 0),
    file_path       text,
    expires_at      timestamptz,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

-- =============================================================================
-- 8. DASHBOARD WIDGET STATE — per-user widget runtime state
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.dashboard_widget_state (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    widget_id       text NOT NULL,
    state           text NOT NULL DEFAULT 'ready' CHECK (state IN (
                        'hidden','loading','ready','refreshing','error','stale')),
    last_data       jsonb,
    last_refreshed  timestamptz,
    error_message   text,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, user_id, widget_id)
);

-- =============================================================================
-- ROW-LEVEL SECURITY — all 8 tables
-- =============================================================================
ALTER TABLE platform.dashboard_configs        ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.activity_entries         ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.activity_read_status     ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.trend_data_points        ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.org_status_snapshots     ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.my_day_actions           ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.activity_exports         ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.dashboard_widget_state   ENABLE ROW LEVEL SECURITY;

-- Service-role full access (application server)
CREATE POLICY srv_dashboard_configs         ON platform.dashboard_configs        FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_activity_entries          ON platform.activity_entries         FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_activity_read_status      ON platform.activity_read_status     FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_trend_data_points         ON platform.trend_data_points        FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_org_status_snapshots      ON platform.org_status_snapshots     FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_my_day_actions            ON platform.my_day_actions           FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_activity_exports          ON platform.activity_exports         FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_dashboard_widget_state    ON platform.dashboard_widget_state   FOR ALL TO service_role USING (true) WITH CHECK (true);

-- =============================================================================
-- PREFERENCE DEFINITIONS — 4 keys
-- =============================================================================
INSERT INTO public.preference_definitions(key, description, value_type, default_value, category, lockable) VALUES
    ('dashboard_mode',              'Default dashboard mode (standard/compact/focus)', 'text',    '"standard"', 'appearance', false),
    ('activity_severity_filter',    'Default activity severity filter',                'text',    '"info"',     'notification', false),
    ('activity_auto_dismiss_days',  'Auto-dismiss activity entries after N days',      'number',  '30',         'notification', false),
    ('org_status_refresh_interval', 'Org status refresh interval in seconds',          'number',  '60',         'advanced', true)
ON CONFLICT (key) DO NOTHING;

-- =============================================================================
-- EVENTS — 10 new event types
-- =============================================================================
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('dashboard.hero_viewed',         1, 'analytics', 'Hero summary widget was viewed'),
    ('dashboard.my_day_viewed',       1, 'analytics', 'My Day widget was viewed'),
    ('dashboard.trend_drilled',       1, 'analytics', 'User drilled down into a trend metric'),
    ('dashboard.mode_changed',        1, 'analytics', 'User changed dashboard mode'),
    ('activity.entry_created',        1, 'domain',    'Activity entry was created'),
    ('activity.entry_read',           1, 'analytics', 'Activity entry was marked as read'),
    ('activity.entry_dismissed',      1, 'analytics', 'Activity entry was dismissed'),
    ('activity.export_requested',     1, 'audit',     'Activity export was requested'),
    ('activity.export_completed',     1, 'domain',    'Activity export completed'),
    ('org.status_updated',            1, 'domain',    'Organization status snapshot was updated')
ON CONFLICT (type) DO NOTHING;
