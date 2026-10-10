// =============================================================================
// Security Center — Flutter domain model (S4.7)
// =============================================================================

/// Device trust levels
enum DeviceTrustLevel {
  trusted,
  verified,
  unverified,
  revoked,
  wiped;

  static DeviceTrustLevel fromString(String s) =>
      DeviceTrustLevel.values.firstWhere((e) => e.name == s);
}

/// Session statuses
enum SessionStatus {
  active,
  idle,
  expired,
  revoked;

  static SessionStatus fromString(String s) =>
      SessionStatus.values.firstWhere((e) => e.name == s);
}

/// Encryption classes per document
enum EncryptionClass {
  class1Server('class_1_server'),
  class2E2ee('class_2_e2ee'),
  class3ZeroKnowledge('class_3_zero_knowledge'),
  unencrypted('unencrypted');

  const EncryptionClass(this.value);
  final String value;

  static EncryptionClass fromString(String s) =>
      EncryptionClass.values.firstWhere((e) => e.value == s);
}

/// Key recovery statuses
enum KeyRecoveryStatus {
  recoverable,
  escrowed,
  unrecoverable,
  pendingEscrow('pending_escrow');

  const KeyRecoveryStatus([this._wire]);
  final String? _wire;
  String get wire => _wire ?? name;

  static KeyRecoveryStatus fromString(String s) =>
      KeyRecoveryStatus.values.firstWhere((e) => e.wire == s);
}

/// Recommendation severities
enum RecommendationSeverity {
  critical,
  high,
  medium,
  low,
  informational;

  static RecommendationSeverity fromString(String s) =>
      RecommendationSeverity.values.firstWhere((e) => e.name == s);
}

/// Security event kinds for history timeline
enum SecurityEventKind {
  deviceAdded('device_added'),
  deviceRevoked('device_revoked'),
  deviceWiped('device_wiped'),
  sessionStarted('session_started'),
  sessionRevoked('session_revoked'),
  keyRotated('key_rotated'),
  accessGranted('access_granted'),
  accessRevoked('access_revoked'),
  recommendationIssued('recommendation_issued'),
  recommendationActioned('recommendation_actioned');

  const SecurityEventKind(this.value);
  final String value;

  static SecurityEventKind fromString(String s) =>
      SecurityEventKind.values.firstWhere((e) => e.value == s);
}

/// Remote wipe statuses
enum WipeStatus {
  pending,
  acknowledged,
  completed,
  failed;

  static WipeStatus fromString(String s) =>
      WipeStatus.values.firstWhere((e) => e.name == s);
}

/// Principal types for who-can-read
enum PrincipalType {
  user,
  group,
  service;

  static PrincipalType fromString(String s) =>
      PrincipalType.values.firstWhere((e) => e.name == s);
}

// ─── Models ──────────────────────────────────────────────────────────────────

class DeviceRecord {
  final String id;
  final String workspaceId;
  final String userId;
  final String name;
  final DeviceTrustLevel trustLevel;
  final DateTime lastSeenAt;
  final DateTime enrolledAt;
  final String publicKeyFingerprint;
  final String platform;

  const DeviceRecord({
    required this.id,
    required this.workspaceId,
    required this.userId,
    required this.name,
    required this.trustLevel,
    required this.lastSeenAt,
    required this.enrolledAt,
    required this.publicKeyFingerprint,
    required this.platform,
  });

  factory DeviceRecord.fromJson(Map<String, dynamic> json) => DeviceRecord(
        id: json['id'] as String,
        workspaceId: json['workspace_id'] as String,
        userId: json['user_id'] as String,
        name: json['name'] as String,
        trustLevel: DeviceTrustLevel.fromString(json['trust_level'] as String),
        lastSeenAt: DateTime.parse(json['last_seen_at'] as String),
        enrolledAt: DateTime.parse(json['enrolled_at'] as String),
        publicKeyFingerprint: json['public_key_fingerprint'] as String,
        platform: json['platform'] as String,
      );
}

class SessionRecord {
  final String id;
  final String deviceId;
  final String userId;
  final String workspaceId;
  final SessionStatus status;
  final DateTime startedAt;
  final DateTime lastActiveAt;
  final String? ipAddress;
  final String? userAgent;

  const SessionRecord({
    required this.id,
    required this.deviceId,
    required this.userId,
    required this.workspaceId,
    required this.status,
    required this.startedAt,
    required this.lastActiveAt,
    this.ipAddress,
    this.userAgent,
  });

  factory SessionRecord.fromJson(Map<String, dynamic> json) => SessionRecord(
        id: json['id'] as String,
        deviceId: json['device_id'] as String,
        userId: json['user_id'] as String,
        workspaceId: json['workspace_id'] as String,
        status: SessionStatus.fromString(json['status'] as String),
        startedAt: DateTime.parse(json['started_at'] as String),
        lastActiveAt: DateTime.parse(json['last_active_at'] as String),
        ipAddress: json['ip_address'] as String?,
        userAgent: json['user_agent'] as String?,
      );
}

