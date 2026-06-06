import 'package:freezed_annotation/freezed_annotation.dart';

part 'queued_upload.freezed.dart';
part 'queued_upload.g.dart';

enum UploadStatus {
  pending,
  uploading,
  failed,
  completed
}

@freezed
class QueuedUpload with _$QueuedUpload {
  const factory QueuedUpload({
    required String id,
    required String localEncryptedPath,
    required String tenantId,
    required String documentType,
    required String fileHash,
    required String nonce,
    @Default(0) int retryCount,
    required DateTime queuedAt,
    @Default(UploadStatus.pending) UploadStatus status,
  }) = _QueuedUpload;

  factory QueuedUpload.fromJson(Map<String, dynamic> json) =>
      _$QueuedUploadFromJson(json);
}
