-- Migration: 20260729000001_sprint_4_consent_sdk_schema.sql
-- Sprint 4: Consent SDK v1 schema. A business embeds a publishable API key
-- (safe to expose in browser JS -- see supabase/functions/_shared/sdk_auth.ts
-- for why this is safe: it can only create new consent requests scoped to
-- the issuing tenant, and can only act on a specific request if it also
-- knows that request's own high-entropy id) in a <kavach-consent> widget on
-- their own website. No server-side integration required on their end.

CREATE TABLE IF NOT EXISTS public.tenant_api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    key_prefix TEXT NOT NULL,   -- e.g. "pk_live_a1b2c3d4" -- shown in the dashboard for identification, never the full key
    key_hash TEXT NOT NULL UNIQUE,  -- SHA-256 of the full key; the plaintext key is shown once at creation and never stored
    label TEXT,
    environment TEXT NOT NULL DEFAULT 'live' CHECK (environment IN ('live', 'test')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
    created_by UUID REFERENCES public.profiles(id),
    last_used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    revoked_at TIMESTAMPTZ
);

CREATE INDEX idx_tenant_api_keys_tenant ON public.tenant_api_keys(tenant_id);

ALTER TABLE public.tenant_api_keys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant admins view own API keys" ON public.tenant_api_keys
    FOR SELECT USING (
        tenant_id IN (
            SELECT tenant_id FROM public.profiles
            WHERE id = auth.uid() AND role IN ('enterprise_owner', 'enterprise_manager', 'solo_owner', 'super_admin')
        )
    );

CREATE POLICY "Service role manages API keys" ON public.tenant_api_keys
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- consent_artifacts: allow the SDK's own consent_type, a real pending/denied
-- lifecycle (previously only active|revoked|expired -- fine for the
-- "checkbox click is instantaneous grant" flows that used this table
-- before, but the SDK's explicit create-request-then-respond flow needs an
-- in-between state), and track which API key a consent request came from.
ALTER TABLE public.consent_artifacts DROP CONSTRAINT IF EXISTS consent_artifacts_consent_type_check;
ALTER TABLE public.consent_artifacts ADD CONSTRAINT consent_artifacts_consent_type_check
    CHECK (consent_type IN ('whatsapp_bot', 'kavach_app', 'web_upload_link', 'verbal_recorded', 'paper_scanned', 'sdk_widget'));

ALTER TABLE public.consent_artifacts DROP CONSTRAINT IF EXISTS consent_artifacts_status_check;
ALTER TABLE public.consent_artifacts ADD CONSTRAINT consent_artifacts_status_check
    CHECK (status IN ('pending', 'active', 'denied', 'revoked', 'expired'));

ALTER TABLE public.consent_artifacts
    ADD COLUMN IF NOT EXISTS api_key_id UUID REFERENCES public.tenant_api_keys(id);

-- consent_logs.action never had a value for time-based automatic expiry
-- (only the principal-initiated consent_withdrawn existed) -- see the
-- check-consent-expiry fix in this same sprint.
ALTER TABLE public.consent_logs DROP CONSTRAINT IF EXISTS consent_logs_action_check;
ALTER TABLE public.consent_logs ADD CONSTRAINT consent_logs_action_check
    CHECK (action IN (
        'pii_detected_and_vaulted', 'consent_requested', 'consent_granted', 'consent_denied',
        'consent_withdrawn', 'consent_expired', 'data_accessed', 'data_deleted',
        'erasure_requested', 'erasure_completed', 'audit_access_granted', 'audit_access_denied'
    ));

-- Webhook-on-change for consent, mirroring enqueue_rights_webhook() exactly
-- (20260708214500_tenant_settings_and_webhooks.sql) -- reuses the same real,
-- already-working webhook_delivery_queue + webhook-dispatcher HMAC-signed
-- delivery pipeline instead of building a second one.
CREATE OR REPLACE FUNCTION enqueue_consent_webhook()
RETURNS TRIGGER AS $$
DECLARE
    should_fire BOOLEAN := false;
BEGIN
    -- Branched via IF/ELSIF control flow rather than a single combined
    -- boolean expression ("TG_OP = 'INSERT' OR NEW.status != OLD.status")
    -- so OLD is never referenced except inside a branch where TG_OP =
    -- 'UPDATE' is already established -- OLD is not assigned at all during
    -- an INSERT-triggered invocation of a combined INSERT/UPDATE trigger.
    IF TG_OP = 'INSERT' THEN
        should_fire := true;
    ELSIF TG_OP = 'UPDATE' AND NEW.status != OLD.status THEN
        should_fire := true;
    END IF;

    IF should_fire THEN
        INSERT INTO webhook_delivery_queue (tenant_id, event_type, payload)
        VALUES (
            NEW.tenant_id,
            'consent.' || NEW.status,
            jsonb_build_object(
                'consent_artifact_id', NEW.id,
                'purpose_code', NEW.purpose_code,
                'status', NEW.status,
                'consent_type', NEW.consent_type
            )
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS consent_webhook_trigger ON public.consent_artifacts;
CREATE TRIGGER consent_webhook_trigger
    AFTER INSERT OR UPDATE OF status ON public.consent_artifacts
    FOR EACH ROW EXECUTE FUNCTION enqueue_consent_webhook();
