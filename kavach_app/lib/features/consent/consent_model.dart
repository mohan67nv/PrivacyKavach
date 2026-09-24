// ─── Consent Capture Channels ──────────────────────────────────────────────

enum ConsentCaptureChannel {
  mobileApp, webPortal, whatsapp, webhook, bulkImport, offline,
}

// ─── Consent Notice Statuses ──────────────────────────────────────────────

enum ConsentNoticeStatus { draft, published, superseded, archived }

class ConsentNotice {
  final String id;
  final String workspaceId;
  final String purposeCode;
  final int version;
  final ConsentNoticeStatus status;
  final String title;
  final String defaultLocale;
  final String? publishedAt;

  const ConsentNotice({
    required this.id,
    required this.workspaceId,
    required this.purposeCode,
    required this.version,
    required this.status,
    required this.title,
    this.defaultLocale = 'en',
    this.publishedAt,
  });
}

class ConsentNoticeTranslation {
  final String noticeId;
  final String locale;
  final String title;
  final String body;
  final String summary;

  const ConsentNoticeTranslation({
    required this.noticeId,
    required this.locale,
    required this.title,
    required this.body,
    required this.summary,
  });
}

const List<String> kConsentNoticeLocales = [
  'en', 'hi', 'mr', 'ta', 'te', 'kn', 'bn', 'gu', 'ml', 'pa',
];

// ─── Guardian / Minor ─────────────────────────────────────────────────────

enum AgeVerificationMethod {
  selfDeclaration, documentUpload, guardianAttestation, digitalLocker,
}

const int kMinorAgeThreshold = 18;

class GuardianConsent {
  final String consentId;
  final String guardianSubjectRef;
  final String minorSubjectRef;
  final AgeVerificationMethod verificationMethod;
  final bool verified;
  final String? verifiedAt;

  const GuardianConsent({
    required this.consentId,
    required this.guardianSubjectRef,
    required this.minorSubjectRef,
    required this.verificationMethod,
    this.verified = false,
    this.verifiedAt,
  });
}

// ─── Bulk Consent ─────────────────────────────────────────────────────────

enum BulkConsentStatus {
  draft, validating, validated, processing,
  completed, partialFailure, failed, cancelled,
}

enum BulkConsentFormat { csv, xlsx, json }

class BulkConsentJob {
  final String id;
  final String workspaceId;
  final String purposeCode;
  final String noticeId;
  final ConsentCaptureChannel captureChannel;
  final BulkConsentStatus status;
  final int totalRecords;
  final int processedRecords;
  final int failedRecords;
  final BulkConsentFormat format;

  const BulkConsentJob({
    required this.id,
    required this.workspaceId,
    required this.purposeCode,
    required this.noticeId,
    this.captureChannel = ConsentCaptureChannel.bulkImport,
    required this.status,
    this.totalRecords = 0,
    this.processedRecords = 0,
    this.failedRecords = 0,
    this.format = BulkConsentFormat.csv,
  });

  double get progressPercent =>
      totalRecords > 0 ? processedRecords / totalRecords : 0;

  bool get isComplete =>
      status == BulkConsentStatus.completed ||
      status == BulkConsentStatus.failed ||
      status == BulkConsentStatus.cancelled;
}

// ─── Consent Actions ──────────────────────────────────────────────────────

enum ConsentAction {
  requested, granted, denied, renewed,
  withdrawn, expired, archived,
  detailsViewed, noticeViewed,
  bulkImported, webhookReceived,
  guardianVerified, guardianRejected,
}

// ─── Webhook Verification ─────────────────────────────────────────────────

enum WebhookVerificationStatus { pending, verified, rejected, expired }

class WebhookConsentPayload {
  final String subjectRef;
  final String purposeCode;
  final String decision;
  final int noticeVersion;
  final String evidenceHash;
  final String timestamp;

  const WebhookConsentPayload({
    required this.subjectRef,
    required this.purposeCode,
    required this.decision,
    required this.noticeVersion,
    required this.evidenceHash,
    required this.timestamp,
  });
}

// ─── Consent Center Sections ──────────────────────────────────────────────

enum ConsentCenterSection {
  activeConsents, pendingRequests, history,
  notices, bulkOperations, guardianConsents,
  analytics, settings,
}

// ─── Consent Timeline ─────────────────────────────────────────────────────

class ConsentTimelineEntry {
  final String id;
  final String consentId;
  final ConsentAction action;
  final String? fromStatus;
  final String? toStatus;
  final ConsentCaptureChannel captureChannel;
  final String actorRef;
  final String occurredAt;

  const ConsentTimelineEntry({
    required this.id,
    required this.consentId,
    required this.action,
    this.fromStatus,
    this.toStatus,
    required this.captureChannel,
    required this.actorRef,
    required this.occurredAt,
  });
}
