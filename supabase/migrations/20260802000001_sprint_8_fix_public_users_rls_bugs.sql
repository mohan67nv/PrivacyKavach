-- Migration: 20260802000001_sprint_8_fix_public_users_rls_bugs.sql
--
-- Production remediation for 7 migration files that referenced a
-- nonexistent public.users table (real table: public.profiles) and, in
-- several cases, also had service-role policies missing TO service_role
-- and triggers calling a nonexistent public.handle_updated_at()
-- (real function: update_updated_at_column(), 001_initial_schema.sql).
--
-- Each of these bugs caused its migration file to abort at the first
-- bad statement on any environment that stops on error, meaning every
-- statement AFTER that point in the same file was silently never
-- created -- not just the bad policy itself. This was discovered and
-- confirmed by replaying every migration from scratch against a clean
-- local Postgres instance. The source files
-- (20260721000000_sprint_18_scanner_findings.sql,
-- 20260715000000_sprint_9_vendors_processing.sql,
-- 20260718000000_sprint_12_snapshots.sql,
-- 20260715000001_delivery_queues_tenant_rls.sql,
-- 20260720000000_sprint_17_nominees.sql,
-- 20260717000000_sprint_11_knowledge_graph.sql,
-- 20260717000001_sprint_11_scan_jobs.sql) have all been fixed at the
-- source too, but history can't retroactively create objects that
-- silently failed wherever these already ran. Everything below is
-- idempotent (CREATE TABLE IF NOT EXISTS, DROP ... IF EXISTS + CREATE,
-- CREATE OR REPLACE FUNCTION) so it is safe to run regardless of how
-- far any given environment's original run got.

-- ================================================================
-- scanner_findings: the FK `reviewed_by UUID REFERENCES
-- public.users(id)` was inside the CREATE TABLE statement itself, so
-- the table may never have been created at all on some environments.
-- ================================================================
CREATE TABLE IF NOT EXISTS public.scanner_findings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    source_type TEXT NOT NULL,
    source_uri TEXT NOT NULL,
    detected_class TEXT NOT NULL,
    confidence_score NUMERIC NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'approved', 'rejected')),
    reviewed_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.scanner_findings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view scanner findings in their tenant" ON public.scanner_findings;
CREATE POLICY "Users can view scanner findings in their tenant" ON public.scanner_findings
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

DROP POLICY IF EXISTS "Users can update scanner findings in their tenant" ON public.scanner_findings;
CREATE POLICY "Users can update scanner findings in their tenant" ON public.scanner_findings
    FOR UPDATE USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

DROP POLICY IF EXISTS "Service role can manage all scanner findings" ON public.scanner_findings;
CREATE POLICY "Service role can manage all scanner findings" ON public.scanner_findings
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP TRIGGER IF EXISTS handle_scanner_findings_updated_at ON public.scanner_findings;
CREATE TRIGGER handle_scanner_findings_updated_at
    BEFORE UPDATE ON public.scanner_findings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION public.trg_scanner_finding_reviewed()
RETURNS trigger AS $$
BEGIN
    IF TG_OP = 'UPDATE' AND OLD.status = 'pending_review' AND NEW.status != 'pending_review' THEN
        INSERT INTO public.compliance_events (
            tenant_id, event_type, subject_type, subject_id, payload
        ) VALUES (
            NEW.tenant_id, 'FINDING_REVIEWED', 'scanner_findings', NEW.id, jsonb_build_object('class', NEW.detected_class, 'status', NEW.status)
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_on_finding_review ON public.scanner_findings;
CREATE TRIGGER trg_on_finding_review
    AFTER UPDATE ON public.scanner_findings
    FOR EACH ROW
    EXECUTE FUNCTION public.trg_scanner_finding_reviewed();

-- ================================================================
-- vendors_processing: vendors + processing_activities tables and
-- vendors' own RLS-enable succeeded (they run before the first bad
-- policy), but every policy, both updated_at triggers, and the
-- next_review_at auto-calc trigger never ran.
-- ================================================================
ALTER TABLE public.processing_activities ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view vendors in their tenant" ON public.vendors;
CREATE POLICY "Users can view vendors in their tenant" ON public.vendors
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

