-- Migration: 20260721000000_sprint_18_scanner_findings.sql
--
-- Sprint 8 fix: this file originally referenced a nonexistent
-- public.users table in a foreign key (line ~11, now public.profiles)
-- and two RLS policies, plus called a nonexistent
-- public.handle_updated_at() (this schema's real function is
-- update_updated_at_column(), 001_initial_schema.sql). The FK reference
-- meant CREATE TABLE itself always failed on any from-scratch replay
-- (verified against a clean local Postgres instance) -- not just a
-- policy/trigger issue like the other files with this same bug pattern.
-- See 20260802000001_sprint_8_fix_public_users_rls_bugs.sql for the
-- production remediation, including creating this table if it doesn't
-- exist there at all.

CREATE TABLE IF NOT EXISTS public.scanner_findings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    source_type TEXT NOT NULL, -- 's3', 'gdrive', 'web_upload', 'email'
    source_uri TEXT NOT NULL,
    detected_class TEXT NOT NULL, -- e.g. 'aadhaar', 'pan', 'medical'
    confidence_score NUMERIC NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'approved', 'rejected')),
    reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS
ALTER TABLE public.scanner_findings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view scanner findings in their tenant" ON public.scanner_findings
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Users can update scanner findings in their tenant" ON public.scanner_findings
    FOR UPDATE USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Service role can manage all scanner findings" ON public.scanner_findings
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Updated_at trigger
CREATE TRIGGER handle_scanner_findings_updated_at
    BEFORE UPDATE ON public.scanner_findings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Compliance Event Trigger
CREATE OR REPLACE FUNCTION public.trg_scanner_finding_reviewed()
RETURNS trigger AS $$
BEGIN
    IF TG_OP = 'UPDATE' AND OLD.status = 'pending_review' AND NEW.status != 'pending_review' THEN
        INSERT INTO public.compliance_events (
            tenant_id, event_type, subject_type, subject_id, payload
        ) VALUES (
            NEW.tenant_id, 'FINDING_REVIEWED', 'scanner_findings', NEW.id, jsonb_build_object('class', NEW.detected_class, 'status', NEW.status)
        );
        
        -- If approved, we could trigger a function to vault the item.
        -- For now, the event alone is recorded.
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_on_finding_review
    AFTER UPDATE ON public.scanner_findings
    FOR EACH ROW
    EXECUTE FUNCTION public.trg_scanner_finding_reviewed();
