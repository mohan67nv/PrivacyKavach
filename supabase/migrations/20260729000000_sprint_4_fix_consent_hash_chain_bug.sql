-- Migration: 20260729000000_sprint_4_fix_consent_hash_chain_bug.sql
-- Sprint 4 groundwork: consent_logs has had TWO BEFORE INSERT triggers
-- computing log_hash_sha256 since 20260708204000_consent_hash_trigger.sql
-- was added without dropping the original from 003_functions.sql:
--   - consent_log_hash_chain -> compute_consent_hash_chain() (per-tenant
--     SELECT ... FOR UPDATE locking, server-generated timestamp)
--   - consent_log_hash_trigger -> generate_consent_log_hash() (no locking,
--     the older/weaker implementation)
-- Postgres fires BEFORE triggers in name order: 'consent_log_hash_chain'
-- sorts before 'consent_log_hash_trigger', so the newer, concurrency-safe
-- hash was being silently computed and then overwritten by the older one
-- on every single insert. About to build the Consent SDK's write path on
-- top of this table, so fixing it now rather than inheriting the bug.

DROP TRIGGER IF EXISTS consent_log_hash_trigger ON public.consent_logs;
DROP FUNCTION IF EXISTS public.generate_consent_log_hash();
