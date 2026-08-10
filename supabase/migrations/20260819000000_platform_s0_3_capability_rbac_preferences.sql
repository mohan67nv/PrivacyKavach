-- Migration: S0.3 capability, preference and RBAC persistence core
-- Rollback: DROP FUNCTION IF EXISTS public.emit_authorization_audit(uuid,uuid,text,text,boolean,text[],text);
--           DROP TABLE IF EXISTS public.authorization_audit_events, public.preference_values,
--             public.role_assignments, public.role_permission_sets, public.custom_roles,
--             public.permission_sets, public.capability_overrides CASCADE;

CREATE TABLE public.capability_overrides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  capability_id text NOT NULL,
  flag_enabled boolean NOT NULL DEFAULT false,
  maturity text,
  revision bigint NOT NULL DEFAULT 1,
  updated_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, capability_id)
);

CREATE TABLE public.permission_sets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  permission_ids text[] NOT NULL DEFAULT '{}',
  revision bigint NOT NULL DEFAULT 1,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, name)
);

CREATE TABLE public.custom_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  revision bigint NOT NULL DEFAULT 1,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, name)
);

CREATE TABLE public.role_permission_sets (
  role_id uuid NOT NULL REFERENCES public.custom_roles(id) ON DELETE CASCADE,
  permission_set_id uuid NOT NULL REFERENCES public.permission_sets(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_set_id)
);

CREATE TABLE public.role_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES public.custom_roles(id) ON DELETE CASCADE,
  assigned_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tenant_id, user_id, role_id)
);

CREATE TABLE public.preference_values (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES public.tenants(id) ON DELETE CASCADE,
  layer text NOT NULL CHECK (layer IN ('platform','template','organization','workspace','role','user')),
  subject_id text NOT NULL,
  preference_key text NOT NULL,
  preference_value jsonb NOT NULL,
  locked boolean NOT NULL DEFAULT false,
  revision bigint NOT NULL DEFAULT 1,
  updated_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (layer, subject_id, preference_key)
);

CREATE TABLE public.authorization_audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES public.tenants(id) ON DELETE SET NULL,
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  capability_id text NOT NULL,
  permission_id text,
  allowed boolean NOT NULL,
  denied_by text[] NOT NULL DEFAULT '{}',
  authorization_revision text NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_authz_audit_tenant_time ON public.authorization_audit_events (tenant_id, occurred_at DESC);
CREATE INDEX idx_role_assignments_user ON public.role_assignments (tenant_id, user_id);
CREATE INDEX idx_preferences_subject ON public.preference_values (layer, subject_id);

ALTER TABLE public.capability_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permission_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permission_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.preference_values ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.authorization_audit_events ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'capability_overrides','permission_sets','custom_roles','role_permission_sets',
    'role_assignments','preference_values','authorization_audit_events'
  ] LOOP
    EXECUTE format('CREATE POLICY %I ON public.%I FOR ALL TO service_role USING (true) WITH CHECK (true)', table_name || '_service_role', table_name);
  END LOOP;
END $$;

CREATE POLICY capability_overrides_tenant_read ON public.capability_overrides FOR SELECT TO authenticated
  USING (tenant_id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY permission_sets_tenant_read ON public.permission_sets FOR SELECT TO authenticated
  USING (tenant_id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY custom_roles_tenant_read ON public.custom_roles FOR SELECT TO authenticated
  USING (tenant_id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY role_permission_sets_tenant_read ON public.role_permission_sets FOR SELECT TO authenticated
  USING (tenant_id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY role_assignments_own_read ON public.role_assignments FOR SELECT TO authenticated
  USING (user_id = auth.uid() AND tenant_id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY preferences_tenant_read ON public.preference_values FOR SELECT TO authenticated
  USING (tenant_id IS NULL OR tenant_id IN (SELECT tenant_id FROM public.profiles WHERE id = auth.uid()));

REVOKE ALL ON public.capability_overrides, public.permission_sets, public.custom_roles,
  public.role_permission_sets, public.role_assignments, public.preference_values,
  public.authorization_audit_events FROM PUBLIC, anon;
GRANT SELECT ON public.capability_overrides, public.permission_sets, public.custom_roles,
  public.role_permission_sets, public.role_assignments, public.preference_values TO authenticated;
GRANT ALL ON public.capability_overrides, public.permission_sets, public.custom_roles,
  public.role_permission_sets, public.role_assignments, public.preference_values,
  public.authorization_audit_events TO service_role;
