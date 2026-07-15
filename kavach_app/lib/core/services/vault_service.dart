import 'dart:async';
import 'dart:io';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:path/path.dart' as path;
import 'package:path_provider/path_provider.dart';

import '../native/native_scanner.dart';
import '../models/queued_upload.dart';
import 'supabase_service.dart';
import 'r2_storage_service.dart';
import 'encryption_service.dart';
import 'document_parser_service.dart';
import 'upload_queue_service.dart';
import 'auto_redaction_service.dart';
import 'ai_classification_service.dart' show PIITypeDbValue;
import 'dart:math';

/// Vault result status
enum VaultResultStatus {
  success,
  error,
  duplicate,
  notPII,
  /// Encrypted and saved locally, but the upload itself failed (no network,
  /// server error, etc.) -- queued for automatic retry rather than lost or
  /// surfaced as a hard failure. See UploadQueueService.
  queued,
}

/// Result of vault processing
class VaultResult {
  final VaultResultStatus status;
  final String? error;
  final String? inventoryId;
  final String? piiType;
  final double? confidence;
  final bool localDeleted;

  VaultResult._({
    required this.status,
    this.error,
    this.inventoryId,
    this.piiType,
    this.confidence,
    this.localDeleted = false,
  });

  factory VaultResult.success({
    required String inventoryId,
    required String piiType,
    required double confidence,
    required bool localDeleted,
  }) =>
      VaultResult._(
        status: VaultResultStatus.success,
        inventoryId: inventoryId,
        piiType: piiType,
        confidence: confidence,
        localDeleted: localDeleted,
      );

  factory VaultResult.error(String message) => VaultResult._(
        status: VaultResultStatus.error,
        error: message,
      );

  factory VaultResult.duplicate(String inventoryId) => VaultResult._(
        status: VaultResultStatus.duplicate,
        inventoryId: inventoryId,
      );

  factory VaultResult.notPII() => VaultResult._(
        status: VaultResultStatus.notPII,
      );

  factory VaultResult.queued({required String inventoryId}) => VaultResult._(
        status: VaultResultStatus.queued,
        inventoryId: inventoryId,
      );

  bool get isSuccess => status == VaultResultStatus.success;
  bool get isDuplicate => status == VaultResultStatus.duplicate;
  bool get isNotPII => status == VaultResultStatus.notPII;
  bool get isQueued => status == VaultResultStatus.queued;
}

/// Main vault service for the Detect → Encrypt → Upload → Delete workflow
class VaultService {
  final SupabaseService _supabase;
  final R2StorageService _r2;
  final EncryptionService _encryption;
  final DocumentParserService _parser;
  final String _tenantId;
  final String _userId;
  final UploadQueueService _uploadQueue;
  final AutoRedactionService _redaction;

  VaultService({
    required SupabaseService supabase,
    required R2StorageService r2,
    required EncryptionService encryption,
    required DocumentParserService parser,
    required AutoRedactionService redaction,
    required String tenantId,
    required String userId,
    UploadQueueService? uploadQueue,
  })  : _supabase = supabase,
        _r2 = r2,
        _encryption = encryption,
        _parser = parser,
        _tenantId = tenantId,
        _userId = userId,
        _redaction = redaction,
        _uploadQueue = uploadQueue ?? UploadQueueService();

  /// Stage 1: Detect PII (Local only)
  Future<VaultResult> detectPII(NativeDetectionResult detection) async {
    try {
      final file = File(detection.filePath);
      if (!await file.exists()) {
        return VaultResult.error('File no longer exists');
      }

      String piiType = 'none';
      double confidence = 0.0;
      
      if (detection.requiresAI) {
        final aiResult = await _parser.processFile(file);
        // dbValue, not .name -- pii_document_type is snake_case
        // ('voter_id'), but several PIIType identifiers are necessarily
        // camelCase Dart enum names ('voterId'). .name previously sent the
        // camelCase form straight to the DB, which only ever silently
        // worked for the single-word values (aadhaar/pan/none/passport).
        piiType = aiResult.piiType.dbValue;
        confidence = aiResult.confidence;
      } else {
        piiType = _mapPIIType(detection.piiType);
        confidence = detection.confidence;
      }

      if (piiType == 'none' || piiType == 'PIIType.none') {
        return VaultResult.notPII();
      }

      final fileHash = await EncryptionService.calculateFileHash(file);
      final existing = await _supabase.checkDuplicateFile(
        tenantId: _tenantId,
        fileHash: fileHash,
      );

      if (existing != null) {
        return VaultResult.duplicate(existing['id'] as String);
      }

      // Create a pending inventory record
      final inventoryRecord = await _supabase.createPIIInventory(
        tenantId: _tenantId,
        uploadedBy: _userId,
        documentType: piiType,
        fileSource: _mapFileSource(detection.fileSource),
        s3Key: 'pending', // Will be updated after consent
        fileHashSha256: fileHash,
        originalFilename: path.basename(detection.filePath),
        fileSizeBytes: await file.length(),
        encryptionIv: 'pending',
        aiConfidence: confidence,
        piiCount: detection.piiCount > 0 ? detection.piiCount : 1,
        detectedColumn: detection.detectedColumn.isNotEmpty
            ? detection.detectedColumn
            : null,
      );
      
      // We also need to add consent_status to Supabase. Assuming backend uses 'detection_pending' by default.

      return VaultResult.success(
        inventoryId: inventoryRecord['id'] as String,
        piiType: piiType,
        confidence: confidence,
        localDeleted: false,
      );
    } catch (e) {
      return VaultResult.error(e.toString());
    }
  }

