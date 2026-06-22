-- Migration: 20260714000000_sprint_8_remediation_tasks.sql

CREATE TYPE remediation_priority AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE remediation_status AS ENUM ('open', 'resolved');

CREATE TABLE IF NOT EXISTS public.remediation_tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    priority remediation_priority NOT NULL DEFAULT 'medium',
    status remediation_status NOT NULL DEFAULT 'open',
    assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    due_date TIMESTAMP WITH TIME ZONE,
    linked_violation_code TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS
--
-- Sprint 8 fix: the two tenant-scoped policies below referenced
-- "public.users", a table that has never existed in this schema (the real
-- user table is public.profiles) -- both CREATE POLICY statements have
-- always failed on any environment that stops on the first migration
-- error (verified by replaying every migration from scratch against a
-- clean local Postgres instance). That left this table's only actual
-- policy as "Service role can manage all tasks" FOR ALL USING(true) with
-- no `TO service_role` clause -- the exact wide-open-to-every-role
-- pattern already fixed on 11 other tables in
-- 20260723000000_sprint_1_rls_service_role_scoping.sql, just missed here
-- since this specific breakage wasn't known then. Fixed both issues; see
-- 20260802000000_sprint_8_fix_remediation_tasks_rls.sql for the
-- production remediation (this file's history can't retroactively grant
-- policies that silently failed to create wherever this already ran).
ALTER TABLE public.remediation_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view tasks in their tenant" ON public.remediation_tasks
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Users can update tasks in their tenant" ON public.remediation_tasks
    FOR UPDATE USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

CREATE POLICY "Service role can manage all tasks" ON public.remediation_tasks
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Updated_at trigger. update_updated_at_column() is this codebase's real,
-- already-defined trigger function (001_initial_schema.sql, reused by 4
-- other tables) -- this line originally called public.handle_updated_at(),
-- a function that has never existed anywhere in this schema, which is
-- why this migration failed here on a from-scratch replay.
CREATE TRIGGER handle_remediation_tasks_updated_at
    BEFORE UPDATE ON public.remediation_tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Webhook trigger on resolution to invoke Edge Function
-- Since pg_net is required to invoke edge functions directly from a trigger, 
-- we will just invoke pg_net.http_post for the compute-compliance-score function.
-- (Assuming pg_net is available or we will rely on Edge Function to compute score).
-- If pg_net is not configured, we'll write a simple trigger to log a compliance_event 
-- and the Dashboard can refresh the score on its own.
-- Let's use the event_writer logic for now to record that a task was resolved,
-- because invoking an edge function securely from trigger requires knowing the ANON key.

CREATE OR REPLACE FUNCTION public.trg_task_resolved_event()
RETURNS trigger AS $$
BEGIN
    IF NEW.status = 'resolved' AND OLD.status != 'resolved' THEN
        INSERT INTO public.compliance_events (
            tenant_id, 
            event_type, 
            subject_type, 
            subject_id, 
            actor_id, 
            actor_role, 
            payload
        ) VALUES (
            NEW.tenant_id,
            'REMEDIATION_RESOLVED',
            'REMEDIATION_TASK',
            NEW.id,
            auth.uid(),
            'system',
            jsonb_build_object('title', NEW.title, 'violation_code', NEW.linked_violation_code)
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_on_task_resolution
    AFTER UPDATE ON public.remediation_tasks
    FOR EACH ROW
    EXECUTE FUNCTION public.trg_task_resolved_event();
