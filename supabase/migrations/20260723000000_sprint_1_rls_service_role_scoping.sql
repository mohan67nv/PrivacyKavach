-- Migration: 20260723000000_sprint_1_rls_service_role_scoping.sql
-- Rollback: recreate each policy below with its original USING(true)/WITH CHECK(true)
--           and no TO clause (i.e. drop the "TO service_role" restriction).
--
-- These policies were all clearly intended to be service-role-only (named "Service
-- role can manage all X", or commented "from the edge functions"), but PostgreSQL
-- CREATE POLICY with no TO clause applies to PUBLIC -- meaning any authenticated or
-- even anon caller with direct REST API access could read/write/delete these tables,
-- not just the edge functions that were supposed to be the only writers.

-- data_principals: comment says "Allow upserting data_principals from the edge
-- functions" but the policy had no role restriction at all.
DROP POLICY IF EXISTS "Edge functions can manage data_principals" ON data_principals;
CREATE POLICY "Edge functions can manage data_principals" ON data_principals
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can manage all tasks" ON public.remediation_tasks;
CREATE POLICY "Service role can manage all tasks" ON public.remediation_tasks
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can manage all vendors" ON public.vendors;
CREATE POLICY "Service role can manage all vendors" ON public.vendors
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can manage all processing activities" ON public.processing_activities;
CREATE POLICY "Service role can manage all processing activities" ON public.processing_activities
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can manage all graph nodes" ON public.knowledge_nodes;
CREATE POLICY "Service role can manage all graph nodes" ON public.knowledge_nodes
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can manage all graph edges" ON public.knowledge_edges;
CREATE POLICY "Service role can manage all graph edges" ON public.knowledge_edges
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can manage all scan_jobs" ON public.scan_jobs;
CREATE POLICY "Service role can manage all scan_jobs" ON public.scan_jobs
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can insert compliance history" ON public.compliance_snapshot_history;
CREATE POLICY "Service role can insert compliance history" ON public.compliance_snapshot_history
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- scanner_leads: only the unnamed-scope "full access" policy is fixed here.
-- "Anon can view specific lead" is a deliberate, documented V1 trade-off (see its
-- own comment in 20260719000000_sprint_15_scanner_leads.sql) and is left as-is.
DROP POLICY IF EXISTS "Service role full access on scanner leads" ON public.scanner_leads;
CREATE POLICY "Service role full access on scanner leads" ON public.scanner_leads
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can manage all nominees" ON public.dpdp_nominees;
CREATE POLICY "Service role can manage all nominees" ON public.dpdp_nominees
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role can manage all scanner findings" ON public.scanner_findings;
CREATE POLICY "Service role can manage all scanner findings" ON public.scanner_findings
    FOR ALL TO service_role USING (true) WITH CHECK (true);
