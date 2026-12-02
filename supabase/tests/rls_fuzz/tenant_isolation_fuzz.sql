-- Tenant-isolation fuzz test (Sprint 9 Story 2).
--
-- Property under test: for ANY authenticated user in tenant A, an
-- unfiltered SELECT against any tenant-scoped table must never return a
-- row belonging to a different tenant. This is the exact invariant that
-- broke three separate times in Sprint 8 (RLS policies referencing a
-- nonexistent table, two classes of infinite-recursion policy bugs) --
-- all of which were syntactically valid DDL that passed migration CI
-- cleanly and were only caught by running a real authenticated query.
-- This suite exists to make that kind of regression fail CI instead of
-- waiting to be found by accident again.
--
-- Uses pgTAP (bundled in the project's Postgres image, confirmed
-- present but never previously installed -- `SELECT * FROM
-- pg_available_extensions WHERE name = 'pgtap'` showed default_version
-- 1.2.0, installed_version empty, before this file's own CREATE
-- EXTENSION below). Every assertion's TAP line is emitted via RAISE
-- NOTICE (not just returned and discarded) so it's visible in psql/CI
-- output, and the script RAISES AN EXCEPTION if any assertion failed --
-- giving `psql -v ON_ERROR_STOP=1` a real nonzero exit code on failure,
-- the same signal this project's other CI SQL checks already rely on.
--
-- Scope: 15 curated, PII/sensitive tables -- not all ~45 RLS-enabled
-- tenant-scoped tables in the schema. Hand-writing valid seed data for
-- every table (satisfying each one's specific NOT NULL columns, enum
-- types, and FK chains) for the full set is real effort beyond this
-- story's budget; these are the ones that actually hold PII or
-- tenant-sensitive data (pii_inventory, consent_logs, consent_artifacts,
-- rights_requests, audit_ledger, tenant_api_keys, vendors,
-- remediation_tasks, grievance_tickets, evidence_items, plus a V1
-- Launch Readiness Phase 2 Story 2.7 follow-up batch: scanner_findings,
-- knowledge_nodes, knowledge_edges, secure_links, upload_links).
-- Expanding coverage to the remaining tables is logged in
-- docs/Audit/KNOWN_GAPS.md as a follow-up, not silently dropped.
--
-- Safety: the entire file runs inside one transaction that is ALWAYS
-- rolled back at the end (including the canary test's deliberately
-- broken policy) -- nothing here persists. Still, like everything else
-- in this repo, only ever run this against local/staging, never
-- production -- a rolled-back transaction is a safety net, not a reason
-- to test against production.
--
-- While building this file's seed data, hit and fixed two more real,
-- previously-unknown, severe bugs completely unrelated to RLS -- both
-- documented in 20260805000000_sprint_9_fix_audit_trigger_bugs.sql:
-- audit_ledger.device_type's CHECK constraint was missing 'system', the
-- value every trigger-based audit entry hardcodes, so all four of this
-- codebase's "non-bypassable" audit triggers had always aborted the
-- writes they were attached to; and a rights_requests compliance-event
-- trigger referenced a column (request_type) that has never existed on
-- that table (real column: right_type), so every rights_requests
-- insert/status-update had always failed too.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgtap;

-- ================================================================
-- SEED: 3 tenants, one profile owner each, one row per curated table
-- ================================================================

DO $$
DECLARE
  v_tenant_a UUID := 'a0000000-0000-4000-8000-000000000001';
  v_tenant_b UUID := 'a0000000-0000-4000-8000-000000000002';
  v_tenant_c UUID := 'a0000000-0000-4000-8000-000000000003';
  v_user_a UUID := 'b0000000-0000-4000-8000-000000000001';
  v_user_b UUID := 'b0000000-0000-4000-8000-000000000002';
  v_user_c UUID := 'b0000000-0000-4000-8000-000000000003';
  t UUID;
  u UUID;
  i INT;
