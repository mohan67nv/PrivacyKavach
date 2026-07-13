-- ═══════════════════════════════════════════════════════════════════════════════
-- S1.7 Widget Engine + Full Customization
-- B3 Widget Engine: manifest, registry, layout persistence, gallery
-- ═══════════════════════════════════════════════════════════════════════════════

-- ─── Widget Registry ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.widget_registry (
    id              text PRIMARY KEY,
    version         int NOT NULL DEFAULT 1,
    name            text NOT NULL,
    description     text NOT NULL DEFAULT '',
    category        text NOT NULL CHECK (category IN ('overview','privacy','compliance','vault','activity','intelligence')),
    maturity        text NOT NULL DEFAULT 'ready' CHECK (maturity IN ('ready','beta','preview')),
    required_capabilities text[] NOT NULL DEFAULT '{}',
    data_sources    text[] NOT NULL DEFAULT '{}',
    refresh_policy  text NOT NULL DEFAULT 'manual' CHECK (refresh_policy IN ('realtime','interval','manual','event_driven')),
    refresh_interval_ms int,
    realtime_channels text[] NOT NULL DEFAULT '{}',
    sizes           text[] NOT NULL DEFAULT '{M}' CHECK (array_length(sizes, 1) > 0),
    default_size    text NOT NULL DEFAULT 'M' CHECK (default_size IN ('S','M','L')),
    supports_theme  boolean NOT NULL DEFAULT true,
    supports_a11y   boolean NOT NULL DEFAULT true,
    created_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.widget_registry ENABLE ROW LEVEL SECURITY;

CREATE POLICY "widget_registry_read_all" ON public.widget_registry
    FOR SELECT USING (true);

-- ─── Seed first-party widgets (15 canonical widgets) ─────────────────────────

INSERT INTO public.widget_registry (id, name, description, category, maturity, required_capabilities, data_sources, refresh_policy, refresh_interval_ms, realtime_channels, sizes, default_size)
VALUES
    ('privacy_score',      'Privacy Score',       'Overall privacy health score with trend',        'overview',     'ready', '{}',                  '{privacy_score}',        'event_driven', NULL,    '{workspace_events}', '{S,M}',   'S'),
    ('document_summary',   'Document Summary',    'Count of documents by classification',           'vault',        'ready', '{vault.read}',        '{document_counts}',      'event_driven', NULL,    '{workspace_events}', '{S,M}',   'M'),
    ('consent_status',     'Consent Status',      'Active, expiring, and withdrawn consents',       'compliance',   'ready', '{consent.read}',      '{consent_summary}',      'event_driven', NULL,    '{workspace_events}', '{S,M,L}', 'M'),
    ('compliance_overview','Compliance Overview',  'Policy compliance status across jurisdictions',  'compliance',   'ready', '{compliance.read}',   '{compliance_status}',    'interval',     300000,  '{}',                 '{M,L}',   'M'),
    ('recent_activity',    'Recent Activity',     'Latest workspace events timeline',               'activity',     'ready', '{audit.read}',        '{recent_events}',        'realtime',     NULL,    '{workspace_events}', '{M,L}',   'L'),
    ('quick_actions',      'Quick Actions',       'Common actions for fast access',                 'overview',     'ready', '{}',                  '{}',                     'manual',       NULL,    '{}',                 '{S,M}',   'S'),
    ('storage_usage',      'Storage Usage',       'Vault storage consumption vs plan limit',        'vault',        'ready', '{vault.read}',        '{storage_usage}',        'interval',     600000,  '{}',                 '{S}',     'S'),
    ('team_overview',      'Team Overview',       'Active members and recent role changes',         'overview',     'ready', '{team.read}',         '{team_summary}',         'event_driven', NULL,    '{workspace_events}', '{S,M}',   'S'),
    ('expiring_consents',  'Expiring Consents',   'Consents expiring within 30 days',              'compliance',   'ready', '{consent.read}',      '{expiring_consents}',    'interval',     3600000, '{}',                 '{M,L}',   'M'),
    ('ai_insights',        'AI Insights',         'Recent AI-powered privacy recommendations',     'intelligence', 'beta',  '{copilot.access}',    '{ai_recommendations}',   'event_driven', NULL,    '{workspace_events}', '{M,L}',   'M'),
    ('notifications_feed', 'Notifications',       'Unread notifications and alerts',               'activity',     'ready', '{}',                  '{notifications}',        'realtime',     NULL,    '{user_notifications}','{S,M}',  'M'),
    ('data_map',           'Data Map',            'Visual map of data categories and processing',  'privacy',      'beta',  '{discovery.read}',    '{data_map}',             'interval',     600000,  '{}',                 '{L}',     'L'),
    ('retention_monitor',  'Retention Monitor',   'Documents approaching retention deadlines',     'compliance',   'ready', '{compliance.read}',   '{retention_status}',     'interval',     3600000, '{}',                 '{M}',     'M'),
    ('scanner_history',    'Scanner History',     'Recent scans and classification results',       'vault',        'ready', '{}',                  '{scan_history}',         'event_driven', NULL,    '{workspace_events}', '{M,L}',   'M'),
    ('integration_status', 'Integration Status',  'Connected service health and sync status',      'overview',     'beta',  '{integrations.read}', '{connector_status}',     'interval',     120000,  '{}',                 '{S,M}',   'S')
ON CONFLICT (id) DO NOTHING;

-- ─── Widget Favorites ────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.widget_favorites (
    user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    widget_id   text NOT NULL REFERENCES public.widget_registry(id) ON DELETE CASCADE,
    created_at  timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, widget_id)
);

ALTER TABLE public.widget_favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "widget_favorites_own" ON public.widget_favorites
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- ─── Layout Preferences (via A4 preference system) ───────────────────────────

INSERT INTO public.preference_definitions (key, value_type, default_value, category, lockable, description)
VALUES
    ('dashboard_layout',   'json',    '{}',    'advanced',    false, 'User dashboard widget layout'),
    ('widget_favorites',   'json',    '[]',    'advanced',    false, 'Favorited widget IDs'),
    ('widget_show_beta',   'boolean', 'false', 'advanced',    true,  'Show beta-maturity widgets')
ON CONFLICT (key) DO NOTHING;

-- ─── Widget Events ───────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, lane, description)
VALUES
    ('widget.opened',              'analytics', 'User opened/viewed a widget'),
    ('widget.interacted',          'analytics', 'User interacted with a widget'),
    ('widget.error',               'audit',     'Widget entered error state'),
    ('dashboard.layout_changed',   'analytics', 'User modified dashboard layout'),
    ('dashboard.layout_imported',  'audit',     'User imported a dashboard layout'),
    ('dashboard.layout_reset',     'audit',     'User reset dashboard to default')
ON CONFLICT (type) DO NOTHING;

-- ─── Down migration ──────────────────────────────────────────────────────────
-- DROP TABLE IF EXISTS public.widget_favorites;
-- DROP TABLE IF EXISTS public.widget_registry;
-- DELETE FROM public.preference_definitions WHERE key IN ('dashboard_layout','widget_favorites','widget_show_beta');
-- DELETE FROM platform.event_types WHERE type IN ('widget.opened','widget.interacted','widget.error','dashboard.layout_changed','dashboard.layout_imported','dashboard.layout_reset');
