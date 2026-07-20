-- Migration: 20260715000000_sprint_9_vendors_processing.sql
--
-- Sprint 8 fix: this file referenced a nonexistent public.users table
-- in 6 RLS policies (real table is public.profiles), had two "Service
-- role can manage all..." policies with no TO service_role clause
-- (open to every role), and called a nonexistent
-- public.handle_updated_at() in both updated_at triggers (real function
-- is update_updated_at_column(), 001_initial_schema.sql). All four bugs
-- meant this migration always failed at its first CREATE POLICY
-- statement on any environment that stops on the first error (verified
-- by replaying every migration from scratch against a clean local
-- Postgres instance). See
-- 20260802000001_sprint_8_fix_public_users_rls_bugs.sql for the
-- production remediation.

CREATE TABLE IF NOT EXISTS public.vendors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    category TEXT,
    website TEXT,
    data_residency TEXT[],
    dpa_status TEXT DEFAULT 'missing' CHECK (dpa_status IN ('missing', 'pending', 'signed', 'expired')),
    dpa_expiry DATE,
    risk_tier TEXT DEFAULT 'medium' CHECK (risk_tier IN ('critical', 'high', 'medium', 'low')),
    security_certs TEXT[],
    last_reviewed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    next_review_at TIMESTAMP WITH TIME ZONE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.processing_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    vendor_id UUID REFERENCES public.vendors(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    purpose TEXT,
    data_categories TEXT[],
    legal_basis TEXT,
    retention_period_days INT,
    is_cross_border BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS for vendors
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view vendors in their tenant" ON public.vendors
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Users can manage vendors in their tenant" ON public.vendors
    FOR ALL USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()))
    WITH CHECK (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Service role can manage all vendors" ON public.vendors
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- RLS for processing_activities
ALTER TABLE public.processing_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view processing activities in their tenant" ON public.processing_activities
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Users can manage processing activities in their tenant" ON public.processing_activities
    FOR ALL USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()))
    WITH CHECK (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Service role can manage all processing activities" ON public.processing_activities
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Triggers for updated_at
CREATE TRIGGER handle_vendors_updated_at
    BEFORE UPDATE ON public.vendors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER handle_processing_activities_updated_at
    BEFORE UPDATE ON public.processing_activities
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger for auto-calculating next_review_at
CREATE OR REPLACE FUNCTION public.trg_vendor_calculate_next_review()
RETURNS trigger AS $$
BEGIN
    IF NEW.last_reviewed_at IS NOT NULL AND (OLD.last_reviewed_at IS NULL OR NEW.last_reviewed_at != OLD.last_reviewed_at) THEN
        NEW.next_review_at = NEW.last_reviewed_at + INTERVAL '1 year';
    ELSIF NEW.last_reviewed_at IS NOT NULL AND NEW.next_review_at IS NULL THEN
        NEW.next_review_at = NEW.last_reviewed_at + INTERVAL '1 year';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_vendor_next_review
    BEFORE INSERT OR UPDATE ON public.vendors
    FOR EACH ROW
    EXECUTE FUNCTION public.trg_vendor_calculate_next_review();
