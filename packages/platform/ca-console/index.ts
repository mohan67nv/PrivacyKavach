// =============================================================================
// Platform · CA Firm Console (S4.1)
//
// The flagship template for Chartered Accountant firms. Client management,
// assignments, reusable approvals, staff/custom roles, tax categories,
// deadlines, and private-vault boundaries.
// =============================================================================

// ─── Client Statuses ─────────────────────────────────────────────────────────
export const CLIENT_STATUSES = [
  "active",
  "onboarding",
  "suspended",
  "offboarded",
  "archived",
] as const;
export type ClientStatus = (typeof CLIENT_STATUSES)[number];

// ─── Assignment Statuses ─────────────────────────────────────────────────────
export const ASSIGNMENT_STATUSES = [
  "draft",
  "assigned",
  "in_progress",
  "review",
  "completed",
  "cancelled",
] as const;
export type AssignmentStatus = (typeof ASSIGNMENT_STATUSES)[number];

// ─── Assignment Priorities ───────────────────────────────────────────────────
export const ASSIGNMENT_PRIORITIES = [
  "low",
  "normal",
  "high",
  "urgent",
] as const;
export type AssignmentPriority = (typeof ASSIGNMENT_PRIORITIES)[number];

// ─── Staff Roles ─────────────────────────────────────────────────────────────
export const STAFF_ROLES = [
  "partner",
  "manager",
  "senior_associate",
  "associate",
  "intern",
  "admin",
] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

// ─── Tax Categories ──────────────────────────────────────────────────────────
export const TAX_CATEGORIES = [
  "itr_individual",
  "itr_business",
  "gst_monthly",
  "gst_quarterly",
  "gst_annual",
  "tds_quarterly",
  "tds_annual",
  "audit_statutory",
  "audit_tax",
  "roc_compliance",
  "advisory",
  "other",
] as const;
export type TaxCategory = (typeof TAX_CATEGORIES)[number];

// ─── Deadline Statuses ───────────────────────────────────────────────────────
export const DEADLINE_STATUSES = [
  "upcoming",
  "due_soon",
  "overdue",
  "completed",
  "extended",
  "not_applicable",
] as const;
export type DeadlineStatus = (typeof DEADLINE_STATUSES)[number];

// ─── Approval Template Types ─────────────────────────────────────────────────
export const APPROVAL_TEMPLATE_TYPES = [
  "document_share",
  "filing_submission",
  "fee_adjustment",
  "client_onboarding",
  "data_export",
  "deadline_extension",
] as const;
export type ApprovalTemplateType = (typeof APPROVAL_TEMPLATE_TYPES)[number];

// ─── Vault Boundary Types ────────────────────────────────────────────────────
export const VAULT_BOUNDARY_TYPES = [
  "client_private",
  "firm_shared",
  "staff_workspace",
] as const;
export type VaultBoundaryType = (typeof VAULT_BOUNDARY_TYPES)[number];

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface ClientProfile {
  id: string;
  workspaceId: string;
  name: string;
  status: ClientStatus;
  taxCategories: TaxCategory[];
  assignedStaffId: string;
  vaultBoundary: VaultBoundaryType;
  onboardedAt?: string;
  nextDeadline?: string;
}

export interface Assignment {
  id: string;
  workspaceId: string;
  clientId: string;
  staffId: string;
  taxCategory: TaxCategory;
  status: AssignmentStatus;
  priority: AssignmentPriority;
  title: string;
  dueDate: string;
  completedAt?: string;
}

export interface Deadline {
  id: string;
  workspaceId: string;
  taxCategory: TaxCategory;
  title: string;
  dueDate: string;
  status: DeadlineStatus;
  clientIds: string[];
  assignmentIds: string[];
  statutory: boolean;
}

export interface ApprovalTemplate {
  id: string;
  workspaceId: string;
  type: ApprovalTemplateType;
  name: string;
  requiredRole: StaffRole;
  autoExpireDays: number;
  reusable: boolean;
}

export interface VaultBoundary {
  clientId: string;
  workspaceId: string;
  boundaryType: VaultBoundaryType;
  canAccessStaffIds: string[];
  encryptionKeyFingerprint: string;
}

// ─── RPC ─────────────────────────────────────────────────────────────────────
export const CA_CONSOLE_RPC = {
  listClients: "platform.ca_list_clients",
  getClient: "platform.ca_get_client",
  onboardClient: "platform.ca_onboard_client",
  offboardClient: "platform.ca_offboard_client",
  assignStaff: "platform.ca_assign_staff",
  createAssignment: "platform.ca_create_assignment",
  updateAssignment: "platform.ca_update_assignment",
  completeAssignment: "platform.ca_complete_assignment",
  getDeadlines: "platform.ca_get_deadlines",
  createDeadline: "platform.ca_create_deadline",
  createApprovalTemplate: "platform.ca_create_approval_template",
  useApprovalTemplate: "platform.ca_use_approval_template",
  getVaultBoundary: "platform.ca_get_vault_boundary",
  updateVaultAccess: "platform.ca_update_vault_access",
} as const;

export const CA_CONSOLE_RPC_COUNT = Object.keys(CA_CONSOLE_RPC).length;
