-- Restores the standard Supabase role grants (anon/authenticated/
-- service_role) that a real Supabase project (hosted or `supabase
-- start`) sets up automatically, outside of any migration. A raw psql
-- replay of supabase/migrations/*.sql against a clean/local Postgres
-- instance -- e.g. after `DROP SCHEMA public CASCADE`, or when
-- reproducing CI's migration-chain test locally -- does NOT include
-- these grants, because nothing in the migration chain defines them.
-- Without this, every PostgREST query as anon/authenticated fails with
-- "permission denied", regardless of whether RLS policies are correct
-- (the grant is what makes a table reachable at all; RLS narrows what a
-- granted role can then see).
--
-- Run this ONCE after a from-scratch migration replay, before running
-- any test/query as the anon or authenticated role (e.g.
-- supabase/tests/rls_fuzz/tenant_isolation_fuzz.sql). Deliberately not
-- part of the replayable migration chain itself -- see
-- docs/Audit/KNOWN_GAPS.md's "Local Supabase default role grants" entry
-- for why. Idempotent: safe to run more than once, and harmless (a
-- no-op) against a real hosted/`supabase start` project that already
-- has these grants.
--
-- Usage: PGPASSWORD=postgres psql -h localhost -U postgres -d postgres \
--   -v ON_ERROR_STOP=1 -f supabase/scripts/grant_local_dev_roles.sql
--
-- This is also the single source of truth .github/workflows/
-- supabase-migration-tests.yml runs against CI's own disposable
-- Postgres container -- update both together if these ever change.

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
