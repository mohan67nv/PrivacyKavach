/// Platform S4.2 — Sharing + E2EE Lifecycle models

// ─── Enums ───────────────────────────────────────────────────────────────────

enum ShareDirection { incoming, outgoing, requested }

enum ShareStatus { pending, active, expired, revoked, rejected }

enum SharePurpose { compliance, collaboration, audit, legalRequest, export, advisory }

enum KeyLifecycleAction {
  rotation,
  recovery,
  escrowDeposit,
  escrowRelease,
  memberRemoval,
  grantCrossWorkspace,
  revokeCrossWorkspace,
}

enum AccessAuditVerdict { permitted, denied, expired, revokedAfterAccess }

enum DownloadLimitation { none, viewOnly, watermarked, timeLimited, deviceLocked }

enum ReencryptGrantStatus { pendingApproval, approved, active, expired, revoked }

// ─── Models ──────────────────────────────────────────────────────────────────

class ShareRecord {
  final String id;
  final String workspaceId;
  final String documentId;
  final ShareDirection direction;
  final ShareStatus status;
  final SharePurpose purpose;
  final String? recipientWorkspaceId;
  final String? recipientUserId;
  final DateTime? expiresAt;
  final DownloadLimitation downloadLimitation;
  final int accessCount;
  final DateTime? lastAccessedAt;

  const ShareRecord({
    required this.id,
    required this.workspaceId,
    required this.documentId,
    required this.direction,
    required this.status,
    required this.purpose,
    this.recipientWorkspaceId,
    this.recipientUserId,
    this.expiresAt,
    required this.downloadLimitation,
    required this.accessCount,
    this.lastAccessedAt,
  });

  bool get isActive => status == ShareStatus.active;
  bool get isExpired => status == ShareStatus.expired;
  bool get isRevoked => status == ShareStatus.revoked;
  bool get isIncoming => direction == ShareDirection.incoming;
  bool get isOutgoing => direction == ShareDirection.outgoing;
  bool get hasExpiry => expiresAt != null;
  bool get isViewOnly => downloadLimitation == DownloadLimitation.viewOnly;
}

class ReencryptionGrant {
  final String id;
  final String sourceWorkspaceId;
  final String targetWorkspaceId;
  final String documentId;
  final ReencryptGrantStatus status;
  final String grantedBy;
  final String? approvedBy;
  final DateTime? expiresAt;
  final String sourceKeyFingerprint;
  final String targetKeyFingerprint;

  const ReencryptionGrant({
    required this.id,
    required this.sourceWorkspaceId,
    required this.targetWorkspaceId,
    required this.documentId,
    required this.status,
    required this.grantedBy,
    this.approvedBy,
    this.expiresAt,
    required this.sourceKeyFingerprint,
    required this.targetKeyFingerprint,
  });

  bool get isPending => status == ReencryptGrantStatus.pendingApproval;
  bool get isApproved => status == ReencryptGrantStatus.approved || status == ReencryptGrantStatus.active;
  bool get isRevoked => status == ReencryptGrantStatus.revoked;
  bool get isCrossWorkspace => sourceWorkspaceId != targetWorkspaceId;
}

class KeyLifecycleEvent {
  final String id;
  final String workspaceId;
  final KeyLifecycleAction action;
  final String keyFingerprint;
  final String actorId;
  final List<String> affectedMembers;
  final String reason;
  final DateTime performedAt;

  const KeyLifecycleEvent({
    required this.id,
    required this.workspaceId,
    required this.action,
    required this.keyFingerprint,
    required this.actorId,
    required this.affectedMembers,
    required this.reason,
    required this.performedAt,
  });

  bool get isRotation => action == KeyLifecycleAction.rotation;
  bool get isRecovery => action == KeyLifecycleAction.recovery;
  bool get isEscrow => action == KeyLifecycleAction.escrowDeposit || action == KeyLifecycleAction.escrowRelease;
  bool get affectsMembers => affectedMembers.isNotEmpty;
}

class AccessAuditEntry {
  final String id;
  final String shareId;
  final String userId;
  final AccessAuditVerdict verdict;
  final DateTime accessedAt;
  final String? ipHash;
  final String? deviceFingerprint;

  const AccessAuditEntry({
    required this.id,
    required this.shareId,
    required this.userId,
    required this.verdict,
    required this.accessedAt,
    this.ipHash,
    this.deviceFingerprint,
  });

  bool get wasPermitted => verdict == AccessAuditVerdict.permitted;
  bool get wasDenied => verdict == AccessAuditVerdict.denied;
}
