-- =============================================================================
-- Platform Sprint S2.3 — Consent Center + Bulk Consent
-- Spec: §11.2 S2.3 · ADR-0035.
--
-- Feature surface atop A5 Consent Processing (S0.6). A5 owns the purpose gate,
-- consent lifecycle, and processing evidence. This migration adds consent
-- notices, capture channels, bulk collection, guardian verification, webhook
-- evidence, consent timeline, and consent center analytics.
-- =============================================================================

-- --- Event catalog extension (lockstep with packages/platform/events/catalog.ts)
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('consent.notice_published',     1, 'domain',    'A consent notice was published'),
    ('consent.notice_superseded',    1, 'domain',    'A consent notice was superseded by a newer version'),
    ('consent.captured',             1, 'audit',     'Consent was captured via a channel'),
    ('consent.renewed',              1, 'audit',     'Consent was renewed'),
    ('consent.bulk_import_started',  1, 'domain',    'A bulk consent import was started'),
    ('consent.bulk_import_completed',1, 'domain',    'A bulk consent import completed'),
    ('consent.guardian_verified',    1, 'audit',     'Guardian consent was verified'),
    ('consent.guardian_rejected',    1, 'audit',     'Guardian consent was rejected'),
    ('consent.webhook_received',     1, 'audit',     'Consent was received via webhook'),
    ('consent.webhook_verified',     1, 'audit',     'Webhook consent evidence was verified')
ON CONFLICT (type) DO NOTHING;

-- =============================================================================
-- CONSENT NOTICES — multilingual, versioned consent forms
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.consent_notices (
    id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id   uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    purpose_code   text NOT NULL REFERENCES platform.purposes(code),
    version        int  NOT NULL DEFAULT 1 CHECK (version >= 1),
    status         text NOT NULL DEFAULT 'draft' CHECK (status IN (
                       'draft','published','superseded','archived')),
    title          text NOT NULL CHECK (btrim(title) <> ''),
    default_locale text NOT NULL DEFAULT 'en',
    published_at   timestamptz,
    created_by     uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at     timestamptz NOT NULL DEFAULT now(),
    updated_at     timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, purpose_code, version)
);

CREATE INDEX IF NOT EXISTS idx_consent_notices_workspace
    ON platform.consent_notices(workspace_id, purpose_code, status);

-- Translations per notice per locale
CREATE TABLE IF NOT EXISTS platform.consent_notice_translations (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    notice_id   uuid NOT NULL REFERENCES platform.consent_notices(id) ON DELETE CASCADE,
    locale      text NOT NULL CHECK (btrim(locale) <> ''),
    title       text NOT NULL CHECK (btrim(title) <> ''),
    body        text NOT NULL CHECK (btrim(body) <> ''),
    summary     text NOT NULL CHECK (btrim(summary) <> ''),
    created_at  timestamptz NOT NULL DEFAULT now(),
    updated_at  timestamptz NOT NULL DEFAULT now(),
    UNIQUE (notice_id, locale)
);