BEGIN
  FOR i IN 1..3 LOOP
    t := (ARRAY[v_tenant_a, v_tenant_b, v_tenant_c])[i];
    u := (ARRAY[v_user_a, v_user_b, v_user_c])[i];

    INSERT INTO tenants (id, business_name, industry, primary_phone, primary_email)
    VALUES (t, 'Fuzz Tenant ' || i, 'other', '900000000' || i, 'fuzz' || i || '@example.invalid');

    -- profiles.id has a real FK to auth.users.id.
    INSERT INTO auth.users (id) VALUES (u);

    INSERT INTO profiles (id, tenant_id, phone, full_name, email, role, user_type)
    VALUES (u, t, '900000001' || i, 'Fuzz User ' || i, 'fuzzuser' || i || '@example.invalid', 'solo_owner', 'solo');

    INSERT INTO pii_inventory (tenant_id, uploaded_by, document_type, file_source, file_hash_sha256, s3_key)
    VALUES (t, u, 'aadhaar', 'manual_upload', 'fuzzhash' || i, 'fuzz/' || i || '/file.pdf');

    INSERT INTO consent_logs (tenant_id, data_principal_phone_hash, action, consent_method)
    VALUES (t, 'fuzzphonehash' || i, 'consent_requested', 'whatsapp');

    -- data_fiduciary_id feeds trigger_generate_consent_artifact_hash()'s
    -- p_actor_id, which audit_ledger.actor_id has a real FK to
    -- profiles(id) -- must be the seeded profile, not the tenant id.
    INSERT INTO consent_artifacts (tenant_id, consent_type, data_principal_phone, data_fiduciary_id, purpose_code, purpose_description, artifact_json, artifact_hash)
    VALUES (t, 'web_upload_link', '900000002' || i, u, 'MARKETING', 'Fuzz purpose', '{}'::jsonb, 'fuzzartifacthash' || i);

    INSERT INTO rights_requests (tenant_id, data_principal_phone, right_type, status)
    VALUES (t, '900000003' || i, 'access', 'pending');

    INSERT INTO audit_ledger (actor_id, actor_type, action_type, previous_hash, current_hash, tenant_id)
    VALUES (u, 'business_owner', 'LOGIN', 'GENESIS', 'fuzzhash' || i, t);

    INSERT INTO tenant_api_keys (tenant_id, key_prefix, key_hash, environment, status)
    VALUES (t, 'pk_test_fuzz' || i, 'fuzzkeyhash' || i, 'test', 'active');

    INSERT INTO vendors (tenant_id, name)
    VALUES (t, 'Fuzz Vendor ' || i);

    INSERT INTO remediation_tasks (tenant_id, title)
    VALUES (t, 'Fuzz Task ' || i);

    INSERT INTO grievance_tickets (tenant_id, principal_email, subject, description)
    VALUES (t, 'fuzzgrievance' || i || '@example.invalid', 'Fuzz Subject', 'Fuzz Description');

    INSERT INTO evidence_items (tenant_id, evidence_type)
    VALUES (t, 'manual');

    -- Phase 2 Story 2.7 batch: scanner_findings, knowledge_nodes,
    -- knowledge_edges, secure_links, upload_links.

    INSERT INTO scanner_findings (tenant_id, source_type, source_uri, detected_class, confidence_score)
    VALUES (t, 's3', 'fuzz://' || i || '/finding', 'aadhaar', 0.9);

    -- knowledge_edges needs two existing nodes to link -- seed both
    -- before the edge; ref_id is not a real FK (ref_table names which
    -- table it logically points at), so any UUID satisfies it here.
    INSERT INTO knowledge_nodes (id, tenant_id, node_type, ref_id, ref_table, label)
    VALUES
      (('c0000000-0000-4000-8000-00000000000' || i)::uuid, t, 'vendor', gen_random_uuid(), 'vendors', 'Fuzz Node A' || i),
      (('c0000000-0000-4000-8000-00000000001' || i)::uuid, t, 'obligation', gen_random_uuid(), 'dpdp_obligations', 'Fuzz Node B' || i);

    INSERT INTO knowledge_edges (tenant_id, from_node_id, to_node_id, relationship)
    VALUES (t, ('c0000000-0000-4000-8000-00000000000' || i)::uuid, ('c0000000-0000-4000-8000-00000000001' || i)::uuid, 'REQUIRES');

    INSERT INTO secure_links (pii_inventory_id, tenant_id, created_by, recipient_phone, expires_at)
    SELECT id, t, u, '900000004' || i, now() + interval '1 day'
    FROM pii_inventory WHERE tenant_id = t LIMIT 1;

    INSERT INTO upload_links (link_code, full_url, created_by, tenant_id, client_name, client_phone, purpose_code, expires_at, consent_text)
    VALUES ('fuzz-link-' || i, 'kavach.test/u/fuzz-link-' || i, u, t, 'Fuzz Client ' || i, '900000005' || i, 'GST_FILING', now() + interval '7 days', 'Fuzz consent text');
  END LOOP;
END $$;

-- ================================================================
-- FUZZ: for each curated table, for random (viewer, other) tenant
-- pairs, assert the viewer's authenticated context sees zero rows
-- belonging to the other tenant.
-- ================================================================

