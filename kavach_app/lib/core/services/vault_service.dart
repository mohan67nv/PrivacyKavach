import 'dart:async';
import 'dart:io';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:path/path.dart' as path;

import '../native/native_scanner.dart';
import 'supabase_service.dart';
import 'r2_storage_service.dart';
import 'encryption_service.dart';
import 'document_parser_service.dart';
import 'dart:math';

/// Vault result status
enum VaultResultStatus {
  success,
  error,
  duplicate,
  notPII,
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

  bool get isSuccess => status == VaultResultStatus.success;
  bool get isDuplicate => status == VaultResultStatus.duplicate;
  bool get isNotPII => status == VaultResultStatus.notPII;
}

/// Main vault service for the Detect → Encrypt → Upload → Delete workflow
class VaultService {
  final SupabaseService _supabase;
  final R2StorageService _r2;
  final DocumentParserService _parser;
  final String _tenantId;
  final String _userId;

  VaultService({
    required SupabaseService supabase,
    required R2StorageService r2,
    required DocumentParserService parser,
    required String tenantId,
    required String userId,
  })  : _supabase = supabase,
        _r2 = r2,
        _parser = parser,
        _tenantId = tenantId,
        _userId = userId;

  /// Main workflow: Detect → Encrypt → Upload → Log → Delete Local
  Future<VaultResult> processDetection(NativeDetectionResult detection) async {
    try {
      // Step 1: Read original file
      final file = File(detection.filePath);
      if (!await file.exists()) {
        return VaultResult.error('File no longer exists');
      }

      // Step 2: Determine PII type using AI / Document Parser
      String piiType = 'none';
      double confidence = 0.0;
      
      if (detection.requiresAI) {
        final aiResult = await _parser.processFile(file);
        piiType = aiResult.piiType.name;
        confidence = aiResult.confidence;
      } else {
        piiType = _mapPIIType(detection.piiType);
        confidence = detection.confidence;
      }

      // If not PII, skip
      if (piiType == 'none' || piiType == 'PIIType.none') {
        return VaultResult.notPII();
      }

      // Step 3: Check for duplicate BEFORE encryption
      final fileHash = await EncryptionService.calculateFileHash(file);
      final existing = await _supabase.checkDuplicateFile(
        tenantId: _tenantId,
        fileHash: fileHash,
      );

      if (existing != null) {
        return VaultResult.duplicate(existing['id'] as String);
      }

      // Step 4: Encrypt file locally
      final encrypted = await EncryptionService.encryptFile(file, _tenantId);

      // Step 5: Upload to Cloudflare R2
      final s3Key = await _r2.uploadEncryptedFile(
        tenantId: _tenantId,
        piiType: piiType,
        encryptedData: encrypted.ciphertext.toList(),
        fileHash: encrypted.originalHash,
        nonce: encrypted.nonceBase64,
      );

      // Step 6: Create inventory record in Supabase
      final inventoryRecord = await _supabase.createPIIInventory(
        tenantId: _tenantId,
        uploadedBy: _userId,
        documentType: piiType,
        fileSource: _mapFileSource(detection.fileSource),
        s3Key: s3Key,
        fileHashSha256: encrypted.originalHash,
        originalFilename: path.basename(detection.filePath),
        fileSizeBytes: encrypted.originalSize,
        encryptionIv: encrypted.nonceBase64,
        aiConfidence: confidence,
        piiCount: detection.piiCount > 0 ? detection.piiCount : 1,
        detectedColumn: detection.detectedColumn.isNotEmpty
            ? detection.detectedColumn
            : null,
      );

      // Step 7: Create consent log entry (immutable)
      await _supabase.createConsentLog(
        tenantId: _tenantId,
        piiInventoryId: inventoryRecord['id'] as String,
        dataPrincipalPhoneHash: 'pending', // Updated when customer phone known
        action: 'pii_detected_and_vaulted',
        actorId: _userId,
        actorRole: 'enterprise_staff', // Will be fetched from profile
      );

      // Step 8: Delete local file (ONLY after successful upload!)
      final deleteSuccess = await _deleteLocalFile(detection.filePath);

      if (deleteSuccess) {
        await _supabase.updatePIIInventory(
          id: inventoryRecord['id'] as String,
          isLocalDeleted: true,
        );
      }

      // Step 9: Trigger WhatsApp consent bot (async, non-blocking)
      unawaited(_triggerConsentBot(
        inventoryId: inventoryRecord['id'] as String,
      ));

      return VaultResult.success(
        inventoryId: inventoryRecord['id'] as String,
        piiType: piiType,
        confidence: confidence,
        localDeleted: deleteSuccess,
      );
    } catch (e) {
      return VaultResult.error(e.toString());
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

        // Trigger MediaStore scan to remove from gallery
        try {
          const platform = MethodChannel('com.privacykavach/media_scanner');
          await platform.invokeMethod('scanFile', {'path': filePath});
        } catch (e) {
          debugPrint('VaultService: Failed to trigger media scanner - $e');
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
    final supabase = ref.watch(supabaseServiceProvider);
    final r2 = ref.watch(r2StorageServiceProvider);
    final parser = ref.watch(documentParserServiceProvider);

    return VaultService(
      supabase: supabase,
      r2: r2,
      parser: parser,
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
