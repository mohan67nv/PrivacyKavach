/// Platform S4.3 — Rights + Complete DSAR models

enum DsarRequestType { access, rectification, erasure, portability, restriction, objection, withdrawal }

enum DsarStage {
  intake,
  identityVerification,
  locate,
  review,
  package,
  export_,
  delete_,
  reject,
  respond,
  certificate,
  closed,
}

enum VerificationMethod { emailOtp, phoneOtp, governmentId, knowledgeBased, inPerson }

enum LegalHoldReason { litigation, regulatoryInvestigation, auditRequirement, taxRetention, contractualObligation }

enum ExemptionType { legalObligation, publicInterest, legitimateInterest, contractualNecessity, vitalInterest, manifestlyUnfounded }

enum ErasureTarget { searchIndex, knowledgeGraph, aiTraining, reports, connectors, deviceCache, vault, backups }

enum ErasureStatus { pending, inProgress, completed, failed, held }

class DsarRequest {
  final String id;
  final String workspaceId;
  final DsarRequestType requestType;
  final DsarStage stage;
  final String subjectEmail;
  final String subjectName;
  final VerificationMethod? verificationMethod;
  final DateTime? verifiedAt;
  final LegalHoldReason? legalHold;
  final ExemptionType? exemption;
  final String? exemptionExplanation;
  final DateTime deadlineAt;
  final DateTime submittedAt;
  final DateTime? completedAt;

  const DsarRequest({
    required this.id,
    required this.workspaceId,
    required this.requestType,
    required this.stage,
    required this.subjectEmail,
    required this.subjectName,
    this.verificationMethod,
    this.verifiedAt,
    this.legalHold,
    this.exemption,
    this.exemptionExplanation,
    required this.deadlineAt,
    required this.submittedAt,
    this.completedAt,
  });

  bool get isVerified => verifiedAt != null;
  bool get isCompleted => stage == DsarStage.closed;
  bool get isRejected => stage == DsarStage.reject;
  bool get hasLegalHold => legalHold != null;
  bool get hasExemption => exemption != null;
  bool get isOverdue => !isCompleted && deadlineAt.isBefore(DateTime.now());
  bool get isErasure => requestType == DsarRequestType.erasure;
}

class ErasurePropagation {
  final String id;
  final String dsarId;
  final ErasureTarget target;
  final ErasureStatus status;
  final int itemCount;
  final int erasedCount;
  final String? heldReason;
  final DateTime? startedAt;
  final DateTime? completedAt;

  const ErasurePropagation({
    required this.id,
    required this.dsarId,
    required this.target,
    required this.status,
    required this.itemCount,
    required this.erasedCount,
    this.heldReason,
    this.startedAt,
    this.completedAt,
  });

  bool get isComplete => status == ErasureStatus.completed;
  bool get isHeld => status == ErasureStatus.held;
  bool get isFailed => status == ErasureStatus.failed;
  double get progress => itemCount > 0 ? erasedCount / itemCount : 0.0;
}

class DsarCertificate {
  final String id;
  final String dsarId;
  final String workspaceId;
  final DsarRequestType requestType;
  final String subjectName;
  final List<DsarStage> completedStages;
  final List<ErasureTarget> erasureTargets;
  final bool allPropagationsComplete;
  final DateTime issuedAt;
  final DateTime? expiresAt;
  final String signatureHash;

  const DsarCertificate({
    required this.id,
    required this.dsarId,
    required this.workspaceId,
    required this.requestType,
    required this.subjectName,
    required this.completedStages,
    required this.erasureTargets,
    required this.allPropagationsComplete,
    required this.issuedAt,
    this.expiresAt,
    required this.signatureHash,
  });

  bool get isValid => allPropagationsComplete && signatureHash.isNotEmpty;
  bool get coversAllTargets => erasureTargets.length == ErasureTarget.values.length;
}

class LegalHold {
  final String id;
  final String workspaceId;
  final LegalHoldReason reason;
  final List<String> documentIds;
  final DateTime holdStartedAt;
  final DateTime? holdExpiresAt;
  final String createdBy;
  final String explanation;

  const LegalHold({
    required this.id,
    required this.workspaceId,
    required this.reason,
    required this.documentIds,
    required this.holdStartedAt,
    this.holdExpiresAt,
    required this.createdBy,
    required this.explanation,
  });

  bool get isActive => holdExpiresAt == null || holdExpiresAt!.isAfter(DateTime.now());
  bool get hasExplanation => explanation.isNotEmpty;
  int get documentCount => documentIds.length;
}
