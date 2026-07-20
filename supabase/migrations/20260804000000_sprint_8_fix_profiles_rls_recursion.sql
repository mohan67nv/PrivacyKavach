-- Migration: 20260804000000_sprint_8_fix_profiles_rls_recursion.sql
--
-- Production remediation for a severe, previously-unknown bug in
-- 002_rls_policies.sql, found for real (not theoretical): k6 load-test
-- scripts written for Sprint 8 Story 1 hit
-- "infinite recursion detected in policy for relation \"profiles\""
-- on their very first authenticated PostgREST call against a clean
-- local Supabase replay -- meaning this has always broken every query
-- that hits it, on every environment, since profiles' RLS was first
-- enabled.
--
-- Two distinct recursion sources, both from the same antipattern (a
-- raw `SELECT ... FROM profiles WHERE id = auth.uid()` subquery inside
-- a USING clause, instead of the existing get_user_tenant_id()/
-- get_user_role() SECURITY DEFINER helpers, which don't re-trigger RLS
-- since they run with their owner's privileges):
--
-- 1. Direct self-reference: "Users view tenant profiles" and "Owners
--    update staff profiles" are policies ON profiles that queried
--    profiles again directly.
-- 2. Cross-table cycle: profiles' "CAs view partner profiles" policy
--    queries ca_partnerships; ca_partnerships' "Owners view tenant
--    partnerships" policy queried profiles right back with the same raw
--    subquery -- so querying profiles could recurse through
--    ca_partnerships and back into profiles.
--
-- Idempotent (DROP POLICY IF EXISTS + recreate).

DROP POLICY IF EXISTS "Users view tenant profiles" ON profiles;
CREATE POLICY "Users view tenant profiles" ON profiles FOR SELECT
USING (
    tenant_id = get_user_tenant_id()
);

DROP POLICY IF EXISTS "Owners update staff profiles" ON profiles;
CREATE POLICY "Owners update staff profiles" ON profiles FOR UPDATE
USING (
    tenant_id = get_user_tenant_id()
    AND get_user_role() IN ('enterprise_owner', 'enterprise_manager')
);

DROP POLICY IF EXISTS "Owners view tenant partnerships" ON ca_partnerships;
CREATE POLICY "Owners view tenant partnerships" ON ca_partnerships FOR SELECT
USING (
    client_tenant_id = get_user_tenant_id()
    AND get_user_role() IN ('enterprise_owner', 'solo_owner')
);

-- Separate, unrelated bug hit by the same k6 testing pass (not a
-- recursion issue -- a permission one): pii_inventory's
-- data_principal_vault_access policy read `SELECT phone FROM auth.users
-- WHERE id = auth.uid()`. auth.users is Supabase Auth's own schema
-- table; the authenticated/anon roles this policy runs as are never
-- granted direct SELECT on it (a standard Supabase platform convention),
-- so this has always failed with "permission denied for table users"
-- whenever evaluated -- every SELECT on pii_inventory as an
-- authenticated user has always errored outright. Fixed by reading
-- public.profiles.phone instead, which mirrors the same data and is
-- what every other policy in this codebase reads for user data.
DROP POLICY IF EXISTS "data_principal_vault_access" ON pii_inventory;
CREATE POLICY "data_principal_vault_access" ON pii_inventory
FOR SELECT
USING (
  data_principal_phone = (
    SELECT phone FROM public.profiles WHERE id = auth.uid()
  )
);
