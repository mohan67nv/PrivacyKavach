// =============================================================================
// Platform · B3 Mission Control + Activity Center (S2.5)
//
// Dashboard assembly, hero/My Day/role widgets, trend drill-down,
// Activity Center search/filter/export, org status live-update.
// =============================================================================

// ─── D12 Default Widgets (the five canonical defaults) ─────────────────────

export const D12_DEFAULT_WIDGET_IDS = [
  "hero_summary",
  "my_day",
  "recent_activity",
  "quick_actions",
  "role_status",
] as const;
export type D12DefaultWidgetId = typeof D12_DEFAULT_WIDGET_IDS[number];

// ─── New Widgets (added by S2.5 to the existing 15 from S1.7) ─────────────

export interface HeroWidget {
  workspaceId: string;
  privacyScore: number;
  privacyGrade: string;
  scoreTrend: "improving" | "stable" | "declining";
  documentsTotal: number;
  documentsProtected: number;
  activeConsents: number;
  pendingActions: number;
}

export interface MyDayWidget {
  workspaceId: string;
  greeting: string;
  todayActions: MyDayAction[];
  urgentCount: number;
  upcomingExpirations: number;
  recentScans: number;
}

export interface MyDayAction {
  id: string;
  type: MyDayActionType;
  title: string;
  priority: "urgent" | "normal" | "low";
  dueAt?: string;
}

export const MY_DAY_ACTION_TYPES = [
  "consent_expiring",
  "document_review",
  "approval_pending",
  "scan_recommended",
  "retention_due",
  "risk_alert",
  "invitation_pending",
  "report_ready",
] as const;
export type MyDayActionType = typeof MY_DAY_ACTION_TYPES[number];

export interface RoleStatusWidget {
  workspaceId: string;
  role: string;
  memberCount: number;
  recentChanges: RoleChange[];
  pendingInvitations: number;
  orgHealth: OrgHealthStatus;
}

export interface RoleChange {
  userId: string;
  action: "added" | "removed" | "role_changed";
  role: string;
  occurredAt: string;
}

export const ORG_HEALTH_STATUSES = ["healthy", "attention", "warning", "critical"] as const;
export type OrgHealthStatus = typeof ORG_HEALTH_STATUSES[number];

// ─── Trend Drill-Down ──────────────────────────────────────────────────────

export const TREND_DRILL_DOWN_PERIODS = [
  "7d",
  "30d",
  "90d",
  "180d",
  "1y",
] as const;
export type TrendDrillDownPeriod = typeof TREND_DRILL_DOWN_PERIODS[number];

export const TREND_DRILL_DOWN_METRICS = [
  "privacy_score",
  "document_count",
  "consent_coverage",
  "risk_level",
  "scan_volume",
  "storage_usage",
] as const;
export type TrendDrillDownMetric = typeof TREND_DRILL_DOWN_METRICS[number];

export interface TrendDataPoint {
  timestamp: string;
  value: number;
  label?: string;
}

export interface TrendDrillDown {
  metric: TrendDrillDownMetric;
  period: TrendDrillDownPeriod;
  dataPoints: TrendDataPoint[];
  changePercent: number;
  changeDirection: "up" | "down" | "flat";
}

// ─── Activity Center ───────────────────────────────────────────────────────

export const ACTIVITY_CATEGORIES = [
  "all",
  "security",
  "consent",
  "document",
  "scan",
  "membership",
  "settings",
  "system",
] as const;
export type ActivityCategory = typeof ACTIVITY_CATEGORIES[number];

export const ACTIVITY_SEVERITIES = [
  "info",
  "warning",
  "error",
  "critical",
] as const;
export type ActivitySeverity = typeof ACTIVITY_SEVERITIES[number];

export interface ActivityEntry {
  id: string;
  workspaceId: string;
  category: ActivityCategory;
  severity: ActivitySeverity;
  title: string;
  description: string;
  actorId?: string;
  actorName?: string;
  entityType?: string;
  entityId?: string;
  metadata?: Record<string, unknown>;
  occurredAt: string;
}

export const ACTIVITY_EXPORT_FORMATS = ["csv", "json", "pdf"] as const;
export type ActivityExportFormat = typeof ACTIVITY_EXPORT_FORMATS[number];

export interface ActivityFilter {
  categories?: ActivityCategory[];
  severities?: ActivitySeverity[];
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  actorId?: string;
}

// ─── Organization Status (live-update, role-sensitive) ────────────────────

export const ORG_STATUS_SECTIONS = [
  "member_overview",
  "role_distribution",
  "recent_changes",
  "pending_invitations",
  "workspace_health",
  "compliance_summary",
] as const;
export type OrgStatusSection = typeof ORG_STATUS_SECTIONS[number];

export interface OrgStatusSnapshot {
  workspaceId: string;
  totalMembers: number;
  activeMembers: number;
  pendingInvitations: number;
  roleDistribution: Record<string, number>;
  health: OrgHealthStatus;
  lastUpdatedAt: string;
}

// ─── Dashboard Assembly (tying together layout + widgets) ─────────────────

export const DASHBOARD_MODES = ["standard", "compact", "focus"] as const;
export type DashboardMode = typeof DASHBOARD_MODES[number];

export interface DashboardConfig {
  workspaceId: string;
  mode: DashboardMode;
  defaultWidgets: readonly string[];
  pinnedWidgets: string[];
  hiddenWidgets: string[];
}

// ─── Mission Control RPC ───────────────────────────────────────────────────

export const DASHBOARD_RPC = {
  getHeroSummary: "get_hero_summary",
  getMyDay: "get_my_day",
  getRoleStatus: "get_role_status",
  getTrendDrillDown: "get_trend_drill_down",
  getActivityFeed: "get_activity_feed",
  searchActivity: "search_activity",
  exportActivity: "export_activity",
  getOrgStatus: "get_org_status",
  getDashboardConfig: "get_dashboard_config",
  updateDashboardMode: "update_dashboard_mode",
  markActivityRead: "mark_activity_read",
  dismissActivity: "dismiss_activity",
} as const;

export const DASHBOARD_RPC_COUNT = Object.keys(DASHBOARD_RPC).length;
