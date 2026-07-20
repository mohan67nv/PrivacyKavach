-- Migration: 20260717000000_sprint_11_knowledge_graph.sql
--
-- Sprint 8 fix: two RLS policies referenced a nonexistent public.users
-- table (real table is public.profiles), and both service role
-- policies had no TO service_role clause (open to every role). See
-- 20260802000001_sprint_8_fix_public_users_rls_bugs.sql for the
-- production remediation.

CREATE TABLE IF NOT EXISTS public.knowledge_nodes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    node_type TEXT NOT NULL,    -- 'vendor' | 'processing_activity' | 'obligation' | 'control'
    ref_id UUID NOT NULL,       -- Foreign key to actual entity table
    ref_table TEXT NOT NULL,    -- 'vendors' | 'processing_activities' | 'dpdp_obligations' | 'compliance_controls'
    label TEXT NOT NULL,
    properties JSONB DEFAULT '{}'::jsonb,
    confidence FLOAT DEFAULT 1.0,
    valid_from TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    valid_until TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.knowledge_edges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    from_node_id UUID NOT NULL REFERENCES public.knowledge_nodes(id) ON DELETE CASCADE,
    to_node_id UUID NOT NULL REFERENCES public.knowledge_nodes(id) ON DELETE CASCADE,
    relationship TEXT NOT NULL,  -- 'USES' | 'STORES' | 'PROCESSES' | 'REQUIRES' | 'EVIDENCED_BY'
    properties JSONB DEFAULT '{}'::jsonb,
    confidence FLOAT DEFAULT 1.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indexes for fast traversal
CREATE INDEX idx_kn_tenant_type ON public.knowledge_nodes(tenant_id, node_type);
CREATE INDEX idx_kn_ref ON public.knowledge_nodes(ref_table, ref_id);
CREATE INDEX idx_ke_tenant_from ON public.knowledge_edges(tenant_id, from_node_id);
CREATE INDEX idx_ke_tenant_to ON public.knowledge_edges(tenant_id, to_node_id);
CREATE INDEX idx_kn_properties ON public.knowledge_nodes USING GIN (properties);
CREATE INDEX idx_ke_properties ON public.knowledge_edges USING GIN (properties);

-- RLS
ALTER TABLE public.knowledge_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_edges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view graph nodes in their tenant" ON public.knowledge_nodes
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Service role can manage all graph nodes" ON public.knowledge_nodes
    FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Users can view graph edges in their tenant" ON public.knowledge_edges
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Service role can manage all graph edges" ON public.knowledge_edges
    FOR ALL TO service_role USING (true) WITH CHECK (true);


-- Graph Population Triggers

-- 1. Vendors -> Node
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
    RETURN NULL; -- AFTER trigger
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sync_vendor_graph
    AFTER INSERT OR UPDATE OR DELETE ON public.vendors
    FOR EACH ROW EXECUTE FUNCTION public.trg_graph_sync_vendor();

-- 2. Processing Activities -> Node & Edge to Vendor
CREATE OR REPLACE FUNCTION public.trg_graph_sync_processing_activity()
RETURNS trigger AS $$
DECLARE
    v_node_id UUID;
    pa_node_id UUID;
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- Create PA node
        INSERT INTO public.knowledge_nodes (tenant_id, node_type, ref_id, ref_table, label, properties)
        VALUES (NEW.tenant_id, 'processing_activity', NEW.id, 'processing_activities', NEW.name, jsonb_build_object('purpose', NEW.purpose, 'data_categories', NEW.data_categories))
        RETURNING id INTO pa_node_id;

        -- Create Edge if vendor_id is present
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
        
        -- Handling edge updates (vendor change) is complex for a simple trigger, skipping for v1 simplicity
        
    ELSIF TG_OP = 'DELETE' THEN
        DELETE FROM public.knowledge_nodes WHERE ref_id = OLD.id AND ref_table = 'processing_activities';
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sync_pa_graph
    AFTER INSERT OR UPDATE OR DELETE ON public.processing_activities
    FOR EACH ROW EXECUTE FUNCTION public.trg_graph_sync_processing_activity();

-- 3. Obligations -> Node (Normally would be a one-time seed, but we can sync it)
CREATE OR REPLACE FUNCTION public.trg_graph_sync_obligation()
RETURNS trigger AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- Assuming obligations are tenant-less (global), we might need to create them per tenant or just use a dummy tenant.
        -- We'll skip auto-sync for global obligations here and rely on manual population if needed, 
        -- but if they are tenant-specific:
        -- INSERT INTO public.knowledge_nodes ...
        NULL;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;
