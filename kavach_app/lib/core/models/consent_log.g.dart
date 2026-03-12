// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'consent_log.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_$ConsentLogImpl _$$ConsentLogImplFromJson(Map<String, dynamic> json) =>
    _$ConsentLogImpl(
      id: json['id'] as String,
      tenantId: json['tenantId'] as String,
      piiInventoryId: json['piiInventoryId'] as String?,
      dataPrincipalPhoneHash: json['dataPrincipalPhoneHash'] as String,
      action: json['action'] as String,
      actorId: json['actorId'] as String?,
      actorRole: json['actorRole'] as String?,
      ipAddress: json['ipAddress'] as String?,
      deviceId: json['deviceId'] as String?,
      deviceInfo: json['deviceInfo'] as Map<String, dynamic>?,
      consentMethod: json['consentMethod'] as String?,
      consentVersion: json['consentVersion'] as String?,
      languageCode: json['languageCode'] as String?,
      logHashSha256: json['logHashSha256'] as String,
      previousLogHash: json['previousLogHash'] as String?,
      createdAt: json['createdAt'] == null
          ? null
          : DateTime.parse(json['createdAt'] as String),
    );

Map<String, dynamic> _$$ConsentLogImplToJson(_$ConsentLogImpl instance) =>
    <String, dynamic>{
      'id': instance.id,
      'tenantId': instance.tenantId,
      'piiInventoryId': instance.piiInventoryId,
      'dataPrincipalPhoneHash': instance.dataPrincipalPhoneHash,
      'action': instance.action,
      'actorId': instance.actorId,
      'actorRole': instance.actorRole,
      'ipAddress': instance.ipAddress,
      'deviceId': instance.deviceId,
      'deviceInfo': instance.deviceInfo,
      'consentMethod': instance.consentMethod,
      'consentVersion': instance.consentVersion,
      'languageCode': instance.languageCode,
      'logHashSha256': instance.logHashSha256,
      'previousLogHash': instance.previousLogHash,
      'createdAt': instance.createdAt?.toIso8601String(),
    };
