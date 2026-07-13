-- ═══════════════════════════════════════════════════════════════════════════════
-- S1.8 Settings, Labs, Profile + Trust Center
-- Platform controls, user profile, and public trust transparency
-- ═══════════════════════════════════════════════════════════════════════════════

-- ─── Labs Feature Registry ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.labs_features (
    id              text PRIMARY KEY,
    name            text NOT NULL,
    description     text NOT NULL DEFAULT '',
    maturity        text NOT NULL CHECK (maturity IN ('beta','preview','early_access')),
    gated_by        text,
    enabled_default boolean NOT NULL DEFAULT false,
    created_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.labs_features ENABLE ROW LEVEL SECURITY;

CREATE POLICY "labs_features_read_all" ON public.labs_features
    FOR SELECT USING (true);

INSERT INTO public.labs_features (id, name, description, maturity, gated_by, enabled_default)
VALUES
    ('copilot_chat',  'AI Copilot Chat',            'Chat with an AI assistant about your privacy posture',     'beta',    'copilot.access',  false),
    ('data_map_viz',  'Data Map Visualization',     'Interactive visual map of data flows',                     'beta',    'discovery.read',  false),
    ('smart_consent', 'Smart Consent Suggestions',  'AI-powered consent template recommendations',              'preview', 'consent.write',   false),
    ('batch_scanner', 'Batch Document Scanner',     'Scan multiple documents in rapid succession',              'beta',    NULL,              false),
    ('widget_preview','Preview Widgets',            'Access upcoming widgets before general availability',      'preview', NULL,              false)
ON CONFLICT (id) DO NOTHING;

-- ─── User Labs Opt-in ────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.labs_user_features (
    user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    feature_id  text NOT NULL REFERENCES public.labs_features(id) ON DELETE CASCADE,
    enabled     boolean NOT NULL DEFAULT true,
    enabled_at  timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, feature_id)
);

ALTER TABLE public.labs_user_features ENABLE ROW LEVEL SECURITY;

CREATE POLICY "labs_user_features_own" ON public.labs_user_features
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- ─── API Keys ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.api_keys (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    name            text NOT NULL,
    key_hash        text NOT NULL,
    prefix          text NOT NULL,
    scopes          text[] NOT NULL DEFAULT '{}',
    expires_at      timestamptz,
    last_used_at    timestamptz,
    revoked_at      timestamptz,
    created_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "api_keys_own" ON public.api_keys
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_api_keys_user ON public.api_keys(user_id) WHERE revoked_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_api_keys_prefix ON public.api_keys(prefix);

-- ─── Data Export Requests ────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.data_export_requests (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    status          text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','ready','expired','failed')),
    format          text NOT NULL DEFAULT 'json' CHECK (format IN ('json','csv','zip')),
    download_url    text,
    requested_at    timestamptz NOT NULL DEFAULT now(),
    completed_at    timestamptz,
    expires_at      timestamptz
);

ALTER TABLE public.data_export_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "data_export_own" ON public.data_export_requests
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- ─── Trust Center (public, no RLS needed) ────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.trust_center (
    id              text PRIMARY KEY DEFAULT 'default',
    data            jsonb NOT NULL DEFAULT '{}',
    last_updated    timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.trust_center ENABLE ROW LEVEL SECURITY;

CREATE POLICY "trust_center_read_all" ON public.trust_center
    FOR SELECT USING (true);

-- Seed default trust center data
INSERT INTO public.trust_center (id, data, last_updated)
VALUES ('default', '{
  "processingLocations": [
    {"region": "India (Mumbai)", "provider": "AWS ap-south-1", "purpose": "Primary application hosting", "dataTypes": ["metadata", "encrypted_content"]},
    {"region": "India (Hyderabad)", "provider": "AWS ap-south-2", "purpose": "Disaster recovery", "dataTypes": ["metadata", "encrypted_content"]}
  ],
  "encryption": {
    "atRest": "AES-256-GCM",
    "inTransit": "TLS 1.3",
    "e2ee": "X25519 + AES-256-GCM (Class-1 documents)",
    "keyManagement": "Per-workspace keys, device-bound wrapping, cryptographic shredding"
  },
  "uptime": {"current30d": 99.95, "target": 99.9},
  "processors": [
    {"name": "Supabase (AWS)", "purpose": "Database and authentication", "dataAccess": "Encrypted metadata", "location": "India (Mumbai)"},
    {"name": "Cloudflare", "purpose": "CDN and DDoS protection", "dataAccess": "Transit only (no storage)", "location": "Global edge"},
    {"name": "Gupshup", "purpose": "WhatsApp notifications", "dataAccess": "Phone number + message template", "location": "India"}
  ],
  "retentionPolicies": [
    {"dataType": "Vaulted documents", "period": "Until user deletion or DSAR", "basis": "Consent / contract", "deletionMethod": "Cryptographic shredding"},
    {"dataType": "Audit logs", "period": "7 years", "basis": "Legal obligation", "deletionMethod": "Scheduled purge"},
    {"dataType": "Session data", "period": "30 days after logout", "basis": "Legitimate interest", "deletionMethod": "Hard delete"},
    {"dataType": "Analytics events", "period": "90 days", "basis": "Legitimate interest (D15-compliant)", "deletionMethod": "Batch purge"}
  ],
  "incidents": []
}'::jsonb, now())
ON CONFLICT (id) DO NOTHING;

-- ─── Settings/Profile Preferences ────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, value_type, default_value, category, lockable, description)
VALUES
    ('notification_quiet_start',  'text',    '22:00',  'notification', false, 'Quiet hours start time'),
    ('notification_quiet_end',    'text',    '07:00',  'notification', false, 'Quiet hours end time'),
    ('notification_digest',       'boolean', 'true',   'notification', false, 'Batch low-priority as digest'),
    ('ai_cloud_consent',          'boolean', 'false',  'privacy',      true,  'Consent to cloud AI processing (Class-3)'),
    ('labs_enabled',              'boolean', 'false',  'advanced',     false, 'Show Labs section in settings')
ON CONFLICT (key) DO NOTHING;

-- ─── Settings Events ─────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, lane, description)
VALUES
    ('settings.changed',       'analytics', 'User changed a setting (D15: section + key only)'),
    ('settings.labs_toggled',  'analytics', 'User toggled a Labs feature (D15: feature_id only)'),
    ('profile.updated',        'audit',     'User updated their profile'),
    ('profile.api_key_created','audit',     'User created an API key'),
    ('profile.api_key_revoked','audit',     'User revoked an API key'),
    ('profile.export_requested','audit',    'User requested data export'),
    ('profile.deletion_requested','audit',  'User requested account deletion'),
    ('trust_center.viewed',    'analytics', 'Trust Center was viewed (D15: section only)')
ON CONFLICT (type) DO NOTHING;

-- ─── Down migration ──────────────────────────────────────────────────────────
-- DROP TABLE IF EXISTS public.trust_center;
-- DROP TABLE IF EXISTS public.data_export_requests;
-- DROP TABLE IF EXISTS public.api_keys;
-- DROP TABLE IF EXISTS public.labs_user_features;
-- DROP TABLE IF EXISTS public.labs_features;
-- DELETE FROM public.preference_definitions WHERE key IN (...);
-- DELETE FROM platform.event_types WHERE type LIKE 'settings.%' OR type LIKE 'profile.%' OR type = 'trust_center.viewed';
