-- Platform S0.4: organization/workspace tenancy and first live-table migration.
-- Additive only: tenant_id remains available during the dual-write window.

CREATE OR REPLACE FUNCTION platform.default_workspace_id(p_tenant_id uuid)
RETURNS uuid
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
AS $$
  SELECT extensions.uuid_generate_v5(
    '5f78562c-8892-4ec4-84e4-bf5b9a05b81f'::uuid,
    p_tenant_id::text || ':default-workspace'
  );
$$;

CREATE OR REPLACE FUNCTION platform.workspace_role_id(p_workspace_id uuid, p_role_name text)
RETURNS uuid
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
AS $$
  SELECT extensions.uuid_generate_v5(
    'f3a98da2-74fc-45f5-a36e-efb5e6fc6a66'::uuid,
    p_workspace_id::text || ':role:' || lower(p_role_name)
  );
$$;

CREATE TABLE public.organizations (
  id uuid PRIMARY KEY,
  legacy_tenant_id uuid UNIQUE REFERENCES public.tenants(id) ON DELETE RESTRICT,
  name text NOT NULL CHECK (btrim(name) <> ''),
  subscription_plan text NOT NULL DEFAULT 'solo',
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.workspaces (
  id uuid PRIMARY KEY,
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  legacy_tenant_id uuid UNIQUE REFERENCES public.tenants(id) ON DELETE RESTRICT,
  name text NOT NULL CHECK (btrim(name) <> ''),
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9][a-z0-9-]{0,62}$'),
  is_default boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('creating', 'active', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (organization_id, slug)
);

CREATE UNIQUE INDEX workspaces_one_default_per_organization
  ON public.workspaces(organization_id) WHERE is_default;

CREATE TABLE public.memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('invited', 'active', 'suspended', 'removed')),
  legacy_role text,
  joined_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, user_id)
);

CREATE TABLE public.groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (btrim(name) <> ''),
  kind text NOT NULL DEFAULT 'team' CHECK (kind IN ('department', 'team', 'client', 'other')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, name)
);

CREATE TABLE public.roles (
  id uuid PRIMARY KEY,
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  name text NOT NULL CHECK (btrim(name) <> ''),
  kind text NOT NULL CHECK (kind IN ('system', 'custom')),
  legacy_role text,
  legacy_custom_role_id uuid UNIQUE REFERENCES public.custom_roles(id) ON DELETE CASCADE,
  revision bigint NOT NULL DEFAULT 1 CHECK (revision > 0),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, kind, name)
);

CREATE TABLE public.membership_role_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  membership_id uuid NOT NULL REFERENCES public.memberships(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  assigned_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (membership_id, role_id)
);

CREATE INDEX memberships_user_workspace ON public.memberships(user_id, workspace_id) WHERE status = 'active';
CREATE INDEX groups_workspace ON public.groups(workspace_id);
CREATE INDEX roles_workspace ON public.roles(workspace_id);
CREATE INDEX membership_role_assignments_workspace ON public.membership_role_assignments(workspace_id, membership_id);

CREATE OR REPLACE FUNCTION platform.enforce_membership_role_scope()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.memberships membership
    JOIN public.roles role ON role.id = NEW.role_id
    WHERE membership.id = NEW.membership_id
      AND membership.workspace_id = NEW.workspace_id
      AND role.workspace_id = NEW.workspace_id
  ) THEN
    RAISE EXCEPTION 'Membership and role must belong to assignment workspace'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER enforce_membership_role_scope
BEFORE INSERT OR UPDATE OF workspace_id, membership_id, role_id
ON public.membership_role_assignments
FOR EACH ROW EXECUTE FUNCTION platform.enforce_membership_role_scope();

