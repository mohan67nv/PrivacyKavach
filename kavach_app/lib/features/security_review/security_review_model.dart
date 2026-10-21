/// Platform S6.4 — Security + Privacy Gate · Flutter domain model
library;

import 'package:flutter_riverpod/flutter_riverpod.dart';

// ─── Enums ───────────────────────────────────────────────────────────────────

enum ReviewType { capabilityReview, externalE2eeReview, penTest, suretyTabletop }

enum ReviewStatus { pending, inProgress, remediationRequired, signedOff }

enum FindingSeverity { low, medium, high, critical }

enum FindingStatus { open, acknowledged, remediated, riskAccepted }

enum TestCategory {
  rls,
  privilegeEscalation,
  offboarding,
  classBoundary,
  metadataLeakage,
  rateLimit,
  secretScanning,
  signedUrl,
  uploadMalware,
  webhookSsrf,
  signatureVerification,
  idempotency,
  mfaBypass,
  supplyChain,
}

enum LegalStatus { underReview, cleared, blocked, conditionalClearance }

// ─── Constants ───────────────────────────────────────────────────────────────

const kReviewTypeCount = 4;
const kReviewStatusCount = 4;
const kFindingSeverityCount = 4;
const kFindingStatusCount = 4;
const kTestCategoryCount = 14;
const kLegalStatusCount = 4;
const kSecurityPrivacyRpcCount = 14;
const kSecurityPrivacyEventCount = 14;
const kSecurityPrivacyPreferenceCount = 4;

// ─── Models ──────────────────────────────────────────────────────────────────

class SecurityReview {
  const SecurityReview({
    required this.id,
    required this.workspaceId,
    required this.reviewType,
    required this.targetName,
    required this.status,
    this.reviewerId,
    this.signedOffAt,
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final String workspaceId;
  final ReviewType reviewType;
  final String targetName;
  final ReviewStatus status;
  final String? reviewerId;
  final DateTime? signedOffAt;
  final DateTime createdAt;
  final DateTime updatedAt;

  bool get isSignedOff => status == ReviewStatus.signedOff;
  bool get requiresRemediation => status == ReviewStatus.remediationRequired;
  bool get isPending => status == ReviewStatus.pending;
}

class SecurityFinding {
  const SecurityFinding({
    required this.id,
    required this.reviewId,
    required this.workspaceId,
    required this.severity,
    required this.description,
    required this.status,
    this.remediationNotes,
    this.remediatedAt,
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final String reviewId;
  final String workspaceId;
  final FindingSeverity severity;
  final String description;
  final FindingStatus status;
  final String? remediationNotes;
  final DateTime? remediatedAt;
  final DateTime createdAt;
  final DateTime updatedAt;

  bool get isOpen => status == FindingStatus.open;
  bool get isCritical => severity == FindingSeverity.critical;
  bool get isResolved =>
      status == FindingStatus.remediated || status == FindingStatus.riskAccepted;
}

class SecurityTestResult {
  const SecurityTestResult({
    required this.id,
    required this.workspaceId,
    required this.category,
    required this.passed,
    required this.testRunner,
    this.executionLog,
    required this.executedAt,
    required this.createdAt,
  });

  final String id;
  final String workspaceId;
  final TestCategory category;
  final bool passed;
  final String testRunner;
  final String? executionLog;
  final DateTime executedAt;
  final DateTime createdAt;

  bool get isFailed => !passed;
}

class LegalDetermination {
  const LegalDetermination({
    required this.id,
    required this.workspaceId,
    required this.jurisdiction,
    required this.topic,
    required this.status,
    required this.counselName,
    this.determinationNotes,
    this.clearedAt,
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final String workspaceId;
  final String jurisdiction;
  final String topic;
  final LegalStatus status;
  final String counselName;
  final String? determinationNotes;
  final DateTime? clearedAt;
  final DateTime createdAt;
  final DateTime updatedAt;

  bool get isCleared => status == LegalStatus.cleared;
  bool get isBlocked => status == LegalStatus.blocked;
}

class SbomEntry {
  const SbomEntry({
    required this.id,
    required this.workspaceId,
    required this.packageName,
    required this.version,
    required this.licenseType,
    required this.vulnerabilityCount,
    required this.criticalVulnerabilityCount,
    required this.lastScannedAt,
    required this.createdAt,
  });

  final String id;
  final String workspaceId;
  final String packageName;
  final String version;
  final String licenseType;
  final int vulnerabilityCount;
  final int criticalVulnerabilityCount;
  final DateTime lastScannedAt;
  final DateTime createdAt;

  bool get hasCriticalVulnerabilities => criticalVulnerabilityCount > 0;
  bool get isClean => vulnerabilityCount == 0;
}

// ─── Providers ───────────────────────────────────────────────────────────────

final securityReviewsProvider = StateProvider<List<SecurityReview>>((_) => []);
final securityFindingsProvider = StateProvider<List<SecurityFinding>>((_) => []);
final securityTestResultsProvider = StateProvider<List<SecurityTestResult>>((_) => []);
final legalDeterminationsProvider = StateProvider<List<LegalDetermination>>((_) => []);
final sbomEntriesProvider = StateProvider<List<SbomEntry>>((_) => []);

final pendingReviewsProvider = Provider<List<SecurityReview>>((ref) {
  return ref.watch(securityReviewsProvider).where((r) => r.isPending).toList();
});

final criticalFindingsProvider = Provider<List<SecurityFinding>>((ref) {
  return ref.watch(securityFindingsProvider).where((f) => f.isCritical && f.isOpen).toList();
});

final failedSecurityTestsProvider = Provider<List<SecurityTestResult>>((ref) {
  return ref.watch(securityTestResultsProvider).where((t) => t.isFailed).toList();
});
