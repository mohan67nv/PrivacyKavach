-- Migration: 20260730000000_sprint_5_copilot_query_cache.sql
-- Sprint 5 Story 4: copilot-query had no caching -- every question, even a
-- byte-for-byte repeat, re-hit the LLM. Cache keyed on (tenant_id, intent,
-- normalized question hash) so repeated queries are served without a new
-- LLM call, and cache entries expire rather than being trusted forever
-- (compliance data changes; a cached answer from an hour ago may no longer
-- be accurate).

CREATE TABLE IF NOT EXISTS public.copilot_query_cache (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    question_hash TEXT NOT NULL,
    intent TEXT NOT NULL,
    answer TEXT NOT NULL,
    context_used JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE UNIQUE INDEX idx_copilot_query_cache_lookup ON public.copilot_query_cache(tenant_id, question_hash);
CREATE INDEX idx_copilot_query_cache_expiry ON public.copilot_query_cache(expires_at);

ALTER TABLE public.copilot_query_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant members view own cached answers" ON public.copilot_query_cache
    FOR SELECT USING (
        tenant_id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid())
    );

CREATE POLICY "Service role manages copilot cache" ON public.copilot_query_cache
    FOR ALL TO service_role USING (true) WITH CHECK (true);
