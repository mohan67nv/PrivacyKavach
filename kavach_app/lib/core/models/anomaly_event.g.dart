// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'anomaly_event.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_$AnomalyEventImpl _$$AnomalyEventImplFromJson(Map<String, dynamic> json) =>
    _$AnomalyEventImpl(
      id: json['id'] as String,
      tenantId: json['tenantId'] as String,
      profileId: json['profileId'] as String?,
      anomalyType: json['anomalyType'] as String,
      severity: json['severity'] as String,
      description: json['description'] as String?,
      details: json['details'] as Map<String, dynamic>?,
      fileInvolved: json['fileInvolved'] as String?,
      deviceId: json['deviceId'] as String?,
      ipAddress: json['ipAddress'] as String?,
      resolved: json['resolved'] as bool? ?? false,
      resolvedBy: json['resolvedBy'] as String?,
      resolvedAt: json['resolvedAt'] == null
          ? null
          : DateTime.parse(json['resolvedAt'] as String),
      resolutionNotes: json['resolutionNotes'] as String?,
      createdAt: json['createdAt'] == null
          ? null
          : DateTime.parse(json['createdAt'] as String),
    );

Map<String, dynamic> _$$AnomalyEventImplToJson(_$AnomalyEventImpl instance) =>
    <String, dynamic>{
      'id': instance.id,
      'tenantId': instance.tenantId,
      'profileId': instance.profileId,
      'anomalyType': instance.anomalyType,
      'severity': instance.severity,
      'description': instance.description,
      'details': instance.details,
      'fileInvolved': instance.fileInvolved,
      'deviceId': instance.deviceId,
      'ipAddress': instance.ipAddress,
      'resolved': instance.resolved,
      'resolvedBy': instance.resolvedBy,
      'resolvedAt': instance.resolvedAt?.toIso8601String(),
      'resolutionNotes': instance.resolutionNotes,
      'createdAt': instance.createdAt?.toIso8601String(),
    };
