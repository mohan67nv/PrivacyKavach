-- S0.4 organization/workspace tenancy and first-table migration verification.
BEGIN;

DO $$
DECLARE
  v_tenant_a uuid := 'a4000000-0000-4000-8000-000000000001';
  v_tenant_b uuid := 'a4000000-0000-4000-8000-000000000002';
  v_user_a uuid := 'b4000000-0000-4000-8000-000000000001';
  v_user_b uuid := 'b4000000-0000-4000-8000-000000000002';
  v_workspace_a uuid;
  v_consent_a uuid := 'c4000000-0000-4000-8000-000000000001';
  v_consent_b uuid := 'c4000000-0000-4000-8000-000000000002';
  v_workspace_b uuid;
  v_role_id uuid;
  v_result jsonb;
  v_metrics jsonb;
BEGIN
  INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, created_at, updated_at)
  VALUES
    (v_user_a, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      's04-a@example.test', crypt('test-only', gen_salt('bf')), now(), now()),
    (v_user_b, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      's04-b@example.test', crypt('test-only', gen_salt('bf')), now(), now());

  INSERT INTO public.tenants(id, business_name, industry, primary_phone, primary_email)
  VALUES
    (v_tenant_a, 'S0.4 Tenant A', 'other', '9400000001', 's04-a@example.test'),
    (v_tenant_b, 'S0.4 Tenant B', 'other', '9400000002', 's04-b@example.test');

  INSERT INTO public.profiles(id, tenant_id, phone, email, role)
  VALUES
    (v_user_a, v_tenant_a, '9400000001', 's04-a@example.test', 'enterprise_owner'),
    (v_user_b, v_tenant_b, '9400000002', 's04-b@example.test', 'enterprise_owner');

  v_workspace_a := platform.default_workspace_id(v_tenant_a);
  v_workspace_b := platform.default_workspace_id(v_tenant_b);

  IF NOT EXISTS (
    SELECT 1 FROM public.organizations WHERE id = v_tenant_a AND legacy_tenant_id = v_tenant_a
  ) OR NOT EXISTS (
    SELECT 1 FROM public.workspaces
    WHERE id = v_workspace_a AND organization_id = v_tenant_a AND legacy_tenant_id = v_tenant_a AND is_default
  ) THEN
    RAISE EXCEPTION 'tenant did not deterministically create organization/default workspace';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.memberships
    WHERE workspace_id = v_workspace_a AND user_id = v_user_a AND status = 'active'
  ) THEN
    RAISE EXCEPTION 'profile did not create active workspace membership';
  END IF;

  INSERT INTO public.consent_artifacts(
    id, consent_type, data_principal_phone, data_fiduciary_id, tenant_id,
    purpose_code, purpose_description, artifact_json, artifact_hash
  ) VALUES
    (v_consent_a, 'web_upload_link', '9400000011', v_user_a, v_tenant_a, 'S04', 'S0.4 A', '{}'::jsonb, 's04-a'),
    (v_consent_b, 'web_upload_link', '9400000012', v_user_b, v_tenant_b, 'S04', 'S0.4 B', '{}'::jsonb, 's04-b');

  IF (SELECT workspace_id FROM public.consent_artifacts WHERE id = v_consent_a) <> v_workspace_a THEN
    RAISE EXCEPTION 'legacy consent insert did not dual-write workspace_id';
  END IF;

  v_metrics := platform.consent_artifacts_integrity();
  IF NOT (v_metrics->>'passed')::boolean
     OR (v_metrics->>'missing_workspace_count')::bigint <> 0
     OR (v_metrics->>'mismatched_scope_count')::bigint <> 0
     OR v_metrics->>'legacy_checksum' <> v_metrics->>'workspace_checksum' THEN
    RAISE EXCEPTION 'consent integrity gate failed: %', v_metrics;
  END IF;

  BEGIN
    UPDATE public.consent_artifacts SET workspace_id = v_workspace_b WHERE id = v_consent_a;
    RAISE EXCEPTION 'mismatched tenant/workspace pair unexpectedly succeeded';
  EXCEPTION WHEN check_violation THEN
    NULL;
  END;

  SELECT public.mutate_workspace_governance(
    v_workspace_a, v_user_a, 'upsert_role', '{"name":"Workspace Auditor"}'::jsonb
  ) INTO v_result;
  v_role_id := (v_result->>'id')::uuid;
  IF NOT EXISTS (
    SELECT 1 FROM public.roles
    WHERE id = v_role_id AND workspace_id = v_workspace_a AND kind = 'custom'
  ) THEN
    RAISE EXCEPTION 'custom role did not dual-write to canonical roles';
  END IF;

  PERFORM public.mutate_workspace_governance(
    v_workspace_a,
    v_user_a,
    'assign_role',
    jsonb_build_object('role_id', v_role_id, 'user_id', v_user_a)
  );
  IF NOT EXISTS (
    SELECT 1
    FROM public.membership_role_assignments assignment
    JOIN public.memberships membership ON membership.id = assignment.membership_id
    WHERE assignment.role_id = v_role_id
      AND assignment.workspace_id = v_workspace_a
      AND membership.user_id = v_user_a
  ) THEN
    RAISE EXCEPTION 'role assignment did not dual-write to canonical membership assignment';
  END IF;

  BEGIN
    PERFORM public.mutate_workspace_governance(
      v_workspace_b, v_user_a, 'upsert_role', '{"name":"Cross Workspace"}'::jsonb
    );
    RAISE EXCEPTION 'cross-workspace governance mutation unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  IF NOT EXISTS (
    SELECT 1 FROM platform.migration_checkpoints
    WHERE migration_id = 's0.4-consent-artifacts-workspace'
      AND entity = 'public.consent_artifacts'
      AND phase = 'verified'
      AND status = 'completed'
  ) THEN
    RAISE EXCEPTION 'verified migration checkpoint missing';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION pg_temp.assert_consent_shadow_equivalence(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  v_tenant_id uuid;
  v_actual bigint;
  v_legacy bigint;
BEGIN
  SELECT tenant_id INTO v_tenant_id FROM public.profiles WHERE id = p_user_id;
  SELECT count(*) INTO v_legacy
  FROM public.consent_artifacts
  WHERE tenant_id = v_tenant_id AND purpose_code = 'S04';

  PERFORM set_config(
    'request.jwt.claims',
    json_build_object('sub', p_user_id, 'role', 'authenticated')::text,
    true
  );
  PERFORM set_config('request.jwt.claim.sub', p_user_id::text, true);
  PERFORM set_config('role', 'authenticated', true);
  EXECUTE 'SELECT count(*) FROM public.consent_artifacts WHERE purpose_code = $1'
    INTO v_actual USING 'S04';
  PERFORM set_config('role', 'postgres', true);

  IF v_actual <> 1 OR v_actual <> v_legacy THEN
    RAISE EXCEPTION 'workspace RLS shadow read diverged: actual %, legacy %', v_actual, v_legacy;
  END IF;
EXCEPTION WHEN OTHERS THEN
  PERFORM set_config('role', 'postgres', true);
  RAISE;
END;
$$;

SELECT pg_temp.assert_consent_shadow_equivalence('b4000000-0000-4000-8000-000000000001');
ROLLBACK;
