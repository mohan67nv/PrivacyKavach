import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { PREFERENCE_LAYERS, resolvePreference, type PreferenceEntry, type PreferenceLayer, type PreferenceValue } from "../../../packages/platform/capabilities/preferences.ts";
import { requireAuth, UnauthorizedError } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const { user_id, tenant_id, role } = await requireAuth(req);
    const body = await req.json();
    const keys: string[] = Array.isArray(body?.keys)
      ? [...new Set<string>(body.keys.filter((key: unknown): key is string => typeof key === "string" && key.length > 0 && key.length <= 100))]
      : [];
    if (keys.length === 0 || keys.length > 100) return json({ error: "1-100 preference keys are required" }, 400);

    const accessibility = body?.accessibility && typeof body.accessibility === "object" && !Array.isArray(body.accessibility)
      ? body.accessibility as Record<string, PreferenceValue>
      : {};
    const templateId = typeof body?.template_id === "string" ? body.template_id : "default";
    const workspaceId = typeof body?.workspace_id === "string" ? body.workspace_id : tenant_id;
    // Workspace tenancy is introduced in S0.4. Until then only the tenant's default
    // compatibility workspace is valid; arbitrary workspace IDs fail closed.
    if (workspaceId !== tenant_id) return json({ error: "Workspace is not available in the current tenancy model" }, 403);

    const subjects: Record<PreferenceLayer, string> = {
      platform: "platform",
      template: templateId,
      organization: tenant_id,
      workspace: workspaceId,
      role,
      user: user_id,
    };
    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const { data: rows, error } = await admin.from("preference_values")
      .select("layer, subject_id, preference_key, preference_value, locked, revision")
      .in("preference_key", keys)
      .or(`tenant_id.is.null,tenant_id.eq.${tenant_id}`);
    if (error) throw error;

    const values: Record<string, ReturnType<typeof resolvePreference> & { revision: number }> = {};
    for (const key of keys) {
      const entries: PreferenceEntry[] = [];
      let revision = 0;
      for (const layer of PREFERENCE_LAYERS) {
        const row = (rows ?? []).find((candidate) =>
          candidate.preference_key === key && candidate.layer === layer && candidate.subject_id === subjects[layer]
        );
        if (!row) continue;
        entries.push({ layer, value: row.preference_value as PreferenceValue, locked: row.locked });
        revision = Math.max(revision, Number(row.revision ?? 0));
      }
      values[key] = { ...resolvePreference(entries, accessibility[key]), revision };
    }

    return json({ tenant_id, workspace_id: workspaceId, values }, 200);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : String(error) }, error instanceof UnauthorizedError ? 401 : 500);
  }
});

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}
