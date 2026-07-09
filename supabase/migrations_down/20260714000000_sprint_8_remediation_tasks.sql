-- Down-migration for supabase/migrations/20260714000000_sprint_8_remediation_tasks.sql
-- Drops everything the up-migration created, in dependency order.
-- Also drops the trg_on_task_resolution trigger + trg_task_resolved_event
-- function defined later in the same up-migration file.

DROP TRIGGER IF EXISTS trg_on_task_resolution ON public.remediation_tasks;
DROP FUNCTION IF EXISTS public.trg_task_resolved_event();

DROP TRIGGER IF EXISTS handle_remediation_tasks_updated_at ON public.remediation_tasks;

-- CASCADE drops the table's RLS policies along with it.
DROP TABLE IF EXISTS public.remediation_tasks CASCADE;

DROP TYPE IF EXISTS remediation_status;
DROP TYPE IF EXISTS remediation_priority;
