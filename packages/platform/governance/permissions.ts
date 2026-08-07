export interface PermissionDefinition {
  id: string;
  description: string;
  sensitive: boolean;
}

export const PERMISSION_CATALOG = [
  { id: "documents.view", description: "View permitted document metadata/content", sensitive: true },
  { id: "documents.upload", description: "Upload or scan documents", sensitive: true },
  { id: "documents.delete", description: "Request or perform document deletion", sensitive: true },
  { id: "documents.share", description: "Create a purpose-bound document share", sensitive: true },
  { id: "sharing.approve", description: "Approve sharing requests", sensitive: true },
  { id: "data.export", description: "Export permitted data", sensitive: true },
  { id: "reports.view", description: "View generated reports", sensitive: false },
  { id: "reports.generate", description: "Generate reports", sensitive: true },
  { id: "evidence.generate", description: "Generate or seal evidence", sensitive: true },
  { id: "consent.decide", description: "Approve or reject consent operations", sensitive: true },
  { id: "members.manage", description: "Manage organization/workspace members", sensitive: true },
  { id: "members.invite", description: "Invite organization/workspace members", sensitive: true },
  { id: "connectors.manage", description: "Connect or disconnect external systems", sensitive: true },
  { id: "policies.manage", description: "Create, update or retire policies", sensitive: true },
  { id: "ai.use", description: "Use permission-scoped AI capabilities", sensitive: false },
  { id: "dashboard.manage", description: "Manage dashboard layouts and widgets", sensitive: false },
  { id: "workspace.customize", description: "Customize workspace preferences and branding", sensitive: false },
  { id: "billing.manage", description: "Manage subscriptions, invoices and payment settings", sensitive: true },
  { id: "security.manage", description: "Manage sessions, devices and security posture", sensitive: true },
  { id: "roles.manage", description: "Create roles and assign permissions", sensitive: true },
  { id: "audit.export", description: "Export immutable audit history", sensitive: true },
] as const satisfies readonly PermissionDefinition[];

export type PermissionId = (typeof PERMISSION_CATALOG)[number]["id"];
