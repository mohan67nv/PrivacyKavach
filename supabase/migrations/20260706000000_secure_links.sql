-- ============================================================
-- Sprint 8: Secure Share Links
-- ============================================================

CREATE TABLE IF NOT EXISTS public.secure_links (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pii_inventory_id UUID NOT NULL REFERENCES public.pii_inventory(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    created_by UUID NOT NULL REFERENCES public.profiles(id),
    recipient_phone TEXT NOT NULL,
    link_token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(24), 'hex'),
    expires_at TIMESTAMPTZ NOT NULL,
    max_views INT NOT NULL DEFAULT 1,
    current_views INT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    requires_otp BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS
ALTER TABLE public.secure_links ENABLE ROW LEVEL SECURITY;

-- Tenant members can create links for their own documents
CREATE POLICY "Tenant can create secure links"
    ON public.secure_links FOR INSERT
    WITH CHECK (
        tenant_id IN (
            SELECT tenant_id FROM profiles WHERE id = auth.uid()
        )
    );

-- Tenant members can view their own links
CREATE POLICY "Tenant can view their secure links"
    ON public.secure_links FOR SELECT
    USING (
        tenant_id IN (
            SELECT tenant_id FROM profiles WHERE id = auth.uid()
        )
    );

-- Tenant members can deactivate their own links
CREATE POLICY "Tenant can update their secure links"
    ON public.secure_links FOR UPDATE
    USING (
        tenant_id IN (
            SELECT tenant_id FROM profiles WHERE id = auth.uid()
        )
    );

-- Indexes
CREATE INDEX IF NOT EXISTS idx_secure_links_token ON public.secure_links(link_token);
CREATE INDEX IF NOT EXISTS idx_secure_links_tenant ON public.secure_links(tenant_id);
CREATE INDEX IF NOT EXISTS idx_secure_links_pii ON public.secure_links(pii_inventory_id);
