import type { CapabilityId } from "../governance/capabilities.ts";
import type { Maturity } from "../governance/maturities.ts";
import type { PermissionId } from "../governance/permissions.ts";

export type GateName = "permission" | "entitlement" | "maturity" | "flag" | "template";

export interface CapabilityContext {
  capabilityId: CapabilityId;
  requiredPermission?: PermissionId;
  grantedPermissions: ReadonlySet<PermissionId>;
  entitledCapabilities: ReadonlySet<CapabilityId>;
  maturity: Maturity | "MIXED";
  allowedMaturities: ReadonlySet<Maturity | "MIXED">;
  flagEnabled: boolean;
  templateCapabilities: ReadonlySet<CapabilityId>;
}

export interface CapabilityDecision {
  allowed: boolean;
  capabilityId: CapabilityId;
  deniedBy: readonly GateName[];
}

/**
 * Resolves every gate conjunctively. Missing/false gates never widen access.
 * Callers must supply the free-tier entitlement set explicitly; an absent
 * entitlement therefore fails closed rather than inheriting a paid capability.
 */
export function resolveCapability(context: CapabilityContext): CapabilityDecision {
  const deniedBy: GateName[] = [];
  if (context.requiredPermission && !context.grantedPermissions.has(context.requiredPermission)) deniedBy.push("permission");
  if (!context.entitledCapabilities.has(context.capabilityId)) deniedBy.push("entitlement");
  if (!context.allowedMaturities.has(context.maturity)) deniedBy.push("maturity");
  if (!context.flagEnabled) deniedBy.push("flag");
  if (!context.templateCapabilities.has(context.capabilityId)) deniedBy.push("template");
  return { allowed: deniedBy.length === 0, capabilityId: context.capabilityId, deniedBy };
}

export const FREE_TIER_CAPABILITIES = new Set<CapabilityId>([
  "mission-control",
  "scanner",
  "privacy-center",
  "settings-labs-profile",
]);
