import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import {
  createClient,
  type SupabaseClient,
} from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { CAPABILITY_CATALOG } from "../../../packages/platform/governance/capabilities.ts";
import { MATURITY_STATES } from "../../../packages/platform/governance/maturities.ts";
import {
  PERMISSION_CATALOG,
  type PermissionId,
} from "../../../packages/platform/governance/permissions.ts";
import { LEGACY_ROLE_PERMISSIONS } from "../../../packages/platform/capabilities/defaults.ts";
import {
  type PermissionSet,
  permissionsForRole,
  type RoleDefinition,
} from "../../../packages/platform/capabilities/rbac.ts";
import { PREFERENCE_LAYERS } from "../../../packages/platform/capabilities/preferences.ts";
import {
  ReauthenticationRequiredError,
  requestedWorkspace,
  requireAuth,
  requireRecentAal2,
  UnauthorizedError,
} from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const ACTION_PERMISSION: Record<string, PermissionId> = {
  upsert_permission_set: "roles.manage",
  upsert_role: "roles.manage",
  set_role_permission_sets: "roles.manage",
  assign_role: "roles.manage",
  remove_role_assignment: "roles.manage",
  set_preference: "workspace.customize",
  set_capability_override: "security.manage",
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const body = await req.json();
    const { user_id, organization_id, workspace_id, role } = await requireAuth(
      req,
      requestedWorkspace(req, body),
      true,
    );
    const action = typeof body?.action === "string" ? body.action : "";
    const payload = body?.payload;
    if (
      !ACTION_PERMISSION[action] || !payload || typeof payload !== "object" ||
      Array.isArray(payload)
    ) {
      return json({
        error: "A supported action and object payload are required",
      }, 400);
    }

    validatePayload(action, payload as Record<string, unknown>);
    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const permissions = await effectivePermissions(
      admin,
      workspace_id,
      user_id,
      role,
    );
    const required = ACTION_PERMISSION[action];
    if (!permissions.has(required)) {
      return json({ error: `Missing permission: ${required}` }, 403);
    }
    if (required === "roles.manage" || required === "security.manage") {
      requireRecentAal2(req);
    }

    const { data, error } = await admin.rpc("mutate_workspace_governance", {
      p_workspace_id: workspace_id,
      p_actor_id: user_id,
      p_action: action,
      p_payload: payload,
    });
    if (error) throw error;
    return json(
      { success: true, organization_id, workspace_id, result: data },
      200,
    );
  } catch (error) {
    const status = error instanceof UnauthorizedError
      ? 401
      : error instanceof ReauthenticationRequiredError
      ? 403
      : 400;
    return json({
      error: error instanceof Error ? error.message : String(error),
    }, status);
  }
});

async function effectivePermissions(
  admin: SupabaseClient,
  workspaceId: string,
  userId: string,
  legacyRole: string,
) {
  const permissions = new Set<PermissionId>(
    LEGACY_ROLE_PERMISSIONS[legacyRole] ?? [],
  );
  const { data: assignments, error } = await admin.from("role_assignments")
    .select(
      "custom_roles(id, revision, role_permission_sets(permission_sets(id, revision, permission_ids)))",
    )
    .eq("workspace_id", workspaceId).eq("user_id", userId);
  if (error) throw error;
  for (const assignment of assignments ?? []) {
    const row = assignment.custom_roles as unknown as {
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
    if (!row) continue;
    const sets = new Map<string, PermissionSet>();
    for (const link of row.role_permission_sets ?? []) {
      const set = link.permission_sets;
      sets.set(set.id, {
        id: set.id,
        revision: set.revision,
        permissions: new Set(set.permission_ids),
      });
    }
    const role: RoleDefinition = {
      id: row.id,
      revision: row.revision,
      permissionSetIds: [...sets.keys()],
    };
    for (const permission of permissionsForRole(role, sets)) {
      permissions.add(permission);
    }
  }
  return permissions;
}

function validatePayload(action: string, payload: Record<string, unknown>) {
  const permissionIds = new Set(PERMISSION_CATALOG.map((entry) => entry.id));
  const capabilityIds = new Set(CAPABILITY_CATALOG.map((entry) => entry.id));
  if (action === "upsert_permission_set") {
    if (
      !validName(payload.name) || !Array.isArray(payload.permission_ids) ||
      payload.permission_ids.length === 0 ||
      payload.permission_ids.some((id) =>
        typeof id !== "string" || !permissionIds.has(id as never)
      )
    ) {
      throw new Error("Invalid permission set");
    }
  }
  if (action === "upsert_role" && !validName(payload.name)) {
    throw new Error("Invalid role name");
  }
  if (
    ["set_role_permission_sets", "assign_role", "remove_role_assignment"]
      .includes(action) && !isUuid(payload.role_id)
  ) {
    throw new Error("Valid role_id is required");
  }
  if (
    ["assign_role", "remove_role_assignment"].includes(action) &&
    !isUuid(payload.user_id)
  ) throw new Error("Valid user_id is required");
  if (
    action === "set_role_permission_sets" &&
    (!Array.isArray(payload.permission_set_ids) ||
      payload.permission_set_ids.some((id) => !isUuid(id)))
  ) {
    throw new Error("permission_set_ids must contain UUIDs");
  }
  if (action === "set_preference") {
    if (
      !PREFERENCE_LAYERS.includes(payload.layer as never) ||
      payload.layer === "platform" ||
      typeof payload.subject_id !== "string" ||
      typeof payload.key !== "string" || !("value" in payload)
    ) {
      throw new Error("Invalid preference");
    }
  }
  if (action === "set_capability_override") {
    if (
      typeof payload.capability_id !== "string" ||
      !capabilityIds.has(payload.capability_id as never) ||
      typeof payload.flag_enabled !== "boolean" ||
      (payload.maturity != null &&
        !MATURITY_STATES.includes(payload.maturity as never))
    ) {
      throw new Error("Invalid capability override");
    }
  }
}

function validName(value: unknown): value is string {
  return typeof value === "string" && value.trim().length >= 2 &&
    value.trim().length <= 80;
}

function isUuid(value: unknown): value is string {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      .test(value);
}

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
