import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import {
  CAPABILITY_CATALOG,
  type CapabilityId,
} from "../../../packages/platform/governance/capabilities.ts";
import type { PermissionId } from "../../../packages/platform/governance/permissions.ts";
import { buildCapabilityManifest } from "../../../packages/platform/capabilities/manifest.ts";
import {
  LEGACY_ROLE_PERMISSIONS,
  PLAN_CAPABILITIES,
  type PlanId,
} from "../../../packages/platform/capabilities/defaults.ts";
import {
  type PermissionSet,
  permissionsForRole,
  type RoleDefinition,
} from "../../../packages/platform/capabilities/rbac.ts";
import { resolveCapability } from "../../../packages/platform/capabilities/resolver.ts";
import {
  requestedWorkspace,
  requireAuth,
  UnauthorizedError,
} from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const REQUIRED_PERMISSION: Partial<Record<CapabilityId, PermissionId>> = {
  vault: "documents.view",
  scanner: "documents.upload",
  reports: "reports.view",
  evidence: "reports.view",
  copilot: "ai.use",
  integrations: "connectors.manage",
  policies: "policies.manage",
  audit: "audit.export",
  "organizations-workspaces-rbac": "members.manage",
  "widget-gallery": "dashboard.manage",
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "GET") return json({ error: "Method not allowed" }, 405);

  try {
    const requestedWorkspaceId = requestedWorkspace(req);
    const { user_id, tenant_id, organization_id, workspace_id, role } =
      await requireAuth(req, requestedWorkspaceId, true);
    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const [{ data: tenant }, { data: overrides }, { data: assignments }] =
      await Promise.all([
        admin.from("tenants").select("subscription_plan").eq("id", tenant_id)
          .single(),
        admin.from("capability_overrides").select(
          "capability_id, flag_enabled, maturity, revision",
        ).eq("workspace_id", workspace_id),
        admin.from("role_assignments").select(
          "role_id, custom_roles(id, revision, role_permission_sets(permission_sets(id, revision, permission_ids)))",
        )
          .eq("workspace_id", workspace_id).eq("user_id", user_id),
      ]);

    const plan = isPlanId(tenant?.subscription_plan)
      ? tenant.subscription_plan
      : "solo";
    const permissions = new Set<PermissionId>(
      LEGACY_ROLE_PERMISSIONS[role] ?? [],
    );
    for (const assignment of assignments ?? []) {
      const roleRow = assignment.custom_roles as unknown as {
        id: string;
        revision: number;
        role_permission_sets: {
          permission_sets: {
            id: string;
            revision: number;
            permission_ids: PermissionId[];
          };
        }[];
      } | null;
      if (!roleRow) continue;
      const sets = new Map<string, PermissionSet>();
      for (const link of roleRow.role_permission_sets ?? []) {
        const set = link.permission_sets;
        sets.set(set.id, {
          id: set.id,
          revision: set.revision,
          permissions: new Set(set.permission_ids),
        });
      }
      const roleDefinition: RoleDefinition = {
        id: roleRow.id,
        revision: roleRow.revision,
        permissionSetIds: [...sets.keys()],
      };
      for (const permission of permissionsForRole(roleDefinition, sets)) {
        permissions.add(permission);
      }
    }

    const overrideMap = new Map(
      (overrides ?? []).map((entry) => [entry.capability_id, entry]),
    );
    const templateCapabilities = new Set<CapabilityId>(
      CAPABILITY_CATALOG.map((entry) => entry.id),
    );
    const decisions = new Map<
      CapabilityId,
      ReturnType<typeof resolveCapability>
    >();
    for (const capability of CAPABILITY_CATALOG) {
      const override = overrideMap.get(capability.id);
      decisions.set(
        capability.id,
        resolveCapability({
          capabilityId: capability.id,
          requiredPermission: REQUIRED_PERMISSION[capability.id],
          grantedPermissions: permissions,
          entitledCapabilities: PLAN_CAPABILITIES[plan],
          maturity: (override?.maturity ??
            capability.maturity) as typeof capability.maturity,
          allowedMaturities: new Set(["READY", "BETA", "MIXED"]),
          flagEnabled: override?.flag_enabled ?? true,
          templateCapabilities,
        }),
      );
    }

    const authorizationRevision = `${role}:${plan}:${
      Math.max(
        0,
        ...(overrides ?? []).map((entry) => Number(entry.revision ?? 0)),
      )
    }`;
    const auditRows = [...decisions.values()].map((decision) => ({
      tenant_id,
      actor_id: user_id,
      capability_id: decision.capabilityId,
      permission_id: REQUIRED_PERMISSION[decision.capabilityId] ?? null,
      allowed: decision.allowed,
      denied_by: decision.deniedBy,
      organization_id,
      workspace_id,
      authorization_revision: authorizationRevision,
    }));
    const { error: auditError } = await admin.from("authorization_audit_events")
      .insert(auditRows);
    if (auditError) {
      throw new Error(`Authorization audit failed: ${auditError.message}`);
    }

    return json({
      organization_id,
      workspace_id,
      plan,
      authorization_revision: authorizationRevision,
      manifest: buildCapabilityManifest(decisions),
    }, 200);
  } catch (error) {
    return json({
      error: error instanceof Error ? error.message : String(error),
    }, error instanceof UnauthorizedError ? 401 : 500);
  }
});

function isPlanId(value: unknown): value is PlanId {
  return value === "solo" || value === "partner" || value === "enterprise";
}

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
