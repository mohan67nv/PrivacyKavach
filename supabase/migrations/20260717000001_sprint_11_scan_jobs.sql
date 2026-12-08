-- Migration: 20260717000001_sprint_11_scan_jobs.sql
--
-- Sprint 8 fix: the tenant-scoped policy referenced a nonexistent
-- public.users table (real table is public.profiles), and the service
-- role policy had no TO service_role clause (open to every role). See
-- 20260802000001_sprint_8_fix_public_users_rls_bugs.sql for the
-- production remediation.

CREATE TABLE IF NOT EXISTS public.scan_jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    connector_type TEXT NOT NULL, -- 'manual' | 'upload' | 's3' | 'gdrive'
    connector_config JSONB DEFAULT '{}'::jsonb,
    status TEXT DEFAULT 'queued' CHECK (status IN ('queued', 'running', 'completed', 'failed')),
    total_files INT DEFAULT 0,
    processed_files INT DEFAULT 0,
    findings_count INT DEFAULT 0,
    started_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS
ALTER TABLE public.scan_jobs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage scan_jobs in their tenant" ON public.scan_jobs
    FOR ALL USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()))
    WITH CHECK (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Service role can manage all scan_jobs" ON public.scan_jobs
    FOR ALL TO service_role USING (true) WITH CHECK (true);
