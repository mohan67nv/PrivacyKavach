/// Platform S4.5 — Reports & Evidence models

enum ReportType { privacySummary, dpdpCompliance, clientPortfolio, auditTrail, breachIncident, ropaRegister, consentStatus, rightsFulfillment }
enum ReportFormat { pdf, csv, excel, json }
enum ReportStatus { scheduled, generating, ready, delivered, expired, failed }
enum ScheduleFrequency { once, daily, weekly, monthly, quarterly, annually }
enum EvidenceStatus { collecting, sealed, verified, tampered, expired }
enum EvidenceBundleType { dsarCompletion, breachNotification, consentProof, auditExport, complianceCertificate, grievanceResolution }

class Report {
  final String id;
  final String workspaceId;
  final ReportType type;
  final ReportFormat format;
  final ReportStatus status;
  final int version;
  final String title;
  final DateTime? generatedAt;
  final DateTime? expiresAt;
  final String? contentHash;
  final int? sizeBytes;

  const Report({
    required this.id, required this.workspaceId, required this.type,
    required this.format, required this.status, required this.version,
    required this.title, this.generatedAt, this.expiresAt, this.contentHash, this.sizeBytes,
  });

  bool get isReady => status == ReportStatus.ready;
  bool get isExpired => status == ReportStatus.expired;
  bool get hasFailed => status == ReportStatus.failed;
  bool get isReproducible => contentHash != null && contentHash!.isNotEmpty;
}

class ReportSchedule {
  final String id;
  final String workspaceId;
  final ReportType reportType;
  final ReportFormat format;
  final ScheduleFrequency frequency;
  final DateTime nextRunAt;
  final List<String> recipientIds;
  final String purposeScope;
  final bool enabled;

  const ReportSchedule({
    required this.id, required this.workspaceId, required this.reportType,
    required this.format, required this.frequency, required this.nextRunAt,
    required this.recipientIds, required this.purposeScope, required this.enabled,
  });

  bool get isActive => enabled;
  bool get isRecurring => frequency != ScheduleFrequency.once;
}

class EvidenceBundle {
  final String id;
  final String workspaceId;
  final EvidenceBundleType bundleType;
  final String entityId;
  final EvidenceStatus status;
  final List<String> artifacts;
  final String sealHash;
  final DateTime? sealedAt;
  final DateTime? verifiedAt;
  final DateTime? tamperedAt;
  final DateTime? expiresAt;

  const EvidenceBundle({
    required this.id, required this.workspaceId, required this.bundleType,
    required this.entityId, required this.status, required this.artifacts,
    required this.sealHash, this.sealedAt, this.verifiedAt, this.tamperedAt, this.expiresAt,
  });

  bool get isSealed => status == EvidenceStatus.sealed || status == EvidenceStatus.verified;
  bool get isTampered => status == EvidenceStatus.tampered;
  bool get isVerified => status == EvidenceStatus.verified;
  bool get isIntact => !isTampered;
}

class EvidenceCertificate {
  final String id;
  final String bundleId;
  final String workspaceId;
  final String issuerFingerprint;
  final String signatureHash;
  final DateTime issuedAt;
  final DateTime validUntil;
  final List<String> chainOfCustody;

  const EvidenceCertificate({
    required this.id, required this.bundleId, required this.workspaceId,
    required this.issuerFingerprint, required this.signatureHash,
    required this.issuedAt, required this.validUntil, required this.chainOfCustody,
  });

  bool get isValid => validUntil.isAfter(DateTime.now());
  bool get hasChain => chainOfCustody.isNotEmpty;
}
