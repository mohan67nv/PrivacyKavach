import {
  assert,
  assertEquals,
} from "https://deno.land/std@0.192.0/testing/asserts.ts";
import { buildCapabilityManifest } from "../../packages/platform/capabilities/manifest.ts";
import { resolvePreference } from "../../packages/platform/capabilities/preferences.ts";
import {
  authorizationRevision,
  permissionsForRole,
} from "../../packages/platform/capabilities/rbac.ts";
import {
  FREE_TIER_CAPABILITIES,
  resolveCapability,
} from "../../packages/platform/capabilities/resolver.ts";
import type { CapabilityId } from "../../packages/platform/governance/capabilities.ts";
import type { PermissionId } from "../../packages/platform/governance/permissions.ts";
import {
  ReauthenticationRequiredError,
  requireRecentAal2,
} from "../functions/_shared/auth.ts";

const emptyPermissions = new Set<PermissionId>();

Deno.test("capability resolver composes all five gates and fails closed", () => {
  const decision = resolveCapability({
    capabilityId: "vault",
    requiredPermission: "documents.view",
    grantedPermissions: emptyPermissions,
    entitledCapabilities: new Set<CapabilityId>(),
    maturity: "READY",
    allowedMaturities: new Set(["READY"]),
    flagEnabled: false,
    templateCapabilities: new Set<CapabilityId>(),
  });
  assertEquals(decision.allowed, false);
  assertEquals(decision.deniedBy, [
    "permission",
    "entitlement",
    "flag",
    "template",
  ]);
});

Deno.test("capability resolver allows only when every gate allows", () => {
  const decision = resolveCapability({
    capabilityId: "scanner",
    requiredPermission: "documents.upload",
    grantedPermissions: new Set<PermissionId>(["documents.upload"]),
    entitledCapabilities: new Set<CapabilityId>(["scanner"]),
    maturity: "READY",
    allowedMaturities: new Set(["READY"]),
    flagEnabled: true,
    templateCapabilities: new Set<CapabilityId>(["scanner"]),
  });
  assert(decision.allowed);
  assertEquals(decision.deniedBy, []);
});

Deno.test("free tier is explicit and never widened by missing state", () => {
  assert(FREE_TIER_CAPABILITIES.has("scanner"));
  assert(!FREE_TIER_CAPABILITIES.has("vault"));
  const decision = resolveCapability({
    capabilityId: "vault",
    grantedPermissions: emptyPermissions,
    entitledCapabilities: FREE_TIER_CAPABILITIES,
    maturity: "READY",
    allowedMaturities: new Set(["READY"]),
    flagEnabled: true,
    templateCapabilities: new Set<CapabilityId>(["vault"]),
  });
  assertEquals(decision.allowed, false);
  assertEquals(decision.deniedBy, ["entitlement"]);
});

Deno.test("six-layer preference cascade honors locks and accessibility wins", () => {
  const locked = resolvePreference([
    { layer: "platform", value: "light" },
    { layer: "organization", value: "dark", locked: true },
    { layer: "user", value: "light" },
  ]);
  assertEquals(locked, { value: "dark", source: "organization", locked: true });

  const accessible = resolvePreference([
    { layer: "organization", value: "compact", locked: true },
  ], "large-text");
  assertEquals(accessible, {
    value: "large-text",
    source: "accessibility",
    locked: true,
  });
});

Deno.test("custom role permission sets union permissions and revision invalidates caches", () => {
  const sets = new Map([
    ["documents", {
      id: "documents",
      permissions: new Set<PermissionId>(["documents.view"]),
      revision: 2,
    }],
    ["reports", {
      id: "reports",
      permissions: new Set<PermissionId>(["reports.view"]),
      revision: 4,
    }],
  ]);
  const role = {
    id: "custom-auditor",
    permissionSetIds: ["documents", "reports", "missing"],
    revision: 3,
  };
  assertEquals([...permissionsForRole(role, sets)].sort(), [
    "documents.view",
    "reports.view",
  ]);
  assertEquals(
    authorizationRevision(role, sets),
    "custom-auditor:3|documents:2|missing:missing|reports:4",
  );
});

Deno.test("manifest exposes all capabilities and unresolved decisions remain disabled", () => {
  const manifest = buildCapabilityManifest(new Map());
  assertEquals(manifest.length, 19);
  assert(
    manifest.every((entry) =>
      !entry.enabled && entry.deniedBy.includes("unresolved")
    ),
  );
});

Deno.test("governance mutation API is shared-authenticated and catalog-validates mutations", async () => {
  const source = await Deno.readTextFile(
    new URL("../functions/governance-mutate/index.ts", import.meta.url),
  );
  assert(source.includes("requireAuth("));
  assert(source.includes("PERMISSION_CATALOG"));
  assert(source.includes("CAPABILITY_CATALOG"));
  assert(source.includes("MATURITY_STATES"));
  assert(source.includes("requestedWorkspace(req, body)"));
  assert(source.includes("mutate_workspace_governance"));
  assert(source.includes("Missing permission"));
  assert(source.includes("requireRecentAal2(req)"));
});

Deno.test("sensitive administration requires recent AAL2", () => {
  const token = jwt({ aal: "aal2", iat: Math.floor(Date.now() / 1000) });
  requireRecentAal2(
    new Request("https://example.test", {
      headers: { Authorization: `Bearer ${token}` },
    }),
  );
  for (
    const claims of [
      { aal: "aal1", iat: Math.floor(Date.now() / 1000) },
      { aal: "aal2", iat: Math.floor(Date.now() / 1000) - 901 },
    ]
  ) {
    let rejected = false;
    try {
      requireRecentAal2(
        new Request("https://example.test", {
          headers: { Authorization: `Bearer ${jwt(claims)}` },
        }),
      );
    } catch (error) {
      rejected = error instanceof ReauthenticationRequiredError;
    }
    assert(rejected);
  }
});

Deno.test("preference API hydrates six layers and applies accessibility override", async () => {
  const source = await Deno.readTextFile(
    new URL("../functions/preference-resolve/index.ts", import.meta.url),
  );
  assert(source.includes("PREFERENCE_LAYERS"));
  assert(source.includes("resolvePreference(entries, accessibility[key])"));
  assert(source.includes("requestedWorkspace(req, body)"));
  assert(source.includes("organization_id"));
});

function jwt(claims: Record<string, unknown>): string {
  const encode = (value: unknown) =>
    btoa(JSON.stringify(value)).replace(/=/g, "").replace(/\+/g, "-").replace(
      /\//g,
      "_",
    );
  return `${encode({ alg: "none", typ: "JWT" })}.${encode(claims)}.`;
}
