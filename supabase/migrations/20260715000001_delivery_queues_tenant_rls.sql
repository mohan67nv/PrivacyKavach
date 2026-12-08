-- Sprint 8 fix: both policies referenced a nonexistent public.users
-- table (real table is public.profiles) -- neither policy was ever
-- actually created on any environment that stops on the first
-- migration error (verified by replaying every migration from scratch
-- against a clean local Postgres instance). See
-- 20260802000001_sprint_8_fix_public_users_rls_bugs.sql for the
-- production remediation.

-- Allow users to view their own tenant's delivery queues
CREATE POLICY "delivery_queues_tenant_select" ON public.delivery_queues
FOR SELECT USING (
  tenant_id IN (
    SELECT tenant_id FROM public.profiles WHERE id = auth.uid()
  )
);

-- Allow users to replay (update status) their own tenant's delivery queues
CREATE POLICY "delivery_queues_tenant_update" ON public.delivery_queues
FOR UPDATE USING (
  tenant_id IN (
    SELECT tenant_id FROM public.profiles WHERE id = auth.uid()
  )
) WITH CHECK (
  tenant_id IN (
    SELECT tenant_id FROM public.profiles WHERE id = auth.uid()
  )
);
