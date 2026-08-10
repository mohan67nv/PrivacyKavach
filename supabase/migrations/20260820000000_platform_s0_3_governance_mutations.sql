-- Migration: S0.3 transactional governance mutations and invalidation events
-- Rollback: DROP FUNCTION IF EXISTS public.mutate_governance(uuid,uuid,text,jsonb);

CREATE OR REPLACE FUNCTION public.mutate_governance(
  p_tenant_id uuid,
  p_actor_id uuid,
  p_action text,
  p_payload jsonb
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
  v_id uuid;
  v_role_id uuid;
  v_permission_ids text[];
  v_result jsonb;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = p_actor_id AND tenant_id = p_tenant_id
  ) THEN
    RAISE EXCEPTION 'Actor does not belong to tenant' USING ERRCODE = 'insufficient_privilege';
  END IF;

  CASE p_action
    WHEN 'upsert_permission_set' THEN
      v_id := NULLIF(p_payload->>'id', '')::uuid;
      v_permission_ids := ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_payload->'permission_ids', '[]'::jsonb)));
      IF COALESCE(btrim(p_payload->>'name'), '') = '' OR cardinality(v_permission_ids) = 0 THEN
        RAISE EXCEPTION 'Permission set name and permissions are required';
      END IF;
      IF v_id IS NULL THEN
        INSERT INTO public.permission_sets(tenant_id, name, permission_ids, created_by)
        VALUES (p_tenant_id, btrim(p_payload->>'name'), v_permission_ids, p_actor_id)
        RETURNING id INTO v_id;
      ELSE
        UPDATE public.permission_sets
        SET name = btrim(p_payload->>'name'), permission_ids = v_permission_ids,
            revision = revision + 1, updated_at = now()
        WHERE id = v_id AND tenant_id = p_tenant_id;
        IF NOT FOUND THEN RAISE EXCEPTION 'Permission set not found'; END IF;
        UPDATE public.custom_roles r SET revision = revision + 1, updated_at = now()
        WHERE tenant_id = p_tenant_id AND EXISTS (
          SELECT 1 FROM public.role_permission_sets link
          WHERE link.role_id = r.id AND link.permission_set_id = v_id
        );
      END IF;
      v_result := jsonb_build_object('id', v_id);

    WHEN 'upsert_role' THEN
      v_id := NULLIF(p_payload->>'id', '')::uuid;
      IF COALESCE(btrim(p_payload->>'name'), '') = '' THEN RAISE EXCEPTION 'Role name is required'; END IF;
      IF v_id IS NULL THEN
        INSERT INTO public.custom_roles(tenant_id, name, created_by)
        VALUES (p_tenant_id, btrim(p_payload->>'name'), p_actor_id) RETURNING id INTO v_id;
      ELSE
        UPDATE public.custom_roles SET name = btrim(p_payload->>'name'), revision = revision + 1, updated_at = now()
        WHERE id = v_id AND tenant_id = p_tenant_id;
        IF NOT FOUND THEN RAISE EXCEPTION 'Role not found'; END IF;
      END IF;
      v_result := jsonb_build_object('id', v_id);

    WHEN 'set_role_permission_sets' THEN
      v_role_id := (p_payload->>'role_id')::uuid;
      IF NOT EXISTS (SELECT 1 FROM public.custom_roles WHERE id = v_role_id AND tenant_id = p_tenant_id) THEN
        RAISE EXCEPTION 'Role not found';
      END IF;
      IF EXISTS (
        SELECT 1 FROM jsonb_array_elements_text(COALESCE(p_payload->'permission_set_ids', '[]'::jsonb)) requested(id)
        WHERE NOT EXISTS (
          SELECT 1 FROM public.permission_sets ps WHERE ps.id = requested.id::uuid AND ps.tenant_id = p_tenant_id
        )
      ) THEN RAISE EXCEPTION 'Permission set belongs to another tenant or does not exist'; END IF;
      DELETE FROM public.role_permission_sets WHERE role_id = v_role_id AND tenant_id = p_tenant_id;
      INSERT INTO public.role_permission_sets(role_id, permission_set_id, tenant_id)
      SELECT v_role_id, value::text::uuid, p_tenant_id
      FROM jsonb_array_elements(COALESCE(p_payload->'permission_set_ids', '[]'::jsonb));
      UPDATE public.custom_roles SET revision = revision + 1, updated_at = now()
      WHERE id = v_role_id AND tenant_id = p_tenant_id;
      v_result := jsonb_build_object('id', v_role_id);

    WHEN 'assign_role' THEN
      v_role_id := (p_payload->>'role_id')::uuid;
      v_id := (p_payload->>'user_id')::uuid;
      IF NOT EXISTS (SELECT 1 FROM public.custom_roles WHERE id = v_role_id AND tenant_id = p_tenant_id)
         OR NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = v_id AND tenant_id = p_tenant_id) THEN
        RAISE EXCEPTION 'Role or user does not belong to tenant';
      END IF;
      INSERT INTO public.role_assignments(tenant_id, user_id, role_id, assigned_by)
      VALUES (p_tenant_id, v_id, v_role_id, p_actor_id)
      ON CONFLICT (tenant_id, user_id, role_id) DO NOTHING;
      v_result := jsonb_build_object('user_id', v_id, 'role_id', v_role_id);

    WHEN 'remove_role_assignment' THEN
      DELETE FROM public.role_assignments
      WHERE tenant_id = p_tenant_id AND user_id = (p_payload->>'user_id')::uuid
        AND role_id = (p_payload->>'role_id')::uuid;
      v_result := jsonb_build_object('removed', FOUND);

    WHEN 'set_preference' THEN
      IF p_payload->>'layer' = 'platform' THEN RAISE EXCEPTION 'Platform preferences are not tenant mutable'; END IF;
      INSERT INTO public.preference_values(
        tenant_id, layer, subject_id, preference_key, preference_value, locked, updated_by
      ) VALUES (
        p_tenant_id, p_payload->>'layer', p_payload->>'subject_id', p_payload->>'key',
        p_payload->'value', COALESCE((p_payload->>'locked')::boolean, false), p_actor_id
      )
      ON CONFLICT (layer, subject_id, preference_key) DO UPDATE
      SET preference_value = EXCLUDED.preference_value, locked = EXCLUDED.locked,
          revision = public.preference_values.revision + 1, updated_by = p_actor_id, updated_at = now()
      WHERE public.preference_values.tenant_id = p_tenant_id;
      SELECT id INTO v_id FROM public.preference_values
      WHERE tenant_id = p_tenant_id AND layer = p_payload->>'layer'
        AND subject_id = p_payload->>'subject_id' AND preference_key = p_payload->>'key';
      v_result := jsonb_build_object('id', v_id);

    WHEN 'set_capability_override' THEN
      INSERT INTO public.capability_overrides(tenant_id, capability_id, flag_enabled, maturity, updated_by)
      VALUES (p_tenant_id, p_payload->>'capability_id', (p_payload->>'flag_enabled')::boolean,
              NULLIF(p_payload->>'maturity', ''), p_actor_id)
      ON CONFLICT (tenant_id, capability_id) DO UPDATE
      SET flag_enabled = EXCLUDED.flag_enabled, maturity = EXCLUDED.maturity,
          revision = public.capability_overrides.revision + 1, updated_by = p_actor_id, updated_at = now()
      RETURNING id INTO v_id;
      v_result := jsonb_build_object('id', v_id);

    ELSE
      RAISE EXCEPTION 'Unsupported governance action %', p_action;
  END CASE;

  PERFORM platform.emit_event(
    CASE WHEN p_action = 'set_capability_override' THEN 'feature_flag.toggled'
         WHEN p_action IN ('assign_role','remove_role_assignment','set_role_permission_sets') THEN 'membership.changed'
         ELSE 'workspace.template_updated' END,
    jsonb_build_object('action', p_action, 'result', v_result),
    NULL, p_tenant_id, p_actor_id, 'user', 'governance', COALESCE(v_result->>'id', p_action),
    NULL, p_action || ':' || p_tenant_id::text || ':' || md5(p_payload::text), NULL, NULL, NULL, now()
  );

  RETURN v_result;
END $$;

REVOKE ALL ON FUNCTION public.mutate_governance(uuid,uuid,text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mutate_governance(uuid,uuid,text,jsonb) TO service_role;
