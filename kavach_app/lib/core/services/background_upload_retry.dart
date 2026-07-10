import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import '../constants/app_constants.dart';
import '../models/queued_upload.dart';
import 'upload_queue_service.dart';
import 'r2_storage_service.dart';
import 'supabase_service.dart';

/// Retries every queued upload, for use from a headless context with no
/// running app/ProviderScope: WorkManager's background isolate
/// (main.dart's callbackDispatcher) and the connectivity-regained
/// listener both call this.
///
/// This is deliberately NOT a method on VaultService: VaultService's own
/// retryQueuedUploads() only touches _uploadQueue/_r2/_supabase (never
/// _encryption or _parser -- retrying re-uploads already-encrypted
/// ciphertext, it never re-derives keys or re-classifies anything), so
/// reconstructing a full VaultService (which requires a DocumentParserService,
/// which requires an AI classifier) just to retry uploads would mean
/// initializing a TFLite model in a background isolate for no reason this
/// path actually needs. It also processes every tenant's queued uploads
/// found in local storage, not one tenant at a time -- there is no
/// "current" tenant in a background task the way there is on an open
/// screen.
///
/// NOT verified against a real device/emulator in this environment (no
/// Android SDK/emulator available) -- see docs/Audit/KNOWN_GAPS.md.
Future<int> retryAllQueuedUploads() async {
  // A background isolate doesn't run main()'s Supabase.initialize() --
  // WorkManager's callbackDispatcher is its own entry point, and the
  // connectivity-listener path runs inside the already-initialized app,
  // where Supabase.initialize() is a safe no-op if already initialized.
  if (Supabase.instance.client.auth.currentSession == null) {
    try {
      await Supabase.initialize(
        url: AppConstants.supabaseUrl,
        anonKey: AppConstants.supabaseAnonKey,
      );
    } catch (e) {
      // Already initialized in this isolate (the connectivity-listener
      // call path) -- Supabase.initialize() throws if called twice.
      debugPrint('retryAllQueuedUploads: Supabase already initialized ($e)');
    }
  }

  final client = Supabase.instance.client;
  if (client.auth.currentSession == null) {
    // No persisted session to restore -- nothing to authenticate the
    // retry with. Not an error: this is the expected state on a device
    // where no one has signed in (or has signed out) since the last
    // queued upload.
    debugPrint('retryAllQueuedUploads: no signed-in session, skipping');
    return 0;
  }

  final uploadQueue = UploadQueueService();
  final r2 = R2StorageService(client);
  final supabaseService = SupabaseService(client);

  final pending = await uploadQueue.getPendingUploads();
  int succeeded = 0;

  for (final upload in pending) {
    try {
      final file = File(upload.localEncryptedPath);
      if (!await file.exists()) {
        await uploadQueue.remove(upload.id);
        continue;
      }

      await uploadQueue.updateStatus(upload.id, UploadStatus.uploading);
      final ciphertext = await file.readAsBytes();

      final s3Key = await r2.uploadEncryptedFile(
        tenantId: upload.tenantId,
        piiType: upload.documentType,
        encryptedData: ciphertext.toList(),
        fileHash: upload.fileHash,
        nonce: upload.nonce,
      );

      await supabaseService.updatePIIInventory(
        id: upload.id,
        s3Key: s3Key,
        encryptionIv: upload.nonce,
        isLocalDeleted: false,
      );

      await uploadQueue.remove(upload.id);
      try {
        await file.delete();
      } catch (_) {
        // Best-effort cleanup, matches VaultService's own queued-file cleanup.
      }
      succeeded++;
      debugPrint('retryAllQueuedUploads: retried ${upload.id} successfully');
    } catch (e) {
      debugPrint('retryAllQueuedUploads: retry failed for ${upload.id} - $e');
      await uploadQueue.updateStatus(
        upload.id,
        UploadStatus.failed,
        retryCount: upload.retryCount + 1,
      );
    }
  }

  return succeeded;
}