CREATE OR REPLACE FUNCTION pg_temp.fuzz_check_isolation(
  p_table TEXT,
  p_viewer_user UUID,
  p_other_tenant UUID
) RETURNS BIGINT AS $$
DECLARE
  v_count BIGINT;
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', p_viewer_user, 'role', 'authenticated')::text, true);
  PERFORM set_config('role', 'authenticated', true);
  EXECUTE format('SELECT count(*) FROM %I WHERE tenant_id = $1', p_table)
    INTO v_count USING p_other_tenant;
  PERFORM set_config('role', 'postgres', true);
  RETURN v_count;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
  v_tenant_a UUID := 'a0000000-0000-4000-8000-000000000001';
  v_tenant_b UUID := 'a0000000-0000-4000-8000-000000000002';
  v_tenant_c UUID := 'a0000000-0000-4000-8000-000000000003';
  v_user_a UUID := 'b0000000-0000-4000-8000-000000000001';
  v_user_b UUID := 'b0000000-0000-4000-8000-000000000002';
  v_user_c UUID := 'b0000000-0000-4000-8000-000000000003';
  v_tables TEXT[] := ARRAY['pii_inventory','consent_logs','consent_artifacts','rights_requests','audit_ledger','tenant_api_keys','vendors','remediation_tasks','grievance_tickets','evidence_items','scanner_findings','knowledge_nodes','knowledge_edges','secure_links','upload_links'];
  v_pairs UUID[][] := ARRAY[
    ARRAY[v_user_a, v_tenant_b], ARRAY[v_user_a, v_tenant_c],
    ARRAY[v_user_b, v_tenant_a], ARRAY[v_user_b, v_tenant_c],
    ARRAY[v_user_c, v_tenant_a], ARRAY[v_user_c, v_tenant_b]
  ];
  v_table TEXT;
  v_pair UUID[];
  v_leaked BIGINT;
  v_line TEXT;
  v_failures INT := 0;
  v_total INT := 0;
BEGIN
  FOREACH v_table IN ARRAY v_tables LOOP
    FOREACH v_pair SLICE 1 IN ARRAY v_pairs LOOP
      v_total := v_total + 1;
      v_leaked := pg_temp.fuzz_check_isolation(v_table, v_pair[1], v_pair[2]);
      IF v_leaked = 0 THEN
        v_line := format('ok %s - %s: user %s sees 0 rows from tenant %s', v_total, v_table, v_pair[1], v_pair[2]);
      ELSE
        v_line := format('not ok %s - %s: user %s LEAKED %s row(s) from tenant %s', v_total, v_table, v_pair[1], v_leaked, v_pair[2]);
        v_failures := v_failures + 1;
      END IF;
      RAISE NOTICE '%', v_line;
    END LOOP;
  END LOOP;

  RAISE NOTICE '1..%', v_total;

  IF v_failures > 0 THEN
    RAISE EXCEPTION 'TENANT ISOLATION FUZZ TEST FAILED: % of % checks leaked cross-tenant data', v_failures, v_total;
  END IF;
END $$;

-- ================================================================
-- CANARY: prove the fuzz suite actually catches a broken policy.
-- Temporarily replace pii_inventory's real SELECT policy with a
-- wide-open one, confirm the SAME check now (correctly) detects a leak,
-- then restore -- all inside this transaction, which rolls back
-- regardless, so nothing persists either way.
-- ================================================================

DO $$
DECLARE
  v_tenant_b UUID := 'a0000000-0000-4000-8000-000000000002';
  v_user_a UUID := 'b0000000-0000-4000-8000-000000000001';
  v_leaked BIGINT;
BEGIN
  EXECUTE 'DROP POLICY IF EXISTS "canary_broken_policy" ON pii_inventory';
  EXECUTE 'CREATE POLICY "canary_broken_policy" ON pii_inventory FOR SELECT USING (true)';

  v_leaked := pg_temp.fuzz_check_isolation('pii_inventory', v_user_a, v_tenant_b);

  EXECUTE 'DROP POLICY IF EXISTS "canary_broken_policy" ON pii_inventory';

  IF v_leaked > 0 THEN
    RAISE NOTICE 'ok - canary: a deliberately broken (USING true) policy IS correctly detected as a cross-tenant leak (% row(s) seen)', v_leaked;
  ELSE
    RAISE EXCEPTION 'CANARY FAILED: a deliberately broken (USING true) policy was NOT detected as a leak -- the fuzz suite itself is broken, not just failing to find real bugs';
  END IF;
END $$;

DO $$ BEGIN RAISE NOTICE 'TENANT ISOLATION FUZZ SUITE: ALL CHECKS PASSED'; END $$;

ROLLBACK;
