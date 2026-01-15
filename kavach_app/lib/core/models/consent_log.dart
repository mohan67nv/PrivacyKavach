import 'package:freezed_annotation/freezed_annotation.dart';

part 'consent_log.freezed.dart';
part 'consent_log.g.dart';

/// Consent log entry (immutable audit trail)
@freezed
class ConsentLog with _$ConsentLog {
  const factory ConsentLog({
    required String id,
    required String tenantId,
    String? piiInventoryId,
    required String dataPrincipalPhoneHash,
    required String action,
    String? actorId,
    String? actorRole,
    String? ipAddress,
    String? deviceId,
    Map<String, dynamic>? deviceInfo,
    String? consentMethod,
    String? consentVersion,
    String? languageCode,
    required String logHashSha256,
    String? previousLogHash,
    DateTime? createdAt,
  }) = _ConsentLog;

  factory ConsentLog.fromJson(Map<String, dynamic> json) =>
      _$ConsentLogFromJson(json);
}

/// Consent log extensions
extension ConsentLogExtensions on ConsentLog {
  /// Get display name for action
  String get actionDisplayName {
    const names = {
      'pii_detected_and_vaulted': 'Document Vaulted',
      'consent_requested': 'Consent Requested',
      'consent_granted': 'Consent Granted',
      'consent_denied': 'Consent Denied',
      'consent_withdrawn': 'Consent Withdrawn',
      'data_accessed': 'Data Accessed',
      'data_deleted': 'Data Deleted',
      'erasure_requested': 'Erasure Requested',
      'erasure_completed': 'Erasure Completed',
      'audit_access_granted': 'Audit Access Granted',
      'audit_access_denied': 'Audit Access Denied',
    };
    return names[action] ?? 'Unknown Action';
  }

  /// Get icon for action
  String get actionIcon {
    const icons = {
      'pii_detected_and_vaulted': '🔒',
      'consent_requested': '📨',
      'consent_granted': '✅',
      'consent_denied': '❌',
      'consent_withdrawn': '↩️',
      'data_accessed': '👁️',
      'data_deleted': '🗑️',
      'erasure_requested': '📝',
      'erasure_completed': '✔️',
      'audit_access_granted': '🔓',
      'audit_access_denied': '🚫',
    };
    return icons[action] ?? '📋';
  }
}
