-- Down-migration for supabase/migrations/20260715000000_sprint_9_vendors_processing.sql
-- Drops everything the up-migration created, in dependency order.
--
-- processing_activities.vendor_id has a real FK to vendors(id), so
-- processing_activities is dropped first. See migrations_down/README.md
-- for the note on knowledge_nodes/knowledge_edges (a later migration) not
-- having a real FK to either table, and on sync_vendor_graph/sync_pa_graph
-- (defined on these tables by a later migration) being dropped along with
-- the tables as an expected side effect, not a bug.

DROP TRIGGER IF EXISTS set_vendor_next_review ON public.vendors;
DROP FUNCTION IF EXISTS public.trg_vendor_calculate_next_review();

DROP TRIGGER IF EXISTS handle_processing_activities_updated_at ON public.processing_activities;
DROP TRIGGER IF EXISTS handle_vendors_updated_at ON public.vendors;

-- CASCADE drops each table's RLS policies (and, for vendors, the later
-- sync_vendor_graph trigger if it exists) along with it.
DROP TABLE IF EXISTS public.processing_activities CASCADE;
DROP TABLE IF EXISTS public.vendors CASCADE;
