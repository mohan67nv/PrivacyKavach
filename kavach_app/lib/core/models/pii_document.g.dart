// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'pii_document.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_$PIIDocumentImpl _$$PIIDocumentImplFromJson(Map<String, dynamic> json) =>
    _$PIIDocumentImpl(
      id: json['id'] as String,
      tenantId: json['tenantId'] as String,
      uploadedBy: json['uploadedBy'] as String,
      documentType: json['documentType'] as String,
      fileSource: json['fileSource'] as String,
      originalFilename: json['originalFilename'] as String?,
      fileSizeBytes: json['fileSizeBytes'] as int?,
      fileHashSha256: json['fileHashSha256'] as String,
      s3Key: json['s3Key'] as String,
      encryptionIv: json['encryptionIv'] as String?,
      aiConfidence: (json['aiConfidence'] as num?)?.toDouble(),
      aiModelVersion: json['aiModelVersion'] as String?,
      piiCount: json['piiCount'] as int? ?? 1,
      detectedColumn: json['detectedColumn'] as String?,
      consentStatus: json['consentStatus'] as String? ?? 'pending',
      consentRequestedAt: json['consentRequestedAt'] == null
          ? null
          : DateTime.parse(json['consentRequestedAt'] as String),
      consentRespondedAt: json['consentRespondedAt'] == null
          ? null
          : DateTime.parse(json['consentRespondedAt'] as String),
      dataPrincipalPhone: json['dataPrincipalPhone'] as String?,
      isVaulted: json['isVaulted'] as bool? ?? true,
      isLocalDeleted: json['isLocalDeleted'] as bool? ?? false,
      localDeletedAt: json['localDeletedAt'] == null
          ? null
          : DateTime.parse(json['localDeletedAt'] as String),
      retentionUntil: json['retentionUntil'] == null
          ? null
          : DateTime.parse(json['retentionUntil'] as String),
      deletedAt: json['deletedAt'] == null
          ? null
          : DateTime.parse(json['deletedAt'] as String),
      createdAt: json['createdAt'] == null
          ? null
          : DateTime.parse(json['createdAt'] as String),
      updatedAt: json['updatedAt'] == null
          ? null
          : DateTime.parse(json['updatedAt'] as String),
    );

Map<String, dynamic> _$$PIIDocumentImplToJson(_$PIIDocumentImpl instance) =>
    <String, dynamic>{
      'id': instance.id,
      'tenantId': instance.tenantId,
      'uploadedBy': instance.uploadedBy,
      'documentType': instance.documentType,
      'fileSource': instance.fileSource,
      'originalFilename': instance.originalFilename,
      'fileSizeBytes': instance.fileSizeBytes,
      'fileHashSha256': instance.fileHashSha256,
      's3Key': instance.s3Key,
      'encryptionIv': instance.encryptionIv,
      'aiConfidence': instance.aiConfidence,
      'aiModelVersion': instance.aiModelVersion,
      'piiCount': instance.piiCount,
      'detectedColumn': instance.detectedColumn,
      'consentStatus': instance.consentStatus,
      'consentRequestedAt': instance.consentRequestedAt?.toIso8601String(),
      'consentRespondedAt': instance.consentRespondedAt?.toIso8601String(),
      'dataPrincipalPhone': instance.dataPrincipalPhone,
      'isVaulted': instance.isVaulted,
      'isLocalDeleted': instance.isLocalDeleted,
      'localDeletedAt': instance.localDeletedAt?.toIso8601String(),
      'retentionUntil': instance.retentionUntil?.toIso8601String(),
      'deletedAt': instance.deletedAt?.toIso8601String(),
      'createdAt': instance.createdAt?.toIso8601String(),
      'updatedAt': instance.updatedAt?.toIso8601String(),
    };
