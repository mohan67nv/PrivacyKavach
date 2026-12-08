-- Migration: 20260728000000_sprint_3_merkle_evidence_bundles.sql
-- Sprint 3 Story 3: replace generate-zk-proof's fabricated "SIMULATED
-- zk-SNARK" (a single SHA-256 hash with cosmetically sliced substrings
-- masquerading as Groth16 proof fields -- not a proof of anything) with a
-- real Merkle tree over each evidence bundle's items. This lets an
-- auditor verify a single evidence item against the tenant's published
-- root hash without seeing any other evidence in the bundle.

ALTER TABLE public.evidence_bundles
    ADD COLUMN IF NOT EXISTS merkle_root TEXT;

CREATE TABLE IF NOT EXISTS public.evidence_merkle_leaves (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    evidence_bundle_id UUID NOT NULL REFERENCES public.evidence_bundles(id) ON DELETE CASCADE,
    evidence_item_id UUID NOT NULL REFERENCES public.evidence_items(id) ON DELETE CASCADE,
    leaf_index INT NOT NULL,
    leaf_hash TEXT NOT NULL,
    -- Ordered array of {hash, position} steps from this leaf up to the
    -- root, e.g. [{"hash":"...","position":"right"}, ...]. This alone,
    -- plus the leaf_hash and the bundle's published merkle_root, is
    -- everything needed to verify this one item without seeing the rest.
    sibling_path JSONB NOT NULL DEFAULT '[]',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_evidence_merkle_leaves_bundle ON public.evidence_merkle_leaves(evidence_bundle_id);
CREATE INDEX idx_evidence_merkle_leaves_item ON public.evidence_merkle_leaves(evidence_item_id);

ALTER TABLE public.evidence_merkle_leaves ENABLE ROW LEVEL SECURITY;

-- Tenant members can see their own bundles' leaves (matches evidence_items_tenant).
CREATE POLICY "evidence_merkle_leaves_tenant" ON public.evidence_merkle_leaves
    FOR SELECT USING (
        evidence_bundle_id IN (
            SELECT id FROM public.evidence_bundles WHERE tenant_id IN (
                SELECT tenant_id FROM public.profiles WHERE id = auth.uid()
            )
        )
    );

-- Public, single-claim verification (verify-evidence-proof) deliberately
-- looks up one leaf at a time by evidence_item_id via the service-role
-- client, not through this policy -- an external auditor holding just an
-- evidence_item_id (a 128-bit UUID, not enumerable) was never a tenant
-- member. Nothing here grants broader public SELECT access to the table.
CREATE POLICY "evidence_merkle_leaves_service_role" ON public.evidence_merkle_leaves
    FOR ALL TO service_role USING (true) WITH CHECK (true);
