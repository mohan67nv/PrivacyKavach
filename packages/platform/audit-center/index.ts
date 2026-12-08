// =============================================================================
// Platform · Audit Center (S4.6)
//
// Timeline/query/detail/filter/export/replay administration with tamper
// detection, hash-chain integrity, and role-scoped views.
// =============================================================================

// ─── Entry Actions ──────────────────────────────────────────────────────────
export const AUDIT_ACTIONS = [
  "create",
  "read",
  "update",
  "delete",
  "share",
  "export",
  "login",
  "logout",
  "approve",
  "reject",
  "escalate",
  "configure",
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

// ─── Entry Results ──────────────────────────────────────────────────────────
export const AUDIT_RESULTS = [
  "success",
  "failure",
  "denied",
  "partial",
  "timeout",
] as const;
export type AuditResult = (typeof AUDIT_RESULTS)[number];

// ─── Filter Operators ───────────────────────────────────────────────────────
export const FILTER_OPERATORS = [
  "eq",
  "neq",
  "contains",
  "starts_with",
  "in",
  "between",
  "gt",
  "lt",
] as const;
export type FilterOperator = (typeof FILTER_OPERATORS)[number];

// ─── Export Formats ─────────────────────────────────────────────────────────
export const EXPORT_FORMATS = [
  "csv",
  "json",
  "pdf",
] as const;
export type ExportFormat = (typeof EXPORT_FORMATS)[number];

// ─── Tamper Statuses ────────────────────────────────────────────────────────
export const TAMPER_STATUSES = [
  "intact",
  "tampered",
  "unverified",
  "repairing",
] as const;
export type TamperStatus = (typeof TAMPER_STATUSES)[number];

// ─── Role Scopes ────────────────────────────────────────────────────────────
export const ROLE_SCOPES = [
  "owner",
  "admin",
  "auditor",
  "member",
  "viewer",
] as const;
export type RoleScope = (typeof ROLE_SCOPES)[number];

// ─── Replay Statuses ────────────────────────────────────────────────────────
export const REPLAY_STATUSES = [
  "pending",
  "running",
  "completed",
  "failed",
  "cancelled",
] as const;
export type ReplayStatus = (typeof REPLAY_STATUSES)[number];

// ─── Interfaces ─────────────────────────────────────────────────────────────

export interface AuditEntry {
  id: string;
  workspaceId: string;
  actor: string;
  role: RoleScope;
  device: string;
  ip: string;
  time: string;
  action: AuditAction;
  result: AuditResult;
  reason: string;
  evidence: string;
  resourceType: string;
  resourceId: string;
  prevHash: string;
  entryHash: string;
}

export interface AuditFilter {
  field: string;
  operator: FilterOperator;
  value: string | string[];
}

export interface AuditQuery {
  workspaceId: string;
  filters: AuditFilter[];
  timeFrom?: string;
  timeTo?: string;
  limit: number;
  offset: number;
  orderBy: string;
  orderDir: "asc" | "desc";
}

export interface AuditExport {
  id: string;
  workspaceId: string;
  format: ExportFormat;
  query: AuditQuery;
  status: "pending" | "generating" | "ready" | "expired" | "failed";
  downloadUrl?: string;
  requestedAt: string;
  completedAt?: string;
  expiresAt?: string;
  entryCount: number;
}

export interface AuditReplay {
  id: string;
  workspaceId: string;
  status: ReplayStatus;
  fromTime: string;
  toTime: string;
  entryCount: number;
  processedCount: number;
  startedAt?: string;
  completedAt?: string;
  error?: string;
}

export interface TamperCheck {
  id: string;
  workspaceId: string;
  status: TamperStatus;
  checkedAt: string;
  brokenAt?: string;
  brokenEntryId?: string;
  totalChecked: number;
  totalBroken: number;
}

export interface RoleScopeView {
  roleScope: RoleScope;
  allowedActions: AuditAction[];
  allowedFields: string[];
  maxRetentionDays: number;
}

// ─── RPC ────────────────────────────────────────────────────────────────────
export const AUDIT_CENTER_RPC = {
  queryEntries: "platform.audit_center_query_entries",
  getEntry: "platform.audit_center_get_entry",
  getTimeline: "platform.audit_center_get_timeline",
  createFilter: "platform.audit_center_create_filter",
  exportEntries: "platform.audit_center_export_entries",
  getExport: "platform.audit_center_get_export",
  startReplay: "platform.audit_center_start_replay",
  getReplay: "platform.audit_center_get_replay",
  cancelReplay: "platform.audit_center_cancel_replay",
  runTamperCheck: "platform.audit_center_run_tamper_check",
  getTamperStatus: "platform.audit_center_get_tamper_status",
  getRoleScopeView: "platform.audit_center_get_role_scope_view",
  listRoleScopeViews: "platform.audit_center_list_role_scope_views",
  updateRoleScopeView: "platform.audit_center_update_role_scope_view",
} as const;

export const AUDIT_CENTER_RPC_COUNT = Object.keys(AUDIT_CENTER_RPC).length;