-- =============================================================================
-- CONSENT CAPTURE CHANNELS — extend consents table with channel info
-- =============================================================================
ALTER TABLE platform.consents
    ADD COLUMN IF NOT EXISTS capture_channel text CHECK (capture_channel IS NULL OR capture_channel IN (
        'mobile_app','web_portal','whatsapp','webhook','bulk_import','offline')),
    ADD COLUMN IF NOT EXISTS notice_id uuid REFERENCES platform.consent_notices(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS evidence_hash text,
    ADD COLUMN IF NOT EXISTS renewed_at timestamptz,
    ADD COLUMN IF NOT EXISTS renewal_count int NOT NULL DEFAULT 0;

-- =============================================================================
-- GUARDIAN / MINOR VERIFICATION
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.guardian_verifications (
    id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    consent_id            uuid NOT NULL REFERENCES platform.consents(id) ON DELETE CASCADE,
    guardian_subject_ref  text NOT NULL CHECK (btrim(guardian_subject_ref) <> ''),
    minor_subject_ref     text NOT NULL CHECK (btrim(minor_subject_ref) <> ''),
    verification_method   text NOT NULL CHECK (verification_method IN (
                              'self_declaration','document_upload',
                              'guardian_attestation','digital_locker')),
    verified              boolean NOT NULL DEFAULT false,
    verified_at           timestamptz,
    verified_by           uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    evidence_document_id  uuid,
    created_at            timestamptz NOT NULL DEFAULT now(),
    UNIQUE (consent_id)
);

-- =============================================================================
-- BULK CONSENT JOBS — school-scale collection
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.bulk_consent_jobs (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id      uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    purpose_code      text NOT NULL REFERENCES platform.purposes(code),
    notice_id         uuid NOT NULL REFERENCES platform.consent_notices(id) ON DELETE RESTRICT,
    capture_channel   text NOT NULL DEFAULT 'bulk_import' CHECK (capture_channel IN (
                          'mobile_app','web_portal','whatsapp','webhook','bulk_import','offline')),
    status            text NOT NULL DEFAULT 'draft' CHECK (status IN (
                          'draft','validating','validated','processing',
                          'completed','partial_failure','failed','cancelled')),
    format            text NOT NULL DEFAULT 'csv' CHECK (format IN ('csv','xlsx','json')),
    total_records     int NOT NULL DEFAULT 0 CHECK (total_records >= 0),
    processed_records int NOT NULL DEFAULT 0 CHECK (processed_records >= 0),
    failed_records    int NOT NULL DEFAULT 0 CHECK (failed_records >= 0),
    error_log         jsonb DEFAULT '[]'::jsonb,
    created_by        uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at        timestamptz NOT NULL DEFAULT now(),
    completed_at      timestamptz
);

CREATE INDEX IF NOT EXISTS idx_bulk_consent_jobs_workspace
    ON platform.bulk_consent_jobs(workspace_id, status);

-- =============================================================================
-- WEBHOOK CONSENT EVIDENCE
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.consent_webhooks (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    endpoint_url    text NOT NULL CHECK (btrim(endpoint_url) <> ''),
    secret_hash     text NOT NULL CHECK (btrim(secret_hash) <> ''),
    purpose_codes   text[] NOT NULL DEFAULT '{}',
    active          boolean NOT NULL DEFAULT true,
    created_by      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform.consent_webhook_log (
    id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    webhook_id        uuid NOT NULL REFERENCES platform.consent_webhooks(id) ON DELETE CASCADE,
    workspace_id      uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    payload_hash      text NOT NULL,
    verification_status text NOT NULL DEFAULT 'pending' CHECK (verification_status IN (
                          'pending','verified','rejected','expired')),
    consent_id        uuid REFERENCES platform.consents(id) ON DELETE SET NULL,
    received_at       timestamptz NOT NULL DEFAULT now(),
    verified_at       timestamptz
);

-- =============================================================================
-- CONSENT TIMELINE — audit history per consent
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.consent_timeline (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    consent_id      uuid NOT NULL REFERENCES platform.consents(id) ON DELETE CASCADE,
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    action          text NOT NULL CHECK (action IN (
                        'requested','granted','denied','renewed',
                        'withdrawn','expired','archived',
                        'details_viewed','notice_viewed',
                        'bulk_imported','webhook_received',
                        'guardian_verified','guardian_rejected')),
    from_status     text,
    to_status       text,
    capture_channel text CHECK (capture_channel IS NULL OR capture_channel IN (
                        'mobile_app','web_portal','whatsapp','webhook','bulk_import','offline')),
    actor_ref       text NOT NULL CHECK (btrim(actor_ref) <> ''),
    details         jsonb DEFAULT '{}',
    occurred_at     timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_consent_timeline_consent
    ON platform.consent_timeline(consent_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_consent_timeline_workspace
    ON platform.consent_timeline(workspace_id, occurred_at DESC);

-- =============================================================================
-- CONSENT STATISTICS — per-workspace aggregates
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.consent_statistics (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    purpose_code    text NOT NULL REFERENCES platform.purposes(code),
    total_requested int NOT NULL DEFAULT 0,
    total_active    int NOT NULL DEFAULT 0,
    total_denied    int NOT NULL DEFAULT 0,
    total_withdrawn int NOT NULL DEFAULT 0,
    total_expired   int NOT NULL DEFAULT 0,
    total_renewed   int NOT NULL DEFAULT 0,
    last_updated_at timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, purpose_code)
);

-- =============================================================================
-- PREFERENCE KEYS
-- =============================================================================
INSERT INTO public.preference_definitions(key, description, value_type, default_value, category, lockable) VALUES
    ('consent_default_locale',    'Default locale for consent notices',        'text',    '"en"',   'privacy', true),
    ('consent_expiry_days',       'Default consent validity in days',          'number',  '365',    'privacy', true),
    ('consent_require_guardian',  'Require guardian consent for minors',       'boolean', 'true',   'privacy', true),
    ('consent_webhook_enabled',   'Enable webhook-based consent collection',  'boolean', 'false',  'privacy', true)
ON CONFLICT (key) DO NOTHING;

-- =============================================================================
-- RLS
-- =============================================================================
ALTER TABLE platform.consent_notices              ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.consent_notice_translations  ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.guardian_verifications        ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.bulk_consent_jobs             ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.consent_webhooks              ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.consent_webhook_log           ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.consent_timeline              ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.consent_statistics            ENABLE ROW LEVEL SECURITY;

-- Workspace-member read policies
CREATE POLICY notices_member_read ON platform.consent_notices
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY translations_member_read ON platform.consent_notice_translations
    FOR SELECT TO authenticated USING (EXISTS (
        SELECT 1 FROM platform.consent_notices n WHERE n.id = notice_id
          AND public.user_has_workspace_membership(n.workspace_id)));
CREATE POLICY guardian_member_read ON platform.guardian_verifications
    FOR SELECT TO authenticated USING (EXISTS (
        SELECT 1 FROM platform.consents c WHERE c.id = consent_id
          AND public.user_has_workspace_membership(c.workspace_id)));
CREATE POLICY bulk_jobs_member_read ON platform.bulk_consent_jobs
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY webhooks_member_read ON platform.consent_webhooks
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY webhook_log_member_read ON platform.consent_webhook_log
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY timeline_member_read ON platform.consent_timeline
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY statistics_member_read ON platform.consent_statistics
    FOR SELECT TO authenticated USING (public.user_has_workspace_membership(workspace_id));

-- Service-role full access
DO $$
DECLARE t text;
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
        FOREACH t IN ARRAY ARRAY[
            'consent_notices','consent_notice_translations',
            'guardian_verifications','bulk_consent_jobs',
            'consent_webhooks','consent_webhook_log',
            'consent_timeline','consent_statistics'
        ] LOOP
            EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON platform.%I TO service_role', t);
            EXECUTE format('CREATE POLICY %I ON platform.%I FOR ALL TO service_role USING (true) WITH CHECK (true)',
                           t || '_service_all', t);
            EXECUTE format('GRANT SELECT ON platform.%I TO authenticated', t);
        END LOOP;
    END IF;
END $$;

-- Revoke default PUBLIC EXECUTE on new platform.* functions (S0.5 hardening)
DO $$
DECLARE r record;
BEGIN
    FOR r IN
        SELECT p.oid::regprocedure AS sig FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
         WHERE n.nspname = 'platform' AND p.prokind = 'f'
           AND p.prorettype <> 'pg_catalog.trigger'::regtype
    LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC', r.sig);
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN
            EXECUTE format('REVOKE ALL ON FUNCTION %s FROM anon', r.sig); END IF;
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN
            EXECUTE format('REVOKE ALL ON FUNCTION %s FROM authenticated', r.sig); END IF;
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='service_role') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', r.sig); END IF;
    END LOOP;
END $$;