  /// Stage 2: Request Consent
  Future<void> requestConsent(String inventoryId, {String? phone, String? manualPurpose}) async {
    // If phone is provided, trigger WhatsApp bot
    if (phone != null && phone.isNotEmpty) {
      await _triggerConsentBot(inventoryId: inventoryId);
    } else if (manualPurpose != null) {
      // Owner confirmed manually
      await _supabase.createConsentLog(
        tenantId: _tenantId,
        piiInventoryId: inventoryId,
        dataPrincipalPhoneHash: 'unknown',
        action: 'owner_confirmed',
        actorId: _userId,
        actorRole: 'enterprise_staff',
      );
      // Assume backend updates consent_status to 'owner_confirmed'
    }
  }

  /// Stage 3: Protect (Encrypt and Upload)
  ///
  /// Per PRODUCT_OS.md's offline requirements, an upload failure (no
  /// connectivity, server error) must not lose the file or dead-end the
  /// user -- it's queued for automatic retry instead. The ciphertext is
  /// persisted to disk *before* the upload attempt (not just held in
  /// memory) so a retry can still find it even if the app process is
  /// killed before connectivity returns.
  Future<VaultResult> vaultFile(String inventoryId, String filePath) async {
    try {
      final file = File(filePath);
      if (!await file.exists()) {
        return VaultResult.error('File no longer exists');
      }

      // Check if consent is granted
      // (Ideally check DB status here, but assuming it was checked before calling)

      // Auto-redact sensitive PII before encryption
      final redactedFile = await _redaction.redactPII(file);
      final fileToVault = redactedFile ?? file;

      // Encrypt file locally
      final encrypted = await _encryption.encryptFile(fileToVault, _tenantId);

      final queuedPath = await _persistToQueueDir(inventoryId, encrypted.ciphertext);

      try {
        final s3Key = await _r2.uploadEncryptedFile(
          tenantId: _tenantId,
          piiType: 'vaulted', // Or pass the actual piiType
          encryptedData: encrypted.ciphertext.toList(),
          fileHash: encrypted.originalHash,
          nonce: encrypted.nonceBase64,
        );

        // Update inventory record with actual S3 Key and encryption IV
        await _supabase.updatePIIInventory(
          id: inventoryId,
          s3Key: s3Key,
          encryptionIv: encrypted.nonceBase64,
          isLocalDeleted: false, // Update below
        );

        // Upload succeeded -- the queued copy is no longer needed.
        await _deleteQueuedFile(queuedPath);

        // Delete local file securely
        final deleteSuccess = await _deleteLocalFile(filePath);

        if (deleteSuccess) {
          await _supabase.updatePIIInventory(
            id: inventoryId,
            isLocalDeleted: true,
          );
        }

        return VaultResult.success(
          inventoryId: inventoryId,
          piiType: 'vaulted',
          confidence: 1.0,
          localDeleted: deleteSuccess,
        );
      } catch (uploadError) {
        // Upload-specific failure (network, server) -- queue for retry
        // rather than surfacing a hard error. The original source file is
        // deliberately left in place either way, so nothing is lost.
        debugPrint('VaultService: Upload failed, queuing for retry - $uploadError');
        await _uploadQueue.enqueue(QueuedUpload(
          id: inventoryId,
          localEncryptedPath: queuedPath,
          tenantId: _tenantId,
          documentType: 'vaulted',
          fileHash: encrypted.originalHash,
          nonce: encrypted.nonceBase64,
          queuedAt: DateTime.now(),
          status: UploadStatus.pending,
        ));
        return VaultResult.queued(inventoryId: inventoryId);
      }
    } catch (e) {
      return VaultResult.error(e.toString());
    }
  }

