import {
  createClient,
  type SupabaseClient,
} from "https://esm.sh/@supabase/supabase-js@2.39.3";

export interface LegacyAuthContext {
  authClient: SupabaseClient;
  user_id: string;
  tenant_id: string | null;
  role: string;
}

export interface WorkspaceAuthContext
  extends Omit<LegacyAuthContext, "tenant_id"> {
  tenant_id: string;
  organization_id: string;
  workspace_id: string;
  membership_id: string;
}

export class UnauthorizedError extends Error {
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ReauthenticationRequiredError extends Error {
  constructor(message = "Recent MFA reauthentication required") {
    super(message);
    this.name = "ReauthenticationRequiredError";
  }
}

export function requireAuth(req: Request): Promise<LegacyAuthContext>;
export function requireAuth(
  req: Request,
  requestedWorkspaceId: string | undefined,
  resolveWorkspaceContext: true,
): Promise<WorkspaceAuthContext>;

export async function requireAuth(
  req: Request,
  requestedWorkspaceId?: string,
  resolveWorkspaceContext = false,
): Promise<LegacyAuthContext | WorkspaceAuthContext> {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) {
    throw new UnauthorizedError("Missing Authorization header");
  }

  const authClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? "",
    { global: { headers: { Authorization: authHeader } } },
  );

  // auth.getUser() with NO argument validates against the client's own
  // internal session state (set via a real sign-in call on this same
  // client instance), NOT the Authorization header configured above --
  // that header only applies to PostgREST/Storage HTTP calls, a
  // different code path. Called with no argument, this always failed
  // with "Invalid or expired token" regardless of how valid the
  // caller's real token was -- confirmed live: the identical token
  // succeeds against GoTrue's raw /auth/v1/user endpoint (200, real
  // user) but failed here. The fix is to pass the token explicitly.
  const token = authHeader.replace("Bearer ", "");
  const { data: { user }, error: userError } = await authClient.auth.getUser(
    token,
  );

  if (userError || !user) {
    throw new UnauthorizedError("Invalid or expired token");
  }

  const { data: profile, error: profileError } = await authClient
    .from("profiles")
    .select("tenant_id, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    throw new UnauthorizedError("Profile not found");
  }

  const legacyContext = {
    authClient,
    user_id: user.id,
    tenant_id: profile.tenant_id,
    role: String(profile.role),
  };
  if (!resolveWorkspaceContext) {
    return legacyContext;
  }

  const { data: workspaceData, error: workspaceError } = await authClient
    .rpc("resolve_workspace_context", {
      p_workspace_id: requestedWorkspaceId ?? null,
    })
    .single();
  const workspaceContext = workspaceData as {
    membership_id: string;
    workspace_id: string;
    organization_id: string;
    tenant_id: string | null;
  } | null;

  if (
    workspaceError || !workspaceContext?.workspace_id ||
    !workspaceContext?.organization_id
  ) {
    throw new UnauthorizedError("Active workspace membership not found");
  }

  if (!workspaceContext.tenant_id) {
    throw new UnauthorizedError(
      "Workspace is not available through the legacy compatibility path",
    );
  }

  return {
    ...legacyContext,
    tenant_id: workspaceContext.tenant_id,
    organization_id: workspaceContext.organization_id,
    workspace_id: workspaceContext.workspace_id,
    membership_id: workspaceContext.membership_id,
  };
}

export function requestedWorkspace(
  req: Request,
  body?: unknown,
): string | undefined {
  const fromHeader = req.headers.get("x-workspace-id")?.trim();
  if (fromHeader) return fromHeader;
  const fromQuery = new URL(req.url).searchParams.get("workspace_id")?.trim();
  if (fromQuery) return fromQuery;
  if (body && typeof body === "object" && !Array.isArray(body)) {
    const fromBody = (body as { workspace_id?: unknown }).workspace_id;
    if (typeof fromBody === "string" && fromBody.trim()) return fromBody.trim();
  }
  return undefined;
}

/** Call only after requireAuth() has validated the same bearer token with GoTrue. */
export function requireRecentAal2(req: Request, maxAgeSeconds = 900): void {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    throw new ReauthenticationRequiredError();
  }
  try {
    const payloadPart = authHeader.slice(7).split(".")[1];
    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/").padEnd(
      Math.ceil(payloadPart.length / 4) * 4,
      "=",
    );
    const claims = JSON.parse(atob(normalized)) as {
      aal?: string;
      iat?: number;
    };
    const age = Math.floor(Date.now() / 1000) - Number(claims.iat ?? 0);
    if (claims.aal !== "aal2" || age < 0 || age > maxAgeSeconds) {
      throw new ReauthenticationRequiredError();
    }
  } catch (error) {
    if (error instanceof ReauthenticationRequiredError) throw error;
    throw new ReauthenticationRequiredError();
  }
}
