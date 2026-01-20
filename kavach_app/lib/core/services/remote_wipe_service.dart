import 'dart:async';
import 'dart:io';

import 'package:flutter/services.dart';
import 'package:flutter/foundation.dart';
import 'package:path_provider/path_provider.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'audit_ledger_service.dart';

/// Service for handling remote wipe of device data
/// 
/// When staff leaves or is removed, CA can trigger remote wipe:
/// 1. CA sets remote_wipe_pending = true in profiles
/// 2. App detects on heartbeat or push notification
/// 3. App wipes local vault and cached data
/// 4. App notifies server of completion
class RemoteWipeService {
  final SupabaseClient _supabase;
  final AuditLedgerService _auditService;
  
  // Paths to wipe
  static const List<String> _wipePaths = [
    'kavach_vault',      // Encrypted vault files
    'pii_cache',         // Cached PII data
    'thumbnails',        // Document thumbnails
    'temp_scans',        // Temporary scan files
    'exports',           // Any exports
  ];
  
  Timer? _heartbeatTimer;
  bool _isWiping = false;
  
  RemoteWipeService(this._supabase, this._auditService);
  
  /// Start heartbeat monitoring for remote wipe flag
  void startHeartbeat({Duration interval = const Duration(minutes: 5)}) {
    _heartbeatTimer?.cancel();
    _heartbeatTimer = Timer.periodic(interval, (_) => _checkRemoteWipe());
    
    // Also check immediately
    _checkRemoteWipe();
  }
  
  /// Stop heartbeat monitoring
  void stopHeartbeat() {
    _heartbeatTimer?.cancel();
    _heartbeatTimer = null;
  }
  
  /// Check if remote wipe is pending
  Future<void> _checkRemoteWipe() async {
    if (_isWiping) return;
    
    try {
      final userId = _supabase.auth.currentUser?.id;
      if (userId == null) return;
      
      // Update heartbeat and check for wipe flag
      final result = await _supabase
          .from('profiles')
          .update({'last_app_heartbeat': DateTime.now().toUtc().toIso8601String()})
          .eq('id', userId)
          .select('remote_wipe_pending')
          .single();
      
      if (result['remote_wipe_pending'] == true) {
        await executeWipe(reason: 'remote_trigger');
      }
    } catch (e) {
      debugPrint('RemoteWipeService: Heartbeat error - $e');
    }
  }
  
  /// Execute remote wipe
  Future<WipeResult> executeWipe({
    required String reason,
    bool notifyServer = true,
  }) async {
    if (_isWiping) {
      return WipeResult(
        success: false,
        reason: reason,
        filesDeleted: 0,
        bytesFreed: 0,
        error: 'Wipe already in progress',
      );
    }
    
    _isWiping = true;
    int filesDeleted = 0;
    int bytesFreed = 0;
    String? error;
    
    try {
      final userId = _supabase.auth.currentUser?.id;
      
      // Get app data directory
      final appDir = await getApplicationDocumentsDirectory();
      final cacheDir = await getApplicationCacheDirectory();
      
      // Wipe each path
      for (final subPath in _wipePaths) {
        final dirPath = '${appDir.path}/$subPath';
        final dir = Directory(dirPath);
        
        if (await dir.exists()) {
          final result = await _wipeDirectory(dir);
          filesDeleted += result.filesDeleted;
          bytesFreed += result.bytesFreed;
        }
        
        // Also check cache directory
        final cacheDirPath = '${cacheDir.path}/$subPath';
        final cDir = Directory(cacheDirPath);
        
        if (await cDir.exists()) {
          final result = await _wipeDirectory(cDir);
          filesDeleted += result.filesDeleted;
          bytesFreed += result.bytesFreed;
        }
      }
      
      // Clear SharedPreferences sensitive data
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove('vault_key');
      await prefs.remove('encryption_key');
      await prefs.remove('cached_documents');
      await prefs.remove('last_sync');
      
      // Clear secure storage (if using flutter_secure_storage)
      try {
        const platform = MethodChannel('plugins.it_nomads.com/flutter_secure_storage');
        await platform.invokeMethod('deleteAll');
      } catch (_) {
        // Secure storage may not be available
      }
      
      // Log to audit
      if (userId != null) {
        await _auditService.logAction(
          actionType: 'REMOTE_WIPE_COMPLETED',
          actorId: userId,
          actorType: 'system',
          purposeCode: reason,
          targetMetadata: {
            'files_deleted': filesDeleted,
            'bytes_freed': bytesFreed,
          },
        );
      }
      
      // Notify server
      if (notifyServer && userId != null) {
        await _supabase.from('profiles').update({
          'remote_wipe_pending': false,
          'has_kavach_app': false,  // Mark as no longer having app with data
        }).eq('id', userId);
      }
      
    } catch (e) {
      error = e.toString();
      debugPrint('RemoteWipeService: Wipe error - $e');
    } finally {
      _isWiping = false;
    }
    
    return WipeResult(
      success: error == null,
      reason: reason,
      filesDeleted: filesDeleted,
      bytesFreed: bytesFreed,
      error: error,
    );
  }
  
