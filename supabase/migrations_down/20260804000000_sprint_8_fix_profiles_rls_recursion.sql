-- Down-migration for supabase/migrations/20260804000000_sprint_8_fix_profiles_rls_recursion.sql
--
-- Deliberate no-op, same reasoning as this directory's other RLS-fix
-- migrations: this migration only replaced broken (infinitely
-- recursive, or permission-denied) policies with correct ones. There is
-- no earlier working state to roll back to -- the "previous state" was
-- every query against these policies erroring outright. Reverting would
-- mean deliberately reintroducing that breakage on purpose, which is
-- never the correct response to a rollback need here.

SELECT 1; -- no-op, see comment above