class EncryptionIndicator {
  final String documentId;
  final String workspaceId;
  final EncryptionClass encryptionClass;
  final int keyVersion;
  final KeyRecoveryStatus recoveryStatus;

  const EncryptionIndicator({
    required this.documentId,
    required this.workspaceId,
    required this.encryptionClass,
    required this.keyVersion,
    required this.recoveryStatus,
  });

  factory EncryptionIndicator.fromJson(Map<String, dynamic> json) =>
      EncryptionIndicator(
        documentId: json['document_id'] as String,
        workspaceId: json['workspace_id'] as String,
        encryptionClass:
            EncryptionClass.fromString(json['encryption_class'] as String),
        keyVersion: json['key_version'] as int,
        recoveryStatus:
            KeyRecoveryStatus.fromString(json['recovery_status'] as String),
      );
}

class WhoCanRead {
  final String documentId;
  final String workspaceId;
  final String principalId;
  final PrincipalType principalType;
  final DateTime grantedAt;
  final DateTime? expiresAt;

  const WhoCanRead({
    required this.documentId,
    required this.workspaceId,
    required this.principalId,
    required this.principalType,
    required this.grantedAt,
    this.expiresAt,
  });

  factory WhoCanRead.fromJson(Map<String, dynamic> json) => WhoCanRead(
        documentId: json['document_id'] as String,
        workspaceId: json['workspace_id'] as String,
        principalId: json['principal_id'] as String,
        principalType:
            PrincipalType.fromString(json['principal_type'] as String),
        grantedAt: DateTime.parse(json['granted_at'] as String),
        expiresAt: json['expires_at'] != null
            ? DateTime.parse(json['expires_at'] as String)
            : null,
      );
}

class SecurityHistoryEntry {
  final String id;
  final String workspaceId;
  final SecurityEventKind eventKind;
  final String actorId;
  final String targetId;
  final DateTime occurredAt;
  final Map<String, dynamic> metadata;

  const SecurityHistoryEntry({
    required this.id,
    required this.workspaceId,
    required this.eventKind,
    required this.actorId,
    required this.targetId,
    required this.occurredAt,
    required this.metadata,
  });

  factory SecurityHistoryEntry.fromJson(Map<String, dynamic> json) =>
      SecurityHistoryEntry(
        id: json['id'] as String,
        workspaceId: json['workspace_id'] as String,
        eventKind: SecurityEventKind.fromString(json['event_kind'] as String),
        actorId: json['actor_id'] as String,
        targetId: json['target_id'] as String,
        occurredAt: DateTime.parse(json['occurred_at'] as String),
        metadata: json['metadata'] as Map<String, dynamic>? ?? {},
      );
}

class SecurityRecommendation {
  final String id;
  final String workspaceId;
  final RecommendationSeverity severity;
  final String title;
  final String description;
  final String? actionUrl;
  final bool dismissed;
  final DateTime createdAt;

  const SecurityRecommendation({
    required this.id,
    required this.workspaceId,
    required this.severity,
    required this.title,
    required this.description,
    this.actionUrl,
    required this.dismissed,
    required this.createdAt,
  });

  factory SecurityRecommendation.fromJson(Map<String, dynamic> json) =>
      SecurityRecommendation(
        id: json['id'] as String,
        workspaceId: json['workspace_id'] as String,
        severity:
            RecommendationSeverity.fromString(json['severity'] as String),
        title: json['title'] as String,
        description: json['description'] as String? ?? '',
        actionUrl: json['action_url'] as String?,
        dismissed: json['dismissed'] as bool? ?? false,
        createdAt: DateTime.parse(json['created_at'] as String),
      );
}

class RemoteWipeOrder {
  final String id;
  final String deviceId;
  final String workspaceId;
  final String orderedBy;
  final WipeStatus status;
  final DateTime orderedAt;
  final DateTime? acknowledgedAt;
  final DateTime? completedAt;

  const RemoteWipeOrder({
    required this.id,
    required this.deviceId,
    required this.workspaceId,
    required this.orderedBy,
    required this.status,
    required this.orderedAt,
    this.acknowledgedAt,
    this.completedAt,
  });

  factory RemoteWipeOrder.fromJson(Map<String, dynamic> json) =>
      RemoteWipeOrder(
        id: json['id'] as String,
        deviceId: json['device_id'] as String,
        workspaceId: json['workspace_id'] as String,
        orderedBy: json['ordered_by'] as String,
        status: WipeStatus.fromString(json['status'] as String),
        orderedAt: DateTime.parse(json['ordered_at'] as String),
        acknowledgedAt: json['acknowledged_at'] != null
            ? DateTime.parse(json['acknowledged_at'] as String)
            : null,
        completedAt: json['completed_at'] != null
            ? DateTime.parse(json['completed_at'] as String)
            : null,
      );
}