DROP POLICY IF EXISTS "Users can manage vendors in their tenant" ON public.vendors;
CREATE POLICY "Users can manage vendors in their tenant" ON public.vendors
    FOR ALL USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()))
    WITH CHECK (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

DROP POLICY IF EXISTS "Service role can manage all vendors" ON public.vendors;
CREATE POLICY "Service role can manage all vendors" ON public.vendors
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view processing activities in their tenant" ON public.processing_activities;
CREATE POLICY "Users can view processing activities in their tenant" ON public.processing_activities
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

DROP POLICY IF EXISTS "Users can manage processing activities in their tenant" ON public.processing_activities;
CREATE POLICY "Users can manage processing activities in their tenant" ON public.processing_activities
    FOR ALL USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()))
    WITH CHECK (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

DROP POLICY IF EXISTS "Service role can manage all processing activities" ON public.processing_activities;
CREATE POLICY "Service role can manage all processing activities" ON public.processing_activities
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP TRIGGER IF EXISTS handle_vendors_updated_at ON public.vendors;
CREATE TRIGGER handle_vendors_updated_at
    BEFORE UPDATE ON public.vendors
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS handle_processing_activities_updated_at ON public.processing_activities;
CREATE TRIGGER handle_processing_activities_updated_at
    BEFORE UPDATE ON public.processing_activities
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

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

DROP TRIGGER IF EXISTS set_vendor_next_review ON public.vendors;
CREATE TRIGGER set_vendor_next_review
    BEFORE INSERT OR UPDATE ON public.vendors
    FOR EACH ROW
    EXECUTE FUNCTION public.trg_vendor_calculate_next_review();

-- ================================================================
-- compliance_snapshot_history: table + index succeeded, both policies
-- never ran.
-- ================================================================
DROP POLICY IF EXISTS "Users can view compliance history in their tenant" ON public.compliance_snapshot_history;
CREATE POLICY "Users can view compliance history in their tenant" ON public.compliance_snapshot_history
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

DROP POLICY IF EXISTS "Service role can insert compliance history" ON public.compliance_snapshot_history;
CREATE POLICY "Service role can insert compliance history" ON public.compliance_snapshot_history
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- ================================================================
-- delivery_queues: both tenant policies never ran.
-- ================================================================
DROP POLICY IF EXISTS "delivery_queues_tenant_select" ON public.delivery_queues;
CREATE POLICY "delivery_queues_tenant_select" ON public.delivery_queues
FOR SELECT USING (
  tenant_id IN (
    SELECT tenant_id FROM public.profiles WHERE id = auth.uid()
  )
);

DROP POLICY IF EXISTS "delivery_queues_tenant_update" ON public.delivery_queues;
CREATE POLICY "delivery_queues_tenant_update" ON public.delivery_queues
FOR UPDATE USING (
  tenant_id IN (
    SELECT tenant_id FROM public.profiles WHERE id = auth.uid()
  )
) WITH CHECK (
  tenant_id IN (
    SELECT tenant_id FROM public.profiles WHERE id = auth.uid()
  )
);

-- ================================================================
-- dpdp_nominees: table + RLS-enable succeeded, all 3 policies, the
-- updated_at trigger, and the compliance-event trigger never ran.
-- ================================================================
DROP POLICY IF EXISTS "Users can view nominees in their tenant" ON public.dpdp_nominees;
CREATE POLICY "Users can view nominees in their tenant" ON public.dpdp_nominees
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

DROP POLICY IF EXISTS "Users can update nominees in their tenant" ON public.dpdp_nominees;
CREATE POLICY "Users can update nominees in their tenant" ON public.dpdp_nominees
    FOR UPDATE USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

DROP POLICY IF EXISTS "Service role can manage all nominees" ON public.dpdp_nominees;
CREATE POLICY "Service role can manage all nominees" ON public.dpdp_nominees
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP TRIGGER IF EXISTS handle_dpdp_nominees_updated_at ON public.dpdp_nominees;
CREATE TRIGGER handle_dpdp_nominees_updated_at
    BEFORE UPDATE ON public.dpdp_nominees
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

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

DROP TRIGGER IF EXISTS trg_on_nominee_change ON public.dpdp_nominees;
CREATE TRIGGER trg_on_nominee_change
    AFTER INSERT OR UPDATE ON public.dpdp_nominees
    FOR EACH ROW
    EXECUTE FUNCTION public.trg_nominee_event();

-- ================================================================
-- knowledge_nodes / knowledge_edges: tables, indexes, and RLS-enable
-- succeeded, but all 4 policies AND the graph-population triggers
-- (sync_vendor_graph, sync_pa_graph) never ran -- meaning the
-- knowledge graph has never been auto-populated from vendor/processing
-- activity changes on any environment that hit this bug.
-- ================================================================
DROP POLICY IF EXISTS "Users can view graph nodes in their tenant" ON public.knowledge_nodes;
CREATE POLICY "Users can view graph nodes in their tenant" ON public.knowledge_nodes
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

DROP POLICY IF EXISTS "Service role can manage all graph nodes" ON public.knowledge_nodes;
CREATE POLICY "Service role can manage all graph nodes" ON public.knowledge_nodes
    FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Users can view graph edges in their tenant" ON public.knowledge_edges;
CREATE POLICY "Users can view graph edges in their tenant" ON public.knowledge_edges
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

DROP POLICY IF EXISTS "Service role can manage all graph edges" ON public.knowledge_edges;
CREATE POLICY "Service role can manage all graph edges" ON public.knowledge_edges
    FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.trg_graph_sync_vendor()
RETURNS trigger AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO public.knowledge_nodes (tenant_id, node_type, ref_id, ref_table, label, properties)
        VALUES (NEW.tenant_id, 'vendor', NEW.id, 'vendors', NEW.name, jsonb_build_object('category', NEW.category, 'dpa_status', NEW.dpa_status, 'risk_tier', NEW.risk_tier));
    ELSIF TG_OP = 'UPDATE' THEN
        UPDATE public.knowledge_nodes
        SET label = NEW.name, properties = jsonb_build_object('category', NEW.category, 'dpa_status', NEW.dpa_status, 'risk_tier', NEW.risk_tier)
        WHERE ref_id = NEW.id AND ref_table = 'vendors';
    ELSIF TG_OP = 'DELETE' THEN
        DELETE FROM public.knowledge_nodes WHERE ref_id = OLD.id AND ref_table = 'vendors';
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS sync_vendor_graph ON public.vendors;
CREATE TRIGGER sync_vendor_graph
    AFTER INSERT OR UPDATE OR DELETE ON public.vendors
    FOR EACH ROW EXECUTE FUNCTION public.trg_graph_sync_vendor();

CREATE OR REPLACE FUNCTION public.trg_graph_sync_processing_activity()
RETURNS trigger AS $$
DECLARE
    v_node_id UUID;
    pa_node_id UUID;
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO public.knowledge_nodes (tenant_id, node_type, ref_id, ref_table, label, properties)
        VALUES (NEW.tenant_id, 'processing_activity', NEW.id, 'processing_activities', NEW.name, jsonb_build_object('purpose', NEW.purpose, 'data_categories', NEW.data_categories))
        RETURNING id INTO pa_node_id;

        IF NEW.vendor_id IS NOT NULL THEN
            SELECT id INTO v_node_id FROM public.knowledge_nodes WHERE ref_id = NEW.vendor_id AND ref_table = 'vendors' LIMIT 1;
            IF v_node_id IS NOT NULL THEN
                INSERT INTO public.knowledge_edges (tenant_id, from_node_id, to_node_id, relationship)
                VALUES (NEW.tenant_id, pa_node_id, v_node_id, 'USES');
            END IF;
        END IF;

    ELSIF TG_OP = 'UPDATE' THEN
        UPDATE public.knowledge_nodes
        SET label = NEW.name, properties = jsonb_build_object('purpose', NEW.purpose, 'data_categories', NEW.data_categories)
        WHERE ref_id = NEW.id AND ref_table = 'processing_activities';
    ELSIF TG_OP = 'DELETE' THEN
        DELETE FROM public.knowledge_nodes WHERE ref_id = OLD.id AND ref_table = 'processing_activities';
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS sync_pa_graph ON public.processing_activities;
CREATE TRIGGER sync_pa_graph
    AFTER INSERT OR UPDATE OR DELETE ON public.processing_activities
    FOR EACH ROW EXECUTE FUNCTION public.trg_graph_sync_processing_activity();

-- ================================================================
-- scan_jobs: table, index, and RLS-enable succeeded, both policies
-- never ran.
-- ================================================================
DROP POLICY IF EXISTS "Users can manage scan_jobs in their tenant" ON public.scan_jobs;
CREATE POLICY "Users can manage scan_jobs in their tenant" ON public.scan_jobs
    FOR ALL USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()))
    WITH CHECK (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

DROP POLICY IF EXISTS "Service role can manage all scan_jobs" ON public.scan_jobs;
CREATE POLICY "Service role can manage all scan_jobs" ON public.scan_jobs
    FOR ALL TO service_role USING (true) WITH CHECK (true);
