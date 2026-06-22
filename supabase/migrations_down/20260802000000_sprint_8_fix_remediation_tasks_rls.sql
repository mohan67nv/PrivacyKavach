-- Down-migration for supabase/migrations/20260802000000_sprint_8_fix_remediation_tasks_rls.sql
--
-- Deliberate no-op. The up-migration only replaced broken RLS policies
-- (which referenced a nonexistent public.users table and so were never
-- actually created) and a broken trigger (which called a nonexistent
-- function and so was never actually created) with correct ones -- it
-- did not create any object that didn't already exist in some intended
-- form. There is no earlier working state to roll back to: the only
-- "previous state" was the same policies silently missing, or a wide-
-- open service-role policy with no TO service_role restriction. Reverting
-- this migration would mean deliberately reintroducing that RLS gap on
-- purpose, which is never the correct response to a rollback need for
-- this table. If remediation_tasks itself needs to be rolled back, use
-- migrations_down/20260714000000_sprint_8_remediation_tasks.sql instead.

SELECT 1; -- no-op, see comment above
