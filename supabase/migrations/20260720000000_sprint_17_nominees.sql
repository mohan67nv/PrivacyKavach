-- Migration: 20260720000000_sprint_17_nominees.sql
--
-- Sprint 8 fix: two RLS policies referenced a nonexistent public.users
-- table (real table is public.profiles), the service role policy had
-- no TO service_role clause (open to every role), and the updated_at
-- trigger called a nonexistent public.handle_updated_at() (real
-- function is update_updated_at_column(), 001_initial_schema.sql). See
-- 20260802000001_sprint_8_fix_public_users_rls_bugs.sql for the
-- production remediation.

CREATE TABLE IF NOT EXISTS public.dpdp_nominees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    data_principal_id TEXT NOT NULL, -- e.g., phone hash
    nominee_details JSONB NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending', -- pending, active, revoked
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS
ALTER TABLE public.dpdp_nominees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view nominees in their tenant" ON public.dpdp_nominees
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Users can update nominees in their tenant" ON public.dpdp_nominees
    FOR UPDATE USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Service role can manage all nominees" ON public.dpdp_nominees
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Updated_at trigger
CREATE TRIGGER handle_dpdp_nominees_updated_at
    BEFORE UPDATE ON public.dpdp_nominees
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Compliance Event Trigger
CREATE OR REPLACE FUNCTION public.trg_nominee_event()
RETURNS trigger AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO public.compliance_events (
            tenant_id, event_type, subject_type, subject_id, payload
        ) VALUES (
            NEW.tenant_id, 'NOMINEE_REGISTERED', 'dpdp_nominees', NEW.id, NEW.nominee_details
        );
    ELSIF TG_OP = 'UPDATE' AND OLD.status != NEW.status THEN
        INSERT INTO public.compliance_events (
            tenant_id, event_type, subject_type, subject_id, payload
        ) VALUES (
            NEW.tenant_id, 'NOMINEE_STATUS_CHANGED', 'dpdp_nominees', NEW.id, jsonb_build_object('old_status', OLD.status, 'new_status', NEW.status)
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_on_nominee_change
    AFTER INSERT OR UPDATE ON public.dpdp_nominees
    FOR EACH ROW
    EXECUTE FUNCTION public.trg_nominee_event();
