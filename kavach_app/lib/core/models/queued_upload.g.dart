// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'queued_upload.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_$QueuedUploadImpl _$$QueuedUploadImplFromJson(Map<String, dynamic> json) =>
    _$QueuedUploadImpl(
      id: json['id'] as String,
      localEncryptedPath: json['localEncryptedPath'] as String,
      tenantId: json['tenantId'] as String,
      documentType: json['documentType'] as String,
      fileHash: json['fileHash'] as String,
      nonce: json['nonce'] as String,
      retryCount: json['retryCount'] as int? ?? 0,
      queuedAt: DateTime.parse(json['queuedAt'] as String),
      status: $enumDecodeNullable(_$UploadStatusEnumMap, json['status']) ??
          UploadStatus.pending,
    );

Map<String, dynamic> _$$QueuedUploadImplToJson(_$QueuedUploadImpl instance) =>
    <String, dynamic>{
      'id': instance.id,
      'localEncryptedPath': instance.localEncryptedPath,
      'tenantId': instance.tenantId,
      'documentType': instance.documentType,
      'fileHash': instance.fileHash,
      'nonce': instance.nonce,
      'retryCount': instance.retryCount,
      'queuedAt': instance.queuedAt.toIso8601String(),
      'status': _$UploadStatusEnumMap[instance.status]!,
    };

const _$UploadStatusEnumMap = {
  UploadStatus.pending: 'pending',
  UploadStatus.uploading: 'uploading',
  UploadStatus.failed: 'failed',
  UploadStatus.completed: 'completed',
};
