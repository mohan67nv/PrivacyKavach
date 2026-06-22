-- Migration: 20260802000000_sprint_8_fix_remediation_tasks_rls.sql
-- Fixes wherever 20260714000000_sprint_8_remediation_tasks.sql already
-- ran with its bug intact: "Users can view/update tasks in their tenant"
-- referenced a nonexistent public.users table, so those two policies
-- were never actually created on any environment that continues past a
-- migration error -- leaving remediation_tasks' only real policy as a
-- FOR ALL USING(true) with no TO service_role restriction, open to every
-- role. Idempotent (DROP POLICY IF EXISTS + recreate) so this is safe to
-- run whether or not the original statements silently succeeded, failed,
-- or partially applied.

DROP POLICY IF EXISTS "Users can view tasks in their tenant" ON public.remediation_tasks;
CREATE POLICY "Users can view tasks in their tenant" ON public.remediation_tasks
    FOR SELECT USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

DROP POLICY IF EXISTS "Users can update tasks in their tenant" ON public.remediation_tasks;
CREATE POLICY "Users can update tasks in their tenant" ON public.remediation_tasks
    FOR UPDATE USING (tenant_id = (SELECT tenant_id FROM public.profiles WHERE profiles.id = auth.uid()));

DROP POLICY IF EXISTS "Service role can manage all tasks" ON public.remediation_tasks;
CREATE POLICY "Service role can manage all tasks" ON public.remediation_tasks
    FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Same file also called a nonexistent public.handle_updated_at() for its
-- updated_at trigger (this schema's real, established function is
-- update_updated_at_column(), 001_initial_schema.sql) -- so the trigger
-- itself was likely never created either wherever this already ran.
DROP TRIGGER IF EXISTS handle_remediation_tasks_updated_at ON public.remediation_tasks;
CREATE TRIGGER handle_remediation_tasks_updated_at
    BEFORE UPDATE ON public.remediation_tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