  /// Wipe a directory recursively
  Future<_WipeStats> _wipeDirectory(Directory dir) async {
    int files = 0;
    int bytes = 0;
    
    try {
      await for (final entity in dir.list(recursive: true)) {
        if (entity is File) {
          try {
            final stat = await entity.stat();
            bytes += stat.size;
            
            // Securely overwrite file before deleting
            await _secureDelete(entity);
            files++;
          } catch (_) {}
        }
      }
      
      // Delete the directory itself
      await dir.delete(recursive: true);
    } catch (e) {
      debugPrint('RemoteWipeService: Directory wipe error - $e');
    }
    
    return _WipeStats(files, bytes);
  }
  
  /// Securely delete a file by overwriting with zeros
  Future<void> _secureDelete(File file) async {
    try {
      final length = await file.length();
      
      // Overwrite with zeros (single pass for speed)
      final zeros = List.filled(4096, 0);
      final sink = file.openWrite();
      
      int written = 0;
      while (written < length) {
        final toWrite = (length - written) > 4096 ? 4096 : (length - written);
        sink.add(zeros.sublist(0, toWrite));
        written += toWrite;
      }
      
      await sink.close();
      await file.delete();
    } catch (_) {
      // Fallback to regular delete
      await file.delete();
    }
  }
  
  /// Trigger remote wipe for a staff member (CA action)
  Future<void> triggerRemoteWipeForStaff(String staffProfileId) async {
    final caId = _supabase.auth.currentUser?.id;
    if (caId == null) throw Exception('Not authenticated');
    
    // Verify CA permission
    final caProfile = await _supabase
        .from('profiles')
        .select('user_type')
        .eq('id', caId)
        .single();
    
    if (caProfile['user_type'] != 'ca') {
      throw Exception('Only CA can trigger remote wipe');
    }
    
    // Set remote wipe flag
    await _supabase.from('profiles').update({
      'remote_wipe_pending': true,
    }).eq('id', staffProfileId);
    
    // Log to audit
    await _auditService.logAction(
      actionType: 'REMOTE_WIPE_TRIGGERED',
      actorId: caId,
      actorType: 'ca',
      targetId: staffProfileId,
      targetType: 'profile',
      purposeCode: 'STAFF_DEPARTURE',
    );
    
    // Send push notification to trigger immediate wipe
    await _sendWipePushNotification(staffProfileId);
  }
  
  /// Send push notification to trigger wipe
  Future<void> _sendWipePushNotification(String userId) async {
    try {
      // Get FCM token for user
      final profile = await _supabase
          .from('profiles')
          .select('fcm_token')
          .eq('id', userId)
          .single();
      
      final fcmToken = profile['fcm_token'];
      if (fcmToken == null) return;
      
      // Call Edge Function to send FCM
      await _supabase.functions.invoke(
        'send-push-notification',
        body: {
          'fcm_token': fcmToken,
          'title': 'Security Action Required',
          'body': 'Your device data is being remotely cleared.',
          'data': {
            'type': 'remote_wipe',
            'action': 'execute',
          },
        },
      );
    } catch (e) {
      debugPrint('RemoteWipeService: Push notification error - $e');
    }
  }
  
  void dispose() {
    stopHeartbeat();
  }
}

/// Result of a wipe operation
class WipeResult {
  final bool success;
  final String reason;
  final int filesDeleted;
  final int bytesFreed;
  final String? error;
  
  const WipeResult({
    required this.success,
    required this.reason,
    required this.filesDeleted,
    required this.bytesFreed,
    this.error,
  });
  
  String get bytesFreedFormatted {
    if (bytesFreed > 1024 * 1024 * 1024) {
      return '${(bytesFreed / (1024 * 1024 * 1024)).toStringAsFixed(2)} GB';
    } else if (bytesFreed > 1024 * 1024) {
      return '${(bytesFreed / (1024 * 1024)).toStringAsFixed(2)} MB';
    } else if (bytesFreed > 1024) {
      return '${(bytesFreed / 1024).toStringAsFixed(2)} KB';
    }
    return '$bytesFreed bytes';
  }
  
  @override
  String toString() {
    return 'WipeResult(success: $success, files: $filesDeleted, freed: $bytesFreedFormatted)';
  }
}

/// Internal stats for directory wipe
class _WipeStats {
  final int filesDeleted;
  final int bytesFreed;
  
  _WipeStats(this.filesDeleted, this.bytesFreed);
}
