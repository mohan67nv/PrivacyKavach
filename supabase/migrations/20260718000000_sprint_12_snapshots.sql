-- Migration: 20260718000000_sprint_12_snapshots.sql
--
-- Sprint 8 fix: the tenant-scoped SELECT policy referenced a nonexistent
-- public.users table (real table is public.profiles), and the service
-- role policy had no TO service_role clause (open to every role). See
-- 20260802000001_sprint_8_fix_public_users_rls_bugs.sql for the
-- production remediation.

CREATE TABLE IF NOT EXISTS public.compliance_snapshot_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    score INT NOT NULL,
    breakdown JSONB DEFAULT '{}'::jsonb,
    recommendations JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index for querying history over time for a tenant
CREATE INDEX idx_csh_tenant_time ON public.compliance_snapshot_history(tenant_id, created_at DESC);

-- RLS
ALTER TABLE public.compliance_snapshot_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view compliance history in their tenant" ON public.compliance_snapshot_history
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Service role can insert compliance history" ON public.compliance_snapshot_history
    FOR ALL TO service_role USING (true) WITH CHECK (true);
