-- Down-migration for supabase/migrations/20260801000000_sprint_8_hot_path_indexes.sql
-- Drops the 3 composite indexes. No data loss, no dependency ordering
-- concerns -- indexes only.

DROP INDEX IF EXISTS public.idx_pii_inventory_tenant_consent_status;
DROP INDEX IF EXISTS public.idx_consent_logs_tenant_created_at;
DROP INDEX IF EXISTS public.idx_rights_requests_tenant_due_at;
