-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 011
-- Mobile Vault RLS Policies
-- ================================================================================
-- Description: Grants Data Principals secure read-only access to their own
-- vaulted documents in the pii_inventory via their authenticated phone number.

-- Sprint 8 fix: this originally read `SELECT phone FROM auth.users WHERE
-- id = auth.uid()` -- auth.users is Supabase Auth's own schema table,
-- which the authenticated/anon roles this policy runs as are never
-- granted direct SELECT access to (a standard Supabase platform
-- convention, not something this project configures) -- so this policy
-- has always failed with "permission denied for table users" whenever
-- Postgres evaluates it, meaning every SELECT on pii_inventory as an
-- authenticated user has always errored outright, on every environment.
-- Found for real: k6 load-test scripts written for Sprint 8 Story 1 hit
-- this on their first pii_inventory query against a clean local Supabase
-- replay. public.profiles already mirrors phone for every user (see
-- 001_initial_schema.sql) and is the table this codebase actually reads
-- for user data everywhere else -- used here instead of auth.users.
CREATE POLICY "data_principal_vault_access" ON pii_inventory
FOR SELECT
USING (
  data_principal_phone = (
    SELECT phone FROM public.profiles WHERE id = auth.uid()
  )
);
