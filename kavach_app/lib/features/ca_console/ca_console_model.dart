/// Platform S4.1 — CA Firm Console models

// ─── Enums ───────────────────────────────────────────────────────────────────

enum ClientStatus { active, onboarding, suspended, offboarded, archived }

enum AssignmentStatus { draft, assigned, inProgress, review, completed, cancelled }

enum AssignmentPriority { low, normal, high, urgent }

enum StaffRole { partner, manager, seniorAssociate, associate, intern, admin }

enum TaxCategory {
  itrIndividual,
  itrBusiness,
  gstMonthly,
  gstQuarterly,
  gstAnnual,
  tdsQuarterly,
  tdsAnnual,
  auditStatutory,
  auditTax,
  rocCompliance,
  advisory,
  other,
}

enum DeadlineStatus { upcoming, dueSoon, overdue, completed, extended, notApplicable }

enum ApprovalTemplateType {
  documentShare,
  filingSubmission,
  feeAdjustment,
  clientOnboarding,
  dataExport,
  deadlineExtension,
}

enum VaultBoundaryType { clientPrivate, firmShared, staffWorkspace }

// ─── Models ──────────────────────────────────────────────────────────────────

class ClientProfile {
  final String id;
  final String workspaceId;
  final String name;
  final ClientStatus status;
  final List<TaxCategory> taxCategories;
  final String assignedStaffId;
  final VaultBoundaryType vaultBoundary;
  final DateTime? onboardedAt;
  final DateTime? nextDeadline;

  const ClientProfile({
    required this.id,
    required this.workspaceId,
    required this.name,
    required this.status,
    required this.taxCategories,
    required this.assignedStaffId,
    required this.vaultBoundary,
    this.onboardedAt,
    this.nextDeadline,
  });

  bool get isActive => status == ClientStatus.active;
  bool get isSuspended => status == ClientStatus.suspended;
  bool get hasUpcomingDeadline => nextDeadline != null;
}

class StaffMember {
  final String id;
  final String workspaceId;
  final String userId;
  final StaffRole role;
  final String displayName;
  final bool active;

  const StaffMember({
    required this.id,
    required this.workspaceId,
    required this.userId,
    required this.role,
    required this.displayName,
    required this.active,
  });

  bool get isPartner => role == StaffRole.partner;
  bool get isManager => role == StaffRole.manager;
  bool get canApprove => role == StaffRole.partner || role == StaffRole.manager;
}

class Assignment {
  final String id;
  final String workspaceId;
  final String clientId;
  final String staffId;
  final TaxCategory taxCategory;
  final AssignmentStatus status;
  final AssignmentPriority priority;
  final String title;
  final DateTime dueDate;
  final DateTime? completedAt;

  const Assignment({
    required this.id,
    required this.workspaceId,
    required this.clientId,
    required this.staffId,
    required this.taxCategory,
    required this.status,
    required this.priority,
    required this.title,
    required this.dueDate,
    this.completedAt,
  });

  bool get isComplete => status == AssignmentStatus.completed;
  bool get isCancelled => status == AssignmentStatus.cancelled;
  bool get isOverdue => !isComplete && !isCancelled && dueDate.isBefore(DateTime.now());
  bool get isUrgent => priority == AssignmentPriority.urgent;
}

class Deadline {
  final String id;
  final String workspaceId;
  final TaxCategory taxCategory;
  final String title;
  final DateTime dueDate;
  final DeadlineStatus status;
  final List<String> clientIds;
  final List<String> assignmentIds;
  final bool statutory;

  const Deadline({
    required this.id,
    required this.workspaceId,
    required this.taxCategory,
    required this.title,
    required this.dueDate,
    required this.status,
    required this.clientIds,
    required this.assignmentIds,
    required this.statutory,
  });

  bool get isOverdue => status == DeadlineStatus.overdue;
  bool get isDueSoon => status == DeadlineStatus.dueSoon;
  bool get isStatutory => statutory;
  int get affectedClientCount => clientIds.length;
}

class ApprovalTemplate {
  final String id;
  final String workspaceId;
  final ApprovalTemplateType type;
  final String name;
  final StaffRole requiredRole;
  final int autoExpireDays;
  final bool reusable;

  const ApprovalTemplate({
    required this.id,
    required this.workspaceId,
    required this.type,
    required this.name,
    required this.requiredRole,
    required this.autoExpireDays,
    required this.reusable,
  });

  bool get isReusable => reusable;
  bool get requiresPartner => requiredRole == StaffRole.partner;
}

class VaultBoundary {
  final String clientId;
  final String workspaceId;
  final VaultBoundaryType boundaryType;
  final List<String> canAccessStaffIds;
  final String encryptionKeyFingerprint;

  const VaultBoundary({
    required this.clientId,
    required this.workspaceId,
    required this.boundaryType,
    required this.canAccessStaffIds,
    required this.encryptionKeyFingerprint,
  });

  bool get isPrivate => boundaryType == VaultBoundaryType.clientPrivate;
  bool get hasAccess => canAccessStaffIds.isNotEmpty;
  bool staffHasAccess(String staffId) => canAccessStaffIds.contains(staffId);
}
