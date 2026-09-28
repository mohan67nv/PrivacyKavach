import 'package:flutter/foundation.dart';

// ─── D12 Default Widgets ───────────────────────────────────────────────────

const kD12DefaultWidgetIds = [
  'hero_summary',
  'my_day',
  'recent_activity',
  'quick_actions',
  'role_status',
];

// ─── Dashboard Modes ───────────────────────────────────────────────────────

enum DashboardMode { standard, compact, focus }

// ─── My Day Action Types ───────────────────────────────────────────────────

enum MyDayActionType {
  consentExpiring,
  documentReview,
  approvalPending,
  scanRecommended,
  retentionDue,
  riskAlert,
  invitationPending,
  reportReady,
}

// ─── My Day Action ─────────────────────────────────────────────────────────

enum ActionPriority { urgent, normal, low }

@immutable
class MyDayAction {
  final String id;
  final MyDayActionType type;
  final String title;
  final ActionPriority priority;
  final String? dueAt;

  const MyDayAction({
    required this.id,
    required this.type,
    required this.title,
    this.priority = ActionPriority.normal,
    this.dueAt,
  });
}

// ─── Hero Widget ───────────────────────────────────────────────────────────

@immutable
class HeroSummary {
  final String workspaceId;
  final double privacyScore;
  final String privacyGrade;
  final String scoreTrend;
  final int documentsTotal;
  final int documentsProtected;
  final int activeConsents;
  final int pendingActions;

  const HeroSummary({
    required this.workspaceId,
    required this.privacyScore,
    required this.privacyGrade,
    required this.scoreTrend,
    this.documentsTotal = 0,
    this.documentsProtected = 0,
    this.activeConsents = 0,
    this.pendingActions = 0,
  });
}

// ─── My Day Widget ─────────────────────────────────────────────────────────

@immutable
class MyDaySummary {
  final String workspaceId;
  final String greeting;
  final List<MyDayAction> todayActions;
  final int urgentCount;
  final int upcomingExpirations;
  final int recentScans;

  const MyDaySummary({
    required this.workspaceId,
    required this.greeting,
    this.todayActions = const [],
    this.urgentCount = 0,
    this.upcomingExpirations = 0,
    this.recentScans = 0,
  });
}

// ─── Org Health ────────────────────────────────────────────────────────────

enum OrgHealthStatus { healthy, attention, warning, critical }

// ─── Role Change ───────────────────────────────────────────────────────────

enum RoleChangeAction { added, removed, roleChanged }

@immutable
class RoleChange {
  final String userId;
  final RoleChangeAction action;
  final String role;
  final String occurredAt;

  const RoleChange({
    required this.userId,
    required this.action,
    required this.role,
    required this.occurredAt,
  });
}

// ─── Role Status Widget ───────────────────────────────────────────────────

@immutable
class RoleStatus {
  final String workspaceId;
  final String role;
  final int memberCount;
  final List<RoleChange> recentChanges;
  final int pendingInvitations;
  final OrgHealthStatus orgHealth;

  const RoleStatus({
    required this.workspaceId,
    required this.role,
    this.memberCount = 0,
    this.recentChanges = const [],
    this.pendingInvitations = 0,
    this.orgHealth = OrgHealthStatus.healthy,
  });
}

// ─── Trend Drill-Down ──────────────────────────────────────────────────────

const kTrendPeriods = ['7d', '30d', '90d', '180d', '1y'];

enum TrendMetric {
  privacyScore,
  documentCount,
  consentCoverage,
  riskLevel,
  scanVolume,
  storageUsage,
}

enum TrendDirection { up, down, flat }

@immutable
class TrendDataPoint {
  final String timestamp;
  final double value;
  final String? label;

  const TrendDataPoint({
    required this.timestamp,
    required this.value,
    this.label,
  });
}

@immutable
class TrendDrillDown {
  final TrendMetric metric;
  final String period;
  final List<TrendDataPoint> dataPoints;
  final double changePercent;
  final TrendDirection changeDirection;

  const TrendDrillDown({
    required this.metric,
    required this.period,
    this.dataPoints = const [],
    this.changePercent = 0,
    this.changeDirection = TrendDirection.flat,
  });
}

// ─── Activity Center ───────────────────────────────────────────────────────

enum ActivityCategory {
  all,
  security,
  consent,
  document,
  scan,
  membership,
  settings,
  system,
}

enum ActivitySeverity { info, warning, error, critical }

@immutable
class ActivityEntry {
  final String id;
  final String workspaceId;
  final ActivityCategory category;
  final ActivitySeverity severity;
  final String title;
  final String description;
  final String? actorId;
  final String? actorName;
  final String? entityType;
  final String? entityId;
  final String occurredAt;
  final bool read;
  final bool dismissed;

  const ActivityEntry({
    required this.id,
    required this.workspaceId,
    required this.category,
    required this.severity,
    required this.title,
    this.description = '',
    this.actorId,
    this.actorName,
    this.entityType,
    this.entityId,
    required this.occurredAt,
    this.read = false,
    this.dismissed = false,
  });
}

enum ActivityExportFormat { csv, json, pdf }

@immutable
class ActivityFilter {
  final List<ActivityCategory>? categories;
  final List<ActivitySeverity>? severities;
  final String? dateFrom;
  final String? dateTo;
  final String? search;
  final String? actorId;

  const ActivityFilter({
    this.categories,
    this.severities,
    this.dateFrom,
    this.dateTo,
    this.search,
    this.actorId,
  });
}

// ─── Org Status Sections ───────────────────────────────────────────────────

enum OrgStatusSection {
  memberOverview,
  roleDistribution,
  recentChanges,
  pendingInvitations,
  workspaceHealth,
  complianceSummary,
}

// ─── Org Status Snapshot ───────────────────────────────────────────────────

@immutable
class OrgStatusSnapshot {
  final String workspaceId;
  final int totalMembers;
  final int activeMembers;
  final int pendingInvitations;
  final Map<String, int> roleDistribution;
  final OrgHealthStatus health;
  final String lastUpdatedAt;

  const OrgStatusSnapshot({
    required this.workspaceId,
    this.totalMembers = 0,
    this.activeMembers = 0,
    this.pendingInvitations = 0,
    this.roleDistribution = const {},
    this.health = OrgHealthStatus.healthy,
    required this.lastUpdatedAt,
  });
}

// ─── Dashboard Config ──────────────────────────────────────────────────────

@immutable
class DashboardConfig {
  final String workspaceId;
  final DashboardMode mode;
  final List<String> defaultWidgets;
  final List<String> pinnedWidgets;
  final List<String> hiddenWidgets;

  const DashboardConfig({
    required this.workspaceId,
    this.mode = DashboardMode.standard,
    this.defaultWidgets = const [],
    this.pinnedWidgets = const [],
    this.hiddenWidgets = const [],
  });
}
