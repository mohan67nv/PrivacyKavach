-- S0.3 capability/RBAC/preference persistence verification.
BEGIN;

DO $$
DECLARE
  table_name text;
  policy_roles name[];
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'capability_overrides','permission_sets','custom_roles','role_permission_sets',
    'role_assignments','preference_values','authorization_audit_events'
  ] LOOP
    IF to_regclass('public.' || table_name) IS NULL THEN
      RAISE EXCEPTION 'missing S0.3 table %', table_name;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_class WHERE oid = ('public.' || table_name)::regclass AND relrowsecurity) THEN
      RAISE EXCEPTION 'RLS disabled on %', table_name;
    END IF;
    SELECT roles INTO policy_roles FROM pg_policies
      WHERE schemaname = 'public' AND tablename = table_name
        AND policyname = table_name || '_service_role';
    IF policy_roles IS NULL OR NOT (policy_roles @> ARRAY['service_role']::name[]) THEN
      RAISE EXCEPTION 'service policy incorrectly scoped on %', table_name;
    END IF;
  END LOOP;
END $$;

DO $$
DECLARE
  tenant uuid := gen_random_uuid();
  other_tenant uuid := gen_random_uuid();
  owner_id uuid := gen_random_uuid();
  other_owner_id uuid := gen_random_uuid();
  role_id uuid;
  set_id uuid;
  mutation_result jsonb;
  role_revision bigint;
BEGIN
  INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, created_at, updated_at)
  VALUES (owner_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
          's03-owner@example.test', crypt('test-only', gen_salt('bf')), now(), now());
  INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, created_at, updated_at)
  VALUES (other_owner_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
          's03-other@example.test', crypt('test-only', gen_salt('bf')), now(), now());
  INSERT INTO public.tenants(id, business_name, industry, primary_phone, primary_email)
  VALUES (tenant, 'S0.3 Test', 'other', '9000000000', 's03@example.test');
  INSERT INTO public.tenants(id, business_name, industry, primary_phone, primary_email)
  VALUES (other_tenant, 'S0.3 Other', 'other', '9000000001', 's03-other@example.test');
  INSERT INTO public.profiles(id, tenant_id, phone, email, role)
  VALUES (owner_id, tenant, '9000000000', 's03-owner@example.test', 'enterprise_owner'),
         (other_owner_id, other_tenant, '9000000001', 's03-other@example.test', 'enterprise_owner');

  INSERT INTO public.permission_sets(tenant_id, name, permission_ids, created_by)
  VALUES (tenant, 'Auditor', ARRAY['reports.view','audit.export'], owner_id) RETURNING id INTO set_id;
  INSERT INTO public.custom_roles(tenant_id, name, created_by)
  VALUES (tenant, 'Custom Auditor', owner_id) RETURNING id INTO role_id;
  INSERT INTO public.role_permission_sets(role_id, permission_set_id, tenant_id) VALUES (role_id, set_id, tenant);
  INSERT INTO public.role_assignments(tenant_id, user_id, role_id, assigned_by) VALUES (tenant, owner_id, role_id, owner_id);
  INSERT INTO public.preference_values(tenant_id, layer, subject_id, preference_key, preference_value, locked, updated_by)
  VALUES (tenant, 'organization', tenant::text, 'theme', '"dark"'::jsonb, true, owner_id);
  INSERT INTO public.capability_overrides(tenant_id, capability_id, flag_enabled, maturity, updated_by)
  VALUES (tenant, 'audit', true, 'READY', owner_id);
  INSERT INTO public.authorization_audit_events(tenant_id, actor_id, capability_id, permission_id, allowed, denied_by, authorization_revision)
  VALUES (tenant, owner_id, 'audit', 'audit.export', true, '{}', 'test:1');

  IF (SELECT count(*) FROM public.role_assignments WHERE tenant_id = tenant) <> 1 THEN
    RAISE EXCEPTION 'role assignment persistence failed';
  END IF;

  SELECT public.mutate_governance(tenant, owner_id, 'upsert_permission_set', jsonb_build_object(
    'id', set_id, 'name', 'Auditor v2', 'permission_ids', jsonb_build_array('reports.view','audit.export','evidence.generate')
  )) INTO mutation_result;
  SELECT revision INTO role_revision FROM public.custom_roles WHERE id = role_id;
  IF role_revision <> 2 THEN RAISE EXCEPTION 'permission-set change did not invalidate role revision'; END IF;

  SELECT public.mutate_governance(tenant, owner_id, 'set_capability_override', jsonb_build_object(
    'capability_id', 'audit', 'flag_enabled', false, 'maturity', 'READY'
  )) INTO mutation_result;
  IF NOT EXISTS (SELECT 1 FROM platform.outbox WHERE org_id = tenant AND type = 'feature_flag.toggled') THEN
    RAISE EXCEPTION 'capability mutation did not atomically emit invalidation event';
  END IF;

  BEGIN
    PERFORM public.mutate_governance(tenant, other_owner_id, 'upsert_role', '{"name":"Cross tenant"}'::jsonb);
    RAISE EXCEPTION 'cross-tenant actor mutation unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END $$;

ROLLBACK;