  /// Retries every pending/previously-failed queued upload. Safe to call
  /// repeatedly (e.g. on connectivity restored, on app resume, or from a
  /// periodic background task) -- entries that still fail stay queued with
  /// an incremented retry count; nothing is lost on repeated failures.
  Future<void> retryQueuedUploads() async {
    final pending = await _uploadQueue.getPendingUploads();
    for (final upload in pending) {
      if (upload.tenantId != _tenantId) continue;

      try {
        final queuedFile = File(upload.localEncryptedPath);
        if (!await queuedFile.exists()) {
          // The persisted ciphertext is gone (e.g. cleared storage) --
          // nothing left to retry, drop the entry instead of retrying forever.
          await _uploadQueue.remove(upload.id);
          continue;
        }

        await _uploadQueue.updateStatus(upload.id, UploadStatus.uploading);
        final ciphertext = await queuedFile.readAsBytes();

        final s3Key = await _r2.uploadEncryptedFile(
          tenantId: upload.tenantId,
          piiType: upload.documentType,
          encryptedData: ciphertext.toList(),
          fileHash: upload.fileHash,
          nonce: upload.nonce,
        );

        await _supabase.updatePIIInventory(
          id: upload.id,
          s3Key: s3Key,
          encryptionIv: upload.nonce,
          isLocalDeleted: false,
        );

        await _uploadQueue.remove(upload.id);
        await _deleteQueuedFile(upload.localEncryptedPath);
        debugPrint('VaultService: Retried queued upload ${upload.id} successfully');
      } catch (e) {
        debugPrint('VaultService: Retry failed for ${upload.id} - $e');
        await _uploadQueue.updateStatus(
          upload.id,
          UploadStatus.failed,
          retryCount: upload.retryCount + 1,
        );
      }
    }
  }

  Future<String> _persistToQueueDir(String inventoryId, List<int> ciphertext) async {
    final docsDir = await getApplicationDocumentsDirectory();
    final queueDir = Directory(path.join(docsDir.path, 'upload_queue'));
    if (!await queueDir.exists()) {
      await queueDir.create(recursive: true);
    }
    final queuedPath = path.join(queueDir.path, '$inventoryId.enc');
    await File(queuedPath).writeAsBytes(ciphertext);
    return queuedPath;
  }

  Future<void> _deleteQueuedFile(String queuedPath) async {
    try {
      final f = File(queuedPath);
      if (await f.exists()) await f.delete();
    } catch (_) {
      // Best-effort cleanup -- a leftover queue file costs disk space, not
      // correctness.
    }
  }

  /// Delete local file securely
  Future<bool> _deleteLocalFile(String filePath) async {
    try {
      final file = File(filePath);
      if (await file.exists()) {
        // Secure wipe: Overwrite with random bytes before deleting
        final length = await file.length();
        final random = Random.secure();
        final zeros = Uint8List(length);
        for (int i = 0; i < length; i++) {
          zeros[i] = random.nextInt(256);
        }
        await file.writeAsBytes(zeros, flush: true);
        
        await file.delete();

        // Trigger MediaStore wipe to completely remove from gallery
        try {
          const platform = MethodChannel('com.kavach.app/mediastore');
          await platform.invokeMethod('removeFromMediaStore', {'filePath': filePath});
        } catch (e) {
          debugPrint('VaultService: Failed to trigger MediaStore wipe - $e');
        }

        return true;
      }
      return false;
    } catch (e) {
      // Log but don't fail - file may be orphaned but not a security risk
      debugPrint('VaultService: Failed to delete local file securely - $e');
      return false;
    }
  }

  /// Trigger consent bot via edge function
  Future<void> _triggerConsentBot({required String inventoryId}) async {
    try {
      await _supabase.triggerConsentBot(
        piiInventoryId: inventoryId,
        tenantId: _tenantId,
      );
    } catch (e) {
      debugPrint('VaultService: Consent bot trigger failed - $e');
    }
  }

  /// Map native PII type to database enum
  String _mapPIIType(int nativeType) {
    const mapping = [
      'other', // 0 - NONE
      'aadhaar', // 1
      'pan', // 2
      'passport', // 3
      'voter_id', // 4
      'driving_license', // 5
      'bank_statement', // 6
      'medical_report', // 7
      'phone_number', // 8
      'email_address', // 9
      'address_proof', // 10
      'bulk_pii_list', // 11
    ];
    return mapping[nativeType.clamp(0, mapping.length - 1)];
  }

  /// Map native file source to database enum
  String _mapFileSource(int nativeSource) {
    const mapping = [
      'manual_upload', // 0 - UNKNOWN
      'whatsapp', // 1
      'whatsapp_business', // 2
      'whatsapp_documents', // 3
      'camera', // 4
      'screenshots', // 5
      'downloads', // 6
      'gallery', // 7
    ];
    return mapping[nativeSource.clamp(0, mapping.length - 1)];
  }
}

/// Vault service provider
final vaultServiceProvider = Provider.family<VaultService, VaultServiceConfig>(
  (ref, config) {
    return VaultService(
      supabase: ref.watch(supabaseServiceProvider),
      r2: ref.watch(r2StorageServiceProvider),
      encryption: ref.watch(encryptionServiceProvider),
      parser: ref.watch(documentParserServiceProvider),
      redaction: ref.watch(autoRedactionServiceProvider),
      uploadQueue: ref.watch(uploadQueueServiceProvider),
      tenantId: config.tenantId,
      userId: config.userId,
    );
  },
);

/// Configuration for vault service
class VaultServiceConfig {
  final String tenantId;
  final String userId;

  VaultServiceConfig({
    required this.tenantId,
    required this.userId,
  });
}