CREATE OR REPLACE FUNCTION platform.ensure_tenant_workspace(p_tenant_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
  v_workspace_id uuid := platform.default_workspace_id(p_tenant_id);
  v_tenant public.tenants%ROWTYPE;
BEGIN
  SELECT * INTO v_tenant FROM public.tenants WHERE id = p_tenant_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Unknown legacy tenant %', p_tenant_id USING ERRCODE = 'foreign_key_violation';
  END IF;

  INSERT INTO public.organizations(id, legacy_tenant_id, name, subscription_plan, status, created_at, updated_at)
  VALUES (
    v_tenant.id,
    v_tenant.id,
    v_tenant.business_name,
    COALESCE(v_tenant.subscription_plan, 'solo'),
    CASE WHEN COALESCE(v_tenant.is_active, true) THEN 'active' ELSE 'suspended' END,
    COALESCE(v_tenant.created_at, now()),
    COALESCE(v_tenant.updated_at, now())
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.workspaces(
    id, organization_id, legacy_tenant_id, name, slug, is_default, status, created_at, updated_at
  ) VALUES (
    v_workspace_id,
    v_tenant.id,
    v_tenant.id,
    v_tenant.business_name,
    'default',
    true,
    'active',
    COALESCE(v_tenant.created_at, now()),
    COALESCE(v_tenant.updated_at, now())
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN v_workspace_id;
END;
$$;

CREATE OR REPLACE FUNCTION platform.sync_legacy_tenant_workspace()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
BEGIN
  PERFORM platform.ensure_tenant_workspace(NEW.id);
  RETURN NEW;
END;
$$;

CREATE TRIGGER sync_legacy_tenant_workspace
AFTER INSERT ON public.tenants
FOR EACH ROW EXECUTE FUNCTION platform.sync_legacy_tenant_workspace();

SELECT platform.ensure_tenant_workspace(id) FROM public.tenants;

CREATE OR REPLACE FUNCTION platform.sync_profile_membership()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
  v_workspace_id uuid;
  v_membership_id uuid;
  v_role_id uuid;
  v_role_name text;
BEGIN
  IF NEW.tenant_id IS NULL THEN
    RETURN NEW;
  END IF;

  v_workspace_id := platform.ensure_tenant_workspace(NEW.tenant_id);
  INSERT INTO public.memberships(workspace_id, user_id, status, legacy_role, joined_at, updated_at)
  VALUES (
    v_workspace_id,
    NEW.id,
    CASE WHEN COALESCE(NEW.is_active, true) THEN 'active' ELSE 'suspended' END,
    NEW.role::text,
    COALESCE(NEW.created_at, now()),
    COALESCE(NEW.updated_at, now())
  )
  ON CONFLICT (workspace_id, user_id) DO UPDATE
  SET status = EXCLUDED.status, legacy_role = EXCLUDED.legacy_role, updated_at = EXCLUDED.updated_at
  RETURNING id INTO v_membership_id;

  v_role_name := initcap(replace(NEW.role::text, '_', ' '));
  v_role_id := platform.workspace_role_id(v_workspace_id, NEW.role::text);
  INSERT INTO public.roles(id, workspace_id, name, kind, legacy_role, revision, created_at, updated_at)
  VALUES (v_role_id, v_workspace_id, v_role_name, 'system', NEW.role::text, 1, now(), now())
  ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, updated_at = now();

  DELETE FROM public.membership_role_assignments assignment
  USING public.roles role
  WHERE assignment.membership_id = v_membership_id
    AND assignment.role_id = role.id
    AND role.kind = 'system'
    AND assignment.role_id <> v_role_id;

  INSERT INTO public.membership_role_assignments(workspace_id, membership_id, role_id, assigned_by)
  VALUES (v_workspace_id, v_membership_id, v_role_id, NEW.id)
  ON CONFLICT (membership_id, role_id) DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER sync_profile_membership
AFTER INSERT OR UPDATE OF tenant_id, role, is_active ON public.profiles
FOR EACH ROW EXECUTE FUNCTION platform.sync_profile_membership();

-- The backfill helper is separated from the row trigger so migration replay can
-- hydrate existing profiles without fabricating trigger records.
CREATE OR REPLACE FUNCTION platform.sync_profile_membership_backfill(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
  v_profile public.profiles%ROWTYPE;
  v_workspace_id uuid;
  v_membership_id uuid;
  v_role_id uuid;
  v_role_name text;
BEGIN
  SELECT * INTO v_profile FROM public.profiles WHERE id = p_user_id;
  IF NOT FOUND OR v_profile.tenant_id IS NULL THEN RETURN; END IF;
  v_workspace_id := platform.ensure_tenant_workspace(v_profile.tenant_id);
  INSERT INTO public.memberships(workspace_id, user_id, status, legacy_role, joined_at, updated_at)
  VALUES (
    v_workspace_id, v_profile.id,
    CASE WHEN COALESCE(v_profile.is_active, true) THEN 'active' ELSE 'suspended' END,
    v_profile.role::text, COALESCE(v_profile.created_at, now()), COALESCE(v_profile.updated_at, now())
  )
  ON CONFLICT (workspace_id, user_id) DO UPDATE
  SET status = EXCLUDED.status, legacy_role = EXCLUDED.legacy_role, updated_at = EXCLUDED.updated_at
  RETURNING id INTO v_membership_id;
  v_role_name := initcap(replace(v_profile.role::text, '_', ' '));
  v_role_id := platform.workspace_role_id(v_workspace_id, v_profile.role::text);
  INSERT INTO public.roles(id, workspace_id, name, kind, legacy_role)
  VALUES (v_role_id, v_workspace_id, v_role_name, 'system', v_profile.role::text)
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.membership_role_assignments(workspace_id, membership_id, role_id, assigned_by)
  VALUES (v_workspace_id, v_membership_id, v_role_id, v_profile.id)
  ON CONFLICT (membership_id, role_id) DO NOTHING;
END;
$$;

SELECT platform.sync_profile_membership_backfill(id) FROM public.profiles WHERE tenant_id IS NOT NULL;

ALTER TABLE public.capability_overrides ADD COLUMN workspace_id uuid REFERENCES public.workspaces(id);
ALTER TABLE public.permission_sets ADD COLUMN workspace_id uuid REFERENCES public.workspaces(id);
ALTER TABLE public.custom_roles ADD COLUMN workspace_id uuid REFERENCES public.workspaces(id);
ALTER TABLE public.role_permission_sets ADD COLUMN workspace_id uuid REFERENCES public.workspaces(id);
ALTER TABLE public.role_assignments ADD COLUMN workspace_id uuid REFERENCES public.workspaces(id);
ALTER TABLE public.preference_values ADD COLUMN workspace_id uuid REFERENCES public.workspaces(id);
ALTER TABLE public.authorization_audit_events
  ADD COLUMN workspace_id uuid REFERENCES public.workspaces(id),
  ADD COLUMN organization_id uuid REFERENCES public.organizations(id);

CREATE OR REPLACE FUNCTION platform.assign_workspace_from_tenant()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
  v_expected uuid;
BEGIN
  IF NEW.tenant_id IS NULL THEN
    IF NEW.workspace_id IS NOT NULL THEN
      RAISE EXCEPTION 'workspace_id requires tenant_id during the compatibility window';
    END IF;
    RETURN NEW;
  END IF;
  v_expected := platform.ensure_tenant_workspace(NEW.tenant_id);
  IF NEW.workspace_id IS NULL THEN
    NEW.workspace_id := v_expected;
  ELSIF NEW.workspace_id <> v_expected THEN
    RAISE EXCEPTION 'workspace_id % does not map to tenant_id %', NEW.workspace_id, NEW.tenant_id
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  v_table text;
BEGIN
  FOREACH v_table IN ARRAY ARRAY[
    'capability_overrides', 'permission_sets', 'custom_roles', 'role_permission_sets',
    'role_assignments', 'preference_values'
  ] LOOP
    EXECUTE format(
      'CREATE TRIGGER assign_workspace_from_tenant BEFORE INSERT OR UPDATE OF tenant_id, workspace_id ON public.%I FOR EACH ROW EXECUTE FUNCTION platform.assign_workspace_from_tenant()',
      v_table
    );
    EXECUTE format(
      'UPDATE public.%I SET workspace_id = platform.default_workspace_id(tenant_id) WHERE tenant_id IS NOT NULL AND workspace_id IS NULL',
      v_table
    );
  END LOOP;
END;
$$;

UPDATE public.authorization_audit_events audit
SET workspace_id = platform.default_workspace_id(audit.tenant_id), organization_id = audit.tenant_id
WHERE audit.tenant_id IS NOT NULL AND audit.workspace_id IS NULL;

CREATE OR REPLACE FUNCTION platform.assign_authorization_scope()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
BEGIN
  IF NEW.tenant_id IS NULL THEN RETURN NEW; END IF;
  IF NEW.workspace_id IS NULL THEN NEW.workspace_id := platform.ensure_tenant_workspace(NEW.tenant_id); END IF;
  IF NEW.organization_id IS NULL THEN
    SELECT organization_id INTO NEW.organization_id FROM public.workspaces WHERE id = NEW.workspace_id;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.workspaces
    WHERE id = NEW.workspace_id AND organization_id = NEW.organization_id AND legacy_tenant_id = NEW.tenant_id
  ) THEN
    RAISE EXCEPTION 'Authorization audit scope is inconsistent' USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER assign_authorization_scope
BEFORE INSERT OR UPDATE OF tenant_id, workspace_id, organization_id ON public.authorization_audit_events
FOR EACH ROW EXECUTE FUNCTION platform.assign_authorization_scope();

ALTER TABLE public.capability_overrides ALTER COLUMN workspace_id SET NOT NULL;
ALTER TABLE public.permission_sets ALTER COLUMN workspace_id SET NOT NULL;
ALTER TABLE public.custom_roles ALTER COLUMN workspace_id SET NOT NULL;
ALTER TABLE public.role_permission_sets ALTER COLUMN workspace_id SET NOT NULL;
ALTER TABLE public.role_assignments ALTER COLUMN workspace_id SET NOT NULL;

ALTER TABLE public.capability_overrides DROP CONSTRAINT IF EXISTS capability_overrides_tenant_id_capability_id_key;
ALTER TABLE public.permission_sets DROP CONSTRAINT IF EXISTS permission_sets_tenant_id_name_key;
ALTER TABLE public.custom_roles DROP CONSTRAINT IF EXISTS custom_roles_tenant_id_name_key;
ALTER TABLE public.role_assignments DROP CONSTRAINT IF EXISTS role_assignments_tenant_id_user_id_role_id_key;
CREATE UNIQUE INDEX capability_overrides_workspace_capability ON public.capability_overrides(workspace_id, capability_id);
CREATE UNIQUE INDEX permission_sets_workspace_name ON public.permission_sets(workspace_id, name);
CREATE UNIQUE INDEX custom_roles_workspace_name ON public.custom_roles(workspace_id, name);
CREATE UNIQUE INDEX role_assignments_workspace_user_role ON public.role_assignments(workspace_id, user_id, role_id);
CREATE INDEX preference_values_workspace_key ON public.preference_values(workspace_id, preference_key);
CREATE INDEX authorization_audit_workspace_time ON public.authorization_audit_events(workspace_id, occurred_at DESC);

CREATE OR REPLACE FUNCTION platform.sync_custom_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.roles WHERE legacy_custom_role_id = OLD.id;
    RETURN OLD;
  END IF;
  INSERT INTO public.roles(
    id, workspace_id, name, kind, legacy_custom_role_id, revision, created_by, created_at, updated_at
  ) VALUES (
    NEW.id, NEW.workspace_id, NEW.name, 'custom', NEW.id, NEW.revision,
    NEW.created_by, NEW.created_at, NEW.updated_at
  )
  ON CONFLICT (id) DO UPDATE
  SET workspace_id = EXCLUDED.workspace_id, name = EXCLUDED.name,
      revision = EXCLUDED.revision, updated_at = EXCLUDED.updated_at;
  RETURN NEW;
END;
$$;

CREATE TRIGGER sync_custom_role
AFTER INSERT OR UPDATE OR DELETE ON public.custom_roles
FOR EACH ROW EXECUTE FUNCTION platform.sync_custom_role();

INSERT INTO public.roles(id, workspace_id, name, kind, legacy_custom_role_id, revision, created_by, created_at, updated_at)
SELECT id, workspace_id, name, 'custom', id, revision, created_by, created_at, updated_at
FROM public.custom_roles
ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION platform.sync_legacy_role_assignment()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
  v_membership_id uuid;
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.membership_role_assignments WHERE id = OLD.id;
    RETURN OLD;
  END IF;
  SELECT id INTO v_membership_id FROM public.memberships
  WHERE workspace_id = NEW.workspace_id AND user_id = NEW.user_id AND status = 'active';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'User % is not an active member of workspace %', NEW.user_id, NEW.workspace_id
      USING ERRCODE = 'foreign_key_violation';
  END IF;
  INSERT INTO public.membership_role_assignments(id, workspace_id, membership_id, role_id, assigned_by, created_at)
  VALUES (NEW.id, NEW.workspace_id, v_membership_id, NEW.role_id, NEW.assigned_by, NEW.created_at)
  ON CONFLICT (id) DO UPDATE
  SET workspace_id = EXCLUDED.workspace_id, membership_id = EXCLUDED.membership_id,
      role_id = EXCLUDED.role_id, assigned_by = EXCLUDED.assigned_by;
  RETURN NEW;
END;
$$;

CREATE TRIGGER sync_legacy_role_assignment
AFTER INSERT OR UPDATE OR DELETE ON public.role_assignments
FOR EACH ROW EXECUTE FUNCTION platform.sync_legacy_role_assignment();

INSERT INTO public.membership_role_assignments(id, workspace_id, membership_id, role_id, assigned_by, created_at)
SELECT assignment.id, assignment.workspace_id, membership.id, assignment.role_id, assignment.assigned_by, assignment.created_at
FROM public.role_assignments assignment
JOIN public.memberships membership
  ON membership.workspace_id = assignment.workspace_id
 AND membership.user_id = assignment.user_id
 AND membership.status = 'active'
ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.user_has_workspace_membership(p_workspace_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
SET row_security = off
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.memberships
    WHERE workspace_id = p_workspace_id AND user_id = auth.uid() AND status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.resolve_workspace_context(p_workspace_id uuid DEFAULT NULL)
RETURNS TABLE(membership_id uuid, workspace_id uuid, organization_id uuid, tenant_id uuid)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
SET row_security = off
AS $$
  SELECT membership.id, workspace.id, workspace.organization_id, workspace.legacy_tenant_id
  FROM public.memberships membership
  JOIN public.workspaces workspace ON workspace.id = membership.workspace_id
  LEFT JOIN public.profiles profile ON profile.id = auth.uid()
  WHERE membership.user_id = auth.uid()
    AND membership.status = 'active'
    AND workspace.status = 'active'
    AND (p_workspace_id IS NULL OR workspace.id = p_workspace_id)
  ORDER BY (
    workspace.is_default AND workspace.legacy_tenant_id IS NOT DISTINCT FROM profile.tenant_id
  ) DESC, workspace.created_at, workspace.id
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.user_has_workspace_membership(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.resolve_workspace_context(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.user_has_workspace_membership(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.resolve_workspace_context(uuid) TO authenticated, service_role;

DO $$
DECLARE
  v_table text;
BEGIN
  FOREACH v_table IN ARRAY ARRAY['organizations', 'workspaces', 'memberships', 'groups', 'roles', 'membership_role_assignments'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', v_table);
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR ALL TO service_role USING (true) WITH CHECK (true)',
      v_table || '_service_role', v_table
    );
  END LOOP;
END;
$$;

CREATE POLICY organizations_member_read ON public.organizations FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.workspaces workspace
  WHERE workspace.organization_id = organizations.id
    AND public.user_has_workspace_membership(workspace.id)
));
CREATE POLICY workspaces_member_read ON public.workspaces FOR SELECT TO authenticated
USING (public.user_has_workspace_membership(id));
CREATE POLICY memberships_self_read ON public.memberships FOR SELECT TO authenticated
USING (user_id = auth.uid());
CREATE POLICY groups_member_read ON public.groups FOR SELECT TO authenticated
USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY roles_member_read ON public.roles FOR SELECT TO authenticated
USING (public.user_has_workspace_membership(workspace_id));
CREATE POLICY membership_role_assignments_self_read ON public.membership_role_assignments FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.memberships membership
  WHERE membership.id = membership_role_assignments.membership_id AND membership.user_id = auth.uid()
));

REVOKE ALL ON public.organizations, public.workspaces, public.memberships, public.groups,
  public.roles, public.membership_role_assignments FROM PUBLIC, anon;
GRANT SELECT ON public.organizations, public.workspaces, public.memberships, public.groups,
  public.roles, public.membership_role_assignments TO authenticated;
GRANT ALL ON public.organizations, public.workspaces, public.memberships, public.groups,
  public.roles, public.membership_role_assignments TO service_role;

ALTER TABLE public.consent_artifacts ADD COLUMN workspace_id uuid REFERENCES public.workspaces(id);
CREATE TRIGGER assign_workspace_from_tenant
BEFORE INSERT OR UPDATE OF tenant_id, workspace_id ON public.consent_artifacts
FOR EACH ROW EXECUTE FUNCTION platform.assign_workspace_from_tenant();
UPDATE public.consent_artifacts
SET workspace_id = platform.default_workspace_id(tenant_id)
WHERE workspace_id IS NULL;
ALTER TABLE public.consent_artifacts ALTER COLUMN workspace_id SET NOT NULL;
CREATE INDEX consent_artifacts_workspace_created ON public.consent_artifacts(workspace_id, created_at DESC);

DROP POLICY IF EXISTS "consent_tenant_access" ON public.consent_artifacts;
CREATE POLICY consent_workspace_member_access ON public.consent_artifacts
FOR SELECT TO authenticated
USING (public.user_has_workspace_membership(workspace_id));

CREATE TABLE platform.migration_checkpoints (
  migration_id text NOT NULL,
  entity text NOT NULL,
  phase text NOT NULL CHECK (phase IN ('legacy', 'expanded', 'backfilling', 'dual_write', 'verified', 'contracted')),
  status text NOT NULL CHECK (status IN ('running', 'completed', 'failed')),
  metrics jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_error text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (migration_id, entity)
);

REVOKE ALL ON platform.migration_checkpoints FROM PUBLIC, anon, authenticated;
GRANT ALL ON platform.migration_checkpoints TO service_role;

CREATE OR REPLACE FUNCTION platform.consent_artifacts_integrity()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
SET row_security = off
AS $$
  WITH metrics AS (
    SELECT
      count(*)::bigint AS legacy_count,
      count(workspace_id)::bigint AS workspace_count,
      count(*) FILTER (WHERE workspace_id IS NULL)::bigint AS missing_workspace_count,
      count(*) FILTER (
        WHERE workspace_id IS NOT NULL AND NOT EXISTS (
          SELECT 1 FROM public.workspaces workspace
          WHERE workspace.id = consent.workspace_id
            AND workspace.legacy_tenant_id = consent.tenant_id
        )
      )::bigint AS mismatched_scope_count,
      COALESCE(md5(string_agg(consent.id::text || ':' || consent.tenant_id::text, ',' ORDER BY consent.id)), md5('')) AS legacy_checksum,
      COALESCE(md5(string_agg(consent.id::text || ':' || workspace.legacy_tenant_id::text, ',' ORDER BY consent.id)), md5('')) AS workspace_checksum
    FROM public.consent_artifacts consent
    LEFT JOIN public.workspaces workspace ON workspace.id = consent.workspace_id
  )
  SELECT jsonb_build_object(
    'passed', legacy_count = workspace_count
      AND missing_workspace_count = 0
      AND mismatched_scope_count = 0
      AND legacy_checksum = workspace_checksum,
    'legacy_count', legacy_count,
    'workspace_count', workspace_count,
    'missing_workspace_count', missing_workspace_count,
    'mismatched_scope_count', mismatched_scope_count,
    'legacy_checksum', legacy_checksum,
    'workspace_checksum', workspace_checksum
  )
  FROM metrics;
$$;

REVOKE ALL ON FUNCTION platform.consent_artifacts_integrity() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION platform.consent_artifacts_integrity() TO service_role;

DO $$
DECLARE
  v_metrics jsonb := platform.consent_artifacts_integrity();
BEGIN
  IF NOT COALESCE((v_metrics->>'passed')::boolean, false) THEN
    RAISE EXCEPTION 'consent_artifacts workspace integrity gate failed: %', v_metrics;
  END IF;
  INSERT INTO platform.migration_checkpoints(migration_id, entity, phase, status, metrics)
  VALUES ('s0.4-consent-artifacts-workspace', 'public.consent_artifacts', 'verified', 'completed', v_metrics)
  ON CONFLICT (migration_id, entity) DO UPDATE
  SET phase = EXCLUDED.phase, status = EXCLUDED.status, metrics = EXCLUDED.metrics,
      last_error = NULL, updated_at = now();

  PERFORM platform.emit_event(
    'migration.step_completed',
    jsonb_build_object(
      'migration_id', 's0.4-consent-artifacts-workspace',
      'entity', 'public.consent_artifacts',
      'phase', 'verified',
      'metrics', v_metrics
    ),
    NULL, NULL, NULL, 'system', 'migration', 'public.consent_artifacts', NULL,
    's0.4-consent-artifacts-workspace:verified', NULL, NULL, NULL, now()
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.mutate_workspace_governance(
  p_workspace_id uuid,
  p_actor_id uuid,
  p_action text,
  p_payload jsonb
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
  v_tenant_id uuid;
  v_organization_id uuid;
  v_id uuid;
  v_role_id uuid;
  v_permission_ids text[];
  v_result jsonb;
BEGIN
  SELECT workspace.legacy_tenant_id, workspace.organization_id
  INTO v_tenant_id, v_organization_id
  FROM public.workspaces workspace
  JOIN public.memberships membership ON membership.workspace_id = workspace.id
  WHERE workspace.id = p_workspace_id
    AND workspace.status = 'active'
    AND membership.user_id = p_actor_id
    AND membership.status = 'active';
  IF NOT FOUND OR v_tenant_id IS NULL THEN
    RAISE EXCEPTION 'Actor does not belong to workspace' USING ERRCODE = 'insufficient_privilege';
  END IF;

  CASE p_action
    WHEN 'upsert_permission_set' THEN
      v_id := NULLIF(p_payload->>'id', '')::uuid;
      v_permission_ids := ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_payload->'permission_ids', '[]'::jsonb)));
      IF COALESCE(btrim(p_payload->>'name'), '') = '' OR cardinality(v_permission_ids) = 0 THEN
        RAISE EXCEPTION 'Permission set name and permissions are required';
      END IF;
      IF v_id IS NULL THEN
        INSERT INTO public.permission_sets(tenant_id, workspace_id, name, permission_ids, created_by)
        VALUES (v_tenant_id, p_workspace_id, btrim(p_payload->>'name'), v_permission_ids, p_actor_id)
        RETURNING id INTO v_id;
      ELSE
        UPDATE public.permission_sets
        SET name = btrim(p_payload->>'name'), permission_ids = v_permission_ids,
            revision = revision + 1, updated_at = now()
        WHERE id = v_id AND workspace_id = p_workspace_id;
        IF NOT FOUND THEN RAISE EXCEPTION 'Permission set not found'; END IF;
        UPDATE public.custom_roles role SET revision = revision + 1, updated_at = now()
        WHERE workspace_id = p_workspace_id AND EXISTS (
          SELECT 1 FROM public.role_permission_sets link
          WHERE link.role_id = role.id AND link.permission_set_id = v_id
        );
      END IF;
      v_result := jsonb_build_object('id', v_id);

    WHEN 'upsert_role' THEN
      v_id := NULLIF(p_payload->>'id', '')::uuid;
      IF COALESCE(btrim(p_payload->>'name'), '') = '' THEN RAISE EXCEPTION 'Role name is required'; END IF;
      IF v_id IS NULL THEN
        INSERT INTO public.custom_roles(tenant_id, workspace_id, name, created_by)
        VALUES (v_tenant_id, p_workspace_id, btrim(p_payload->>'name'), p_actor_id) RETURNING id INTO v_id;
      ELSE
        UPDATE public.custom_roles SET name = btrim(p_payload->>'name'), revision = revision + 1, updated_at = now()
        WHERE id = v_id AND workspace_id = p_workspace_id;
        IF NOT FOUND THEN RAISE EXCEPTION 'Role not found'; END IF;
      END IF;
      v_result := jsonb_build_object('id', v_id);

    WHEN 'set_role_permission_sets' THEN
      v_role_id := (p_payload->>'role_id')::uuid;
      IF NOT EXISTS (SELECT 1 FROM public.custom_roles WHERE id = v_role_id AND workspace_id = p_workspace_id) THEN
        RAISE EXCEPTION 'Role not found';
      END IF;
      IF EXISTS (
        SELECT 1 FROM jsonb_array_elements_text(COALESCE(p_payload->'permission_set_ids', '[]'::jsonb)) requested(id)
        WHERE NOT EXISTS (
          SELECT 1 FROM public.permission_sets permission_set
          WHERE permission_set.id = requested.id::uuid AND permission_set.workspace_id = p_workspace_id
        )
      ) THEN RAISE EXCEPTION 'Permission set belongs to another workspace or does not exist'; END IF;
      DELETE FROM public.role_permission_sets WHERE role_id = v_role_id AND workspace_id = p_workspace_id;
      INSERT INTO public.role_permission_sets(role_id, permission_set_id, tenant_id, workspace_id)
      SELECT v_role_id, value::text::uuid, v_tenant_id, p_workspace_id
      FROM jsonb_array_elements(COALESCE(p_payload->'permission_set_ids', '[]'::jsonb));
      UPDATE public.custom_roles SET revision = revision + 1, updated_at = now()
      WHERE id = v_role_id AND workspace_id = p_workspace_id;
      v_result := jsonb_build_object('id', v_role_id);

    WHEN 'assign_role' THEN
      v_role_id := (p_payload->>'role_id')::uuid;
      v_id := (p_payload->>'user_id')::uuid;
      IF NOT EXISTS (SELECT 1 FROM public.custom_roles WHERE id = v_role_id AND workspace_id = p_workspace_id)
         OR NOT EXISTS (
           SELECT 1 FROM public.memberships
           WHERE workspace_id = p_workspace_id AND user_id = v_id AND status = 'active'
         ) THEN
        RAISE EXCEPTION 'Role or user does not belong to workspace';
      END IF;
      INSERT INTO public.role_assignments(tenant_id, workspace_id, user_id, role_id, assigned_by)
      VALUES (v_tenant_id, p_workspace_id, v_id, v_role_id, p_actor_id)
      ON CONFLICT (workspace_id, user_id, role_id) DO NOTHING;
      v_result := jsonb_build_object('user_id', v_id, 'role_id', v_role_id);

    WHEN 'remove_role_assignment' THEN
      DELETE FROM public.role_assignments
      WHERE workspace_id = p_workspace_id AND user_id = (p_payload->>'user_id')::uuid
        AND role_id = (p_payload->>'role_id')::uuid;
      v_result := jsonb_build_object('removed', FOUND);

    WHEN 'set_preference' THEN
      IF p_payload->>'layer' = 'platform' THEN RAISE EXCEPTION 'Platform preferences are not workspace mutable'; END IF;
      INSERT INTO public.preference_values(
        tenant_id, workspace_id, layer, subject_id, preference_key, preference_value, locked, updated_by
      ) VALUES (
        v_tenant_id, p_workspace_id, p_payload->>'layer', p_payload->>'subject_id', p_payload->>'key',
        p_payload->'value', COALESCE((p_payload->>'locked')::boolean, false), p_actor_id
      )
      ON CONFLICT (layer, subject_id, preference_key) DO UPDATE
      SET preference_value = EXCLUDED.preference_value, locked = EXCLUDED.locked,
          revision = public.preference_values.revision + 1, updated_by = p_actor_id, updated_at = now()
      WHERE public.preference_values.workspace_id = p_workspace_id;
      SELECT id INTO v_id FROM public.preference_values
      WHERE workspace_id = p_workspace_id AND layer = p_payload->>'layer'
        AND subject_id = p_payload->>'subject_id' AND preference_key = p_payload->>'key';
      v_result := jsonb_build_object('id', v_id);

    WHEN 'set_capability_override' THEN
      INSERT INTO public.capability_overrides(
        tenant_id, workspace_id, capability_id, flag_enabled, maturity, updated_by
      ) VALUES (
        v_tenant_id, p_workspace_id, p_payload->>'capability_id', (p_payload->>'flag_enabled')::boolean,
        NULLIF(p_payload->>'maturity', ''), p_actor_id
      )
      ON CONFLICT (workspace_id, capability_id) DO UPDATE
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
    p_workspace_id, v_organization_id, p_actor_id, 'user', 'governance',
    COALESCE(v_result->>'id', p_action), NULL,
    p_action || ':' || p_workspace_id::text || ':' || md5(p_payload::text), NULL, NULL, NULL, now()
  );

  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION public.mutate_governance(
  p_tenant_id uuid,
  p_actor_id uuid,
  p_action text,
  p_payload jsonb
) RETURNS jsonb
LANGUAGE sql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
  SELECT public.mutate_workspace_governance(
    platform.default_workspace_id(p_tenant_id), p_actor_id, p_action, p_payload
  );
$$;

REVOKE ALL ON FUNCTION public.mutate_workspace_governance(uuid,uuid,text,jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.mutate_governance(uuid,uuid,text,jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mutate_workspace_governance(uuid,uuid,text,jsonb) TO service_role;
GRANT EXECUTE ON FUNCTION public.mutate_governance(uuid,uuid,text,jsonb) TO service_role;
