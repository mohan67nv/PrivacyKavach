/// Platform S4.4 — Compliance Center models

enum GrievanceStatus { submitted, acknowledged, investigating, resolved, escalated, closed }
enum BreachSeverity { low, medium, high, critical }
enum BreachStatus { detected, assessing, contained, notifying, notified, remediated, closed }
enum NotificationChannel { email, sms, whatsapp, inApp, postal }
enum RopaCategory { collection, storage, processing, sharing, deletion, crossBorder }
enum PolicyDocStatus { draft, underReview, approved, published, archived }
enum ConsentChannel { webForm, whatsapp, sms, inApp, guardian, verbalRecorded }
enum TemplateLanguage { en, hi, ta, te, mr, bn, gu, kn }
enum StatutoryTimerType { breachNotification72h, dsarResponse30d, grievanceAcknowledgement48h, grievanceResolution30d, consentWithdrawal7d, dataRetentionExpiry }

class Grievance {
  final String id;
  final String workspaceId;
  final GrievanceStatus status;
  final String submitterEmail;
  final String subject;
  final String description;
  final DateTime? acknowledgedAt;
  final DateTime? resolvedAt;
  final DateTime deadlineAt;

  const Grievance({
    required this.id, required this.workspaceId, required this.status,
    required this.submitterEmail, required this.subject, required this.description,
    this.acknowledgedAt, this.resolvedAt, required this.deadlineAt,
  });

  bool get isResolved => status == GrievanceStatus.resolved || status == GrievanceStatus.closed;
  bool get isEscalated => status == GrievanceStatus.escalated;
  bool get isOverdue => !isResolved && deadlineAt.isBefore(DateTime.now());
}

class BreachAssessment {
  final String id;
  final String workspaceId;
  final BreachSeverity severity;
  final BreachStatus status;
  final int affectedCount;
  final List<String> dataCategories;
  final DateTime detectedAt;
  final DateTime? containedAt;
  final DateTime? notifiedAt;
  final List<NotificationChannel> notificationChannels;
  final bool regulatorNotified;

  const BreachAssessment({
    required this.id, required this.workspaceId, required this.severity,
    required this.status, required this.affectedCount, required this.dataCategories,
    required this.detectedAt, this.containedAt, this.notifiedAt,
    required this.notificationChannels, required this.regulatorNotified,
  });

  bool get isCritical => severity == BreachSeverity.critical;
  bool get isContained => containedAt != null;
  bool get isNotified => notifiedAt != null;
  bool get requiresRegulatorNotification => severity == BreachSeverity.critical || severity == BreachSeverity.high;
}

class RopaEntry {
  final String id;
  final String workspaceId;
  final RopaCategory category;
  final String purpose;
  final List<String> dataCategories;
  final String legalBasis;
  final int retentionDays;
  final bool crossBorder;
  final DateTime lastReviewedAt;

  const RopaEntry({
    required this.id, required this.workspaceId, required this.category,
    required this.purpose, required this.dataCategories, required this.legalBasis,
    required this.retentionDays, required this.crossBorder, required this.lastReviewedAt,
  });

  bool get isCrossBorder => crossBorder;
  bool get needsReview => DateTime.now().difference(lastReviewedAt).inDays > 90;
}

class PolicyDocument {
  final String id;
  final String workspaceId;
  final String title;
  final int version;
  final PolicyDocStatus status;
  final TemplateLanguage language;
  final String contentHash;
  final DateTime? publishedAt;
  final String? approvedBy;

  const PolicyDocument({
    required this.id, required this.workspaceId, required this.title,
    required this.version, required this.status, required this.language,
    required this.contentHash, this.publishedAt, this.approvedBy,
  });

  bool get isPublished => status == PolicyDocStatus.published;
  bool get isDraft => status == PolicyDocStatus.draft;
  bool get isApproved => approvedBy != null;
}

class ConsentTemplate {
  final String id;
  final String workspaceId;
  final ConsentChannel channel;
  final TemplateLanguage language;
  final String purpose;
  final String templateBody;
  final bool guardianRequired;
  final int version;

  const ConsentTemplate({
    required this.id, required this.workspaceId, required this.channel,
    required this.language, required this.purpose, required this.templateBody,
    required this.guardianRequired, required this.version,
  });

  bool get isGuardianConsent => guardianRequired;
  bool get isWhatsApp => channel == ConsentChannel.whatsapp;
}

class StatutoryTimer {
  final String id;
  final String workspaceId;
  final StatutoryTimerType timerType;
  final String entityId;
  final DateTime startedAt;
  final DateTime deadlineAt;
  final DateTime? completedAt;
  final bool breached;

  const StatutoryTimer({
    required this.id, required this.workspaceId, required this.timerType,
    required this.entityId, required this.startedAt, required this.deadlineAt,
    this.completedAt, required this.breached,
  });

  bool get isActive => completedAt == null && !breached;
  bool get isBreached => breached;
  bool get isCompleted => completedAt != null;
}
