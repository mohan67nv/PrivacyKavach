-- Migration: 20260727000000_sprint_3_breach_notification.sql
-- Sprint 3 Story 1: breach notification workflow (DPDP S8(6)). A third
-- sibling to the rights_requests / grievance_tickets state machines --
-- internally-initiated (a DPO/owner reports and assesses), not
-- principal-initiated, so it doesn't need the OTP/verification_sessions
-- split those two use.

CREATE TABLE IF NOT EXISTS public.breach_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'detected'
        CHECK (status IN ('detected', 'assessing', 'notified', 'closed')),
    source TEXT NOT NULL DEFAULT 'manual'
        CHECK (source IN ('manual', 'anomaly_events', 'scan')),
    source_anomaly_event_id UUID REFERENCES public.anomaly_events(id),
    description TEXT NOT NULL,
    severity TEXT CHECK (severity IN ('critical', 'high', 'medium', 'low')),
    affected_pii_inventory_ids UUID[] NOT NULL DEFAULT '{}',
    affected_principal_count INT,
    detected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    assessed_at TIMESTAMPTZ,
    assessed_by UUID REFERENCES public.profiles(id),
    notified_at TIMESTAMPTZ,
    notification_deadline TIMESTAMPTZ,
    closed_at TIMESTAMPTZ,
    closed_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_breach_events_tenant_status ON public.breach_events(tenant_id, status);

-- Individual notification drafts fanned out from a breach event -- one row
-- per affected data principal, plus one for the Data Protection Board.
-- "Draft" until a real send channel exists (matches the same documented
-- mock-send state as OTP/email delivery elsewhere in this codebase --
-- see docs/implementation/PRODUCTION_READINESS.md).
CREATE TABLE IF NOT EXISTS public.breach_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    breach_event_id UUID NOT NULL REFERENCES public.breach_events(id) ON DELETE CASCADE,
    recipient_type TEXT NOT NULL CHECK (recipient_type IN ('data_principal', 'board')),
    recipient_phone TEXT,
    channel TEXT NOT NULL DEFAULT 'whatsapp' CHECK (channel IN ('whatsapp', 'sms', 'email', 'internal')),
    content TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'failed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_breach_notifications_event ON public.breach_notifications(breach_event_id);

-- SLA: reuse the existing sla_rules table/trigger pattern instead of a
-- hardcoded deadline. DPDP S8(6) itself doesn't specify a fixed hour count
-- (unlike GDPR's 72h) -- 72h here is a conservative operating default,
-- adjustable by editing this row, not a statutory citation.
INSERT INTO public.sla_rules (request_type, sla_duration_hours)
VALUES ('breach_notification', 72)
ON CONFLICT (request_type) DO NOTHING;

CREATE OR REPLACE FUNCTION set_breach_notification_deadline()
RETURNS TRIGGER AS $$
DECLARE
    sla_hours int;
BEGIN
    SELECT sla_duration_hours INTO sla_hours FROM public.sla_rules WHERE request_type = 'breach_notification';
    IF sla_hours IS NOT NULL THEN
        NEW.notification_deadline := NEW.detected_at + (sla_hours || ' hours')::interval;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER breach_notification_deadline_trigger
BEFORE INSERT ON public.breach_events
FOR EACH ROW EXECUTE FUNCTION set_breach_notification_deadline();

ALTER TABLE public.breach_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.breach_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant admins view own breach events" ON public.breach_events
    FOR SELECT USING (
        tenant_id IN (
            SELECT tenant_id FROM public.profiles
            WHERE id = auth.uid() AND role IN ('enterprise_owner', 'enterprise_manager', 'solo_owner', 'super_admin')
        )
    );

CREATE POLICY "Service role manages breach events" ON public.breach_events
    FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Tenant admins view own breach notifications" ON public.breach_notifications
    FOR SELECT USING (
        breach_event_id IN (
            SELECT id FROM public.breach_events WHERE tenant_id IN (
                SELECT tenant_id FROM public.profiles
                WHERE id = auth.uid() AND role IN ('enterprise_owner', 'enterprise_manager', 'solo_owner', 'super_admin')
            )
        )
    );

CREATE POLICY "Service role manages breach notifications" ON public.breach_notifications
    FOR ALL TO service_role USING (true) WITH CHECK (true);
