-- Down-migration for supabase/migrations/20260721000000_sprint_18_scanner_findings.sql
-- Drops everything the up-migration created, in dependency order.

DROP TRIGGER IF EXISTS trg_on_finding_review ON public.scanner_findings;
DROP FUNCTION IF EXISTS public.trg_scanner_finding_reviewed();

DROP TRIGGER IF EXISTS handle_scanner_findings_updated_at ON public.scanner_findings;

-- CASCADE drops the table's RLS policies along with it.
DROP TABLE IF EXISTS public.scanner_findings CASCADE;
