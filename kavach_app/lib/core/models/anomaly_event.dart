import 'package:freezed_annotation/freezed_annotation.dart';

part 'anomaly_event.freezed.dart';
part 'anomaly_event.g.dart';

/// Security anomaly event model
@freezed
class AnomalyEvent with _$AnomalyEvent {
  const factory AnomalyEvent({
    required String id,
    required String tenantId,
    String? profileId,
    required String anomalyType,
    required String severity,
    String? description,
    Map<String, dynamic>? details,
    String? fileInvolved,
    String? deviceId,
    String? ipAddress,
    @Default(false) bool resolved,
    String? resolvedBy,
    DateTime? resolvedAt,
    String? resolutionNotes,
    DateTime? createdAt,
  }) = _AnomalyEvent;

  factory AnomalyEvent.fromJson(Map<String, dynamic> json) =>
      _$AnomalyEventFromJson(json);
}

/// Anomaly event extensions
extension AnomalyEventExtensions on AnomalyEvent {
  /// Check if high severity
  bool get isHighSeverity => severity == 'high' || severity == 'critical';
  bool get isCritical => severity == 'critical';
  
  /// Get display name for anomaly type
  String get anomalyTypeDisplayName {
    const names = {
      'screenshot_attempt': 'Screenshot Attempt',
      'screen_recording_attempt': 'Screen Recording Attempt',
      'unauthorized_access': 'Unauthorized Access',
      'bulk_download_attempt': 'Bulk Download Attempt',
      'suspicious_deletion': 'Suspicious Deletion',
      'device_compromised': 'Device Compromised',
      'root_detected': 'Root/Jailbreak Detected',
      'unusual_location': 'Unusual Location',
      'multiple_devices': 'Multiple Devices',
    };
    return names[anomalyType] ?? 'Unknown';
  }

  /// Get icon for anomaly type
  String get anomalyTypeIcon {
    const icons = {
      'screenshot_attempt': '📸',
      'screen_recording_attempt': '🎬',
      'unauthorized_access': '🚫',
      'bulk_download_attempt': '⬇️',
      'suspicious_deletion': '🗑️',
      'device_compromised': '⚠️',
      'root_detected': '🔓',
      'unusual_location': '📍',
      'multiple_devices': '📱',
    };
    return icons[anomalyType] ?? '⚠️';
  }

  /// Get severity color name
  String get severityColor {
    const colors = {
      'low': 'green',
      'medium': 'yellow',
      'high': 'orange',
      'critical': 'red',
    };
    return colors[severity] ?? 'gray';
  }
}
