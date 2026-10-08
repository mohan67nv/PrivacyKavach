/// Platform S4.6 — Audit Center models

// ─── Enums ──────────────────────────────────────────────────────────────────

enum AuditAction {
  create,
  read,
  update,
  delete,
  share,
  export,
  login,
  logout,
  approve,
  reject,
  escalate,
  configure,
}

enum AuditResult { success, failure, denied, partial, timeout }

enum FilterOperator { eq, neq, contains, startsWith, inList, between, gt, lt }

enum ExportFormat { csv, json, pdf }

enum TamperStatus { intact, tampered, unverified, repairing }

enum RoleScope { owner, admin, auditor, member, viewer }

enum ReplayStatus { pending, running, completed, failed, cancelled }

// ─── Models ─────────────────────────────────────────────────────────────────

class AuditEntry {
  final String id;
  final String workspaceId;
  final String actor;
  final RoleScope role;
  final String device;
  final String ip;
  final DateTime time;
  final AuditAction action;
  final AuditResult result;
  final String reason;
  final String evidence;
  final String resourceType;
  final String resourceId;
  final String prevHash;
  final String entryHash;

  const AuditEntry({
    required this.id,
    required this.workspaceId,
    required this.actor,
    required this.role,
    required this.device,
    required this.ip,
    required this.time,
    required this.action,
    required this.result,
    required this.reason,
    required this.evidence,
    required this.resourceType,
    required this.resourceId,
    required this.prevHash,
    required this.entryHash,
  });

  bool get isSuccess => result == AuditResult.success;
  bool get isDenied => result == AuditResult.denied;
  bool get isFailure => result == AuditResult.failure;
  bool get hasEvidence => evidence.isNotEmpty;
  bool get isChainLinked => prevHash.isNotEmpty;
}

class AuditFilter {
  final String field;
  final FilterOperator operator;
  final dynamic value;

  const AuditFilter({
    required this.field,
    required this.operator,
    required this.value,
  });

  bool get isRangeFilter =>
      operator == FilterOperator.between ||
      operator == FilterOperator.gt ||
      operator == FilterOperator.lt;
}

class AuditQuery {
  final String workspaceId;
  final List<AuditFilter> filters;
  final DateTime? timeFrom;
  final DateTime? timeTo;
  final int limit;
  final int offset;
  final String orderBy;
  final bool ascending;

  const AuditQuery({
    required this.workspaceId,
    required this.filters,
    this.timeFrom,
    this.timeTo,
    required this.limit,
    required this.offset,
    required this.orderBy,
    required this.ascending,
  });

  bool get hasTimeRange => timeFrom != null && timeTo != null;
  bool get hasFilters => filters.isNotEmpty;
  int get filterCount => filters.length;
}

class AuditExport {
  final String id;
  final String workspaceId;
  final ExportFormat format;
  final String status;
  final String? downloadUrl;
  final DateTime requestedAt;
  final DateTime? completedAt;
  final DateTime? expiresAt;
  final int entryCount;

  const AuditExport({
    required this.id,
    required this.workspaceId,
    required this.format,
    required this.status,
    this.downloadUrl,
    required this.requestedAt,
    this.completedAt,
    this.expiresAt,
    required this.entryCount,
  });

  bool get isReady => status == 'ready';
  bool get isFailed => status == 'failed';
  bool get isExpired => status == 'expired';
  bool get hasDownload => downloadUrl != null && downloadUrl!.isNotEmpty;
}

class AuditReplay {
  final String id;
  final String workspaceId;
  final ReplayStatus status;
  final DateTime fromTime;
  final DateTime toTime;
  final int entryCount;
  final int processedCount;
  final DateTime? startedAt;
  final DateTime? completedAt;
  final String? error;

  const AuditReplay({
    required this.id,
    required this.workspaceId,
    required this.status,
    required this.fromTime,
    required this.toTime,
    required this.entryCount,
    required this.processedCount,
    this.startedAt,
    this.completedAt,
    this.error,
  });

  bool get isComplete => status == ReplayStatus.completed;
  bool get isRunning => status == ReplayStatus.running;
  bool get isFailed => status == ReplayStatus.failed;
  double get progress => entryCount > 0 ? processedCount / entryCount : 0.0;
  bool get hasError => error != null && error!.isNotEmpty;
}

class TamperCheck {
  final String id;
  final String workspaceId;
  final TamperStatus status;
  final DateTime checkedAt;
  final DateTime? brokenAt;
  final String? brokenEntryId;
  final int totalChecked;
  final int totalBroken;

  const TamperCheck({
    required this.id,
    required this.workspaceId,
    required this.status,
    required this.checkedAt,
    this.brokenAt,
    this.brokenEntryId,
    required this.totalChecked,
    required this.totalBroken,
  });

  bool get isIntact => status == TamperStatus.intact;
  bool get isTampered => status == TamperStatus.tampered;
  bool get hasBrokenEntries => totalBroken > 0;
  double get integrityPercent =>
      totalChecked > 0 ? (totalChecked - totalBroken) / totalChecked : 1.0;
}

class RoleScopeView {
  final RoleScope roleScope;
  final List<AuditAction> allowedActions;
  final List<String> allowedFields;
  final int maxRetentionDays;

  const RoleScopeView({
    required this.roleScope,
    required this.allowedActions,
    required this.allowedFields,
    required this.maxRetentionDays,
  });

  bool canPerform(AuditAction action) => allowedActions.contains(action);
  bool canSeeField(String field) => allowedFields.contains(field);
  bool get isFullAccess => roleScope == RoleScope.owner;
}
