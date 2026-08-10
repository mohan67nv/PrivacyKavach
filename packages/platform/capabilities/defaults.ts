import type { CapabilityId } from "../governance/capabilities.ts";
import type { PermissionId } from "../governance/permissions.ts";
import { FREE_TIER_CAPABILITIES } from "./resolver.ts";

export type PlanId = "solo" | "partner" | "enterprise";

const ALL_CAPABILITIES = new Set<CapabilityId>([
  "mission-control", "vault", "scanner", "discovery", "privacy-center",
  "security-center", "consent-center", "compliance-center", "reports", "copilot",
  "organizations-workspaces-rbac", "integrations", "policies", "audit", "evidence",
  "notifications-inbox-messaging", "search", "settings-labs-profile", "widget-gallery",
]);

export const PLAN_CAPABILITIES: Readonly<Record<PlanId, ReadonlySet<CapabilityId>>> = {
  solo: FREE_TIER_CAPABILITIES,
  partner: new Set([...ALL_CAPABILITIES].filter((id) => id !== "security-center")),
  enterprise: ALL_CAPABILITIES,
};

export const LEGACY_ROLE_PERMISSIONS: Readonly<Record<string, ReadonlySet<PermissionId>>> = {
  super_admin: new Set<PermissionId>([
    "documents.view", "documents.upload", "documents.delete", "documents.share", "sharing.approve",
    "data.export", "reports.view", "reports.generate", "evidence.generate", "consent.decide",
    "members.manage", "members.invite", "connectors.manage", "policies.manage", "ai.use",
    "dashboard.manage", "workspace.customize", "billing.manage", "security.manage", "roles.manage", "audit.export",
  ]),
  ca_partner: new Set<PermissionId>([
    "documents.view", "documents.upload", "documents.share", "sharing.approve", "reports.view",
    "reports.generate", "evidence.generate", "consent.decide", "members.invite", "ai.use",
    "dashboard.manage", "workspace.customize", "billing.manage", "audit.export",
  ]),
  enterprise_owner: new Set<PermissionId>([
    "documents.view", "documents.upload", "documents.delete", "documents.share", "sharing.approve",
    "data.export", "reports.view", "reports.generate", "evidence.generate", "consent.decide",
    "members.manage", "members.invite", "connectors.manage", "policies.manage", "ai.use",
    "dashboard.manage", "workspace.customize", "billing.manage", "security.manage", "roles.manage", "audit.export",
  ]),
  enterprise_manager: new Set<PermissionId>([
    "documents.view", "documents.upload", "documents.share", "reports.view", "reports.generate",
    "consent.decide", "members.invite", "ai.use", "dashboard.manage",
  ]),
  enterprise_staff: new Set<PermissionId>(["documents.upload", "reports.view"]),
  solo_owner: new Set<PermissionId>([
    "documents.view", "documents.upload", "documents.delete", "documents.share", "reports.view",
    "reports.generate", "consent.decide", "ai.use", "dashboard.manage", "workspace.customize", "billing.manage",
  ]),
};
