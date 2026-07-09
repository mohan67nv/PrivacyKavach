-- Migration: 20260801000000_sprint_8_hot_path_indexes.sql
-- Sprint 8 Story 5: composite indexes for the three query patterns hit
-- hardest under real concurrency. Verified none of these already exist
-- (each table so far only has single-column indexes on tenant_id and on
-- the filtered column separately, or in rights_requests' case, no indexes
-- at all) rather than assumed missing.
--
-- Deliberately plain CREATE INDEX, not CREATE INDEX CONCURRENTLY: the
-- latter cannot run inside a transaction block at all (hard Postgres
-- error, not just a warning), and this project's migration pipeline
-- (.github/workflows/supabase-deploy.yml -> `supabase db push`) wasn't
-- verified to run each migration outside an implicit transaction. If
-- these tables grow large enough that a blocking index build becomes a
-- real concern, re-run these as CONCURRENTLY by hand outside the normal
-- migration flow rather than risk the whole migration failing outright.

-- pii_inventory: tenant-scoped consent-status filtering (e.g. "how many
-- of this tenant's records are still pending consent") is a hot path on
-- every dashboard load and every evaluate-rules call. Real column name is
-- consent_status, not "status" -- the plan's story text says "status,"
-- verified the actual schema before writing this.
CREATE INDEX IF NOT EXISTS idx_pii_inventory_tenant_consent_status
    ON public.pii_inventory(tenant_id, consent_status);

-- consent_logs: tenant-scoped recency queries (dashboard consent history,
-- evidence bundles) are a hot path -- and this exact (tenant_id,
-- created_at DESC) shape also directly speeds up
-- compute_consent_hash_chain()'s per-insert lock-acquisition query
-- (SELECT log_hash_sha256 ... WHERE tenant_id = NEW.tenant_id ORDER BY
-- created_at DESC ... FOR UPDATE LIMIT 1, from
-- 20260708204000_consent_hash_trigger.sql), which runs on every single
-- consent_logs insert.
CREATE INDEX IF NOT EXISTS idx_consent_logs_tenant_created_at
    ON public.consent_logs(tenant_id, created_at DESC);

-- rights_requests: had zero indexes of any kind before this. Partial
-- index (excludes completed/rejected, not just overdue -- both
-- check-sla-deadlines' "find newly-overdue" query and copilot-query's
-- "show pending/verified/in_progress/overdue" query benefit from the
-- same predicate) on the exact (tenant_id, due_at) shape
-- check-sla-deadlines filters on.
CREATE INDEX IF NOT EXISTS idx_rights_requests_tenant_due_at
    ON public.rights_requests(tenant_id, due_at)
    WHERE status NOT IN ('completed', 'rejected');
