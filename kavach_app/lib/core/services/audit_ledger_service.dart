import 'dart:convert';
import 'package:flutter/foundation.dart';

import 'package:crypto/crypto.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:device_info_plus/device_info_plus.dart';
import 'package:package_info_plus/package_info_plus.dart';

/// Service for logging actions to the immutable audit ledger
/// Implements hash-chain integrity for DPDP compliance
class AuditLedgerService {
  final SupabaseClient _supabase;
  
  // Cache the last hash for chain continuity
  String? _lastKnownHash;
  
  AuditLedgerService(this._supabase);
  
  /// Log an action to the immutable audit ledger
  Future<void> logAction({
    required String actionType,
    required String actorId,
    required String actorType,
    String? targetId,
    String? targetPhone,
    String? targetType,
    String? purposeCode,
    String? purposeDescription,
    Map<String, dynamic>? targetMetadata,
    String? authTokenRef,
  }) async {
    try {
      // Get device info
      final deviceInfo = await _getDeviceInfo();
      
      // Get the previous hash
      final previousHash = await _getLastHash();
      
      // Get current tenant
      final tenantId = await _getCurrentTenantId();
      
      // Build the log entry
      final timestamp = DateTime.now().toUtc().toIso8601String();
      final logEntry = {
        'actor_id': actorId,
        'actor_type': actorType,
        'action_type': actionType,
        'device_fingerprint': deviceInfo['fingerprint'],
        'device_type': 'mobile_app',
        'app_version': deviceInfo['appVersion'],
        'timestamp': timestamp,
        'purpose_code': purposeCode,
        'purpose_description': purposeDescription,
        'target_type': targetType,
        'target_id': targetId,
        'target_phone': targetPhone,
        'target_metadata': targetMetadata,
        'action_status': 'success',
        'previous_hash': previousHash,
        'tenant_id': tenantId,
        'auth_token_ref': authTokenRef,
      };
      
      // Calculate current hash
      final currentHash = _calculateHash(logEntry, previousHash);
      logEntry['current_hash'] = currentHash;
      
      // Insert to ledger
      await _supabase.from('audit_ledger').insert(logEntry);
      
      // Update local cache
      _lastKnownHash = currentHash;
    } catch (e) {
      // Don't throw - audit logging should not block operations
      debugPrint('Audit log error: $e');
    }
  }
  
  /// Quick logging methods for common actions
  Future<void> logLogin(String userId) => logAction(
    actionType: 'LOGIN',
    actorId: userId,
    actorType: _getActorType(userId),
    purposeCode: 'USER_AUTH',
  );
  
  Future<void> logLogout(String userId) => logAction(
    actionType: 'LOGOUT',
    actorId: userId,
    actorType: _getActorType(userId),
  );
  
  Future<void> logFileUpload(String userId, String documentId, String? phone) => logAction(
    actionType: 'FILE_UPLOAD',
    actorId: userId,
    actorType: _getActorType(userId),
    targetId: documentId,
    targetPhone: phone,
    targetType: 'document',
  );
  
  Future<void> logFileView(String userId, String documentId, String? purpose) => logAction(
    actionType: 'FILE_VIEW',
    actorId: userId,
    actorType: _getActorType(userId),
    targetId: documentId,
    targetType: 'document',
    purposeCode: purpose,
  );
  
  Future<void> logConsentRequested(String userId, String phone) => logAction(
    actionType: 'CONSENT_REQUESTED',
    actorId: userId,
    actorType: _getActorType(userId),
    targetPhone: phone,
    targetType: 'consent',
  );
  
  Future<void> logConsentGranted(String userId, String phone) => logAction(
    actionType: 'CONSENT_GRANTED',
    actorId: userId,
    actorType: 'end_customer',
    targetPhone: phone,
    targetType: 'consent',
  );
  
  Future<void> log2FAApproved(String userId, String challengeToken) => logAction(
    actionType: '2FA_APPROVED',
    actorId: userId,
    actorType: _getActorType(userId),
    authTokenRef: challengeToken,
  );
  
  Future<void> log2FADenied(String userId, String challengeToken) => logAction(
    actionType: '2FA_DENIED',
    actorId: userId,
    actorType: _getActorType(userId),
    authTokenRef: challengeToken,
  );
  
  /// Calculate SHA-256 hash for chain integrity
  String _calculateHash(Map<String, dynamic> entry, String previousHash) {
    final dataToHash = jsonEncode({
      'actor_id': entry['actor_id'],
      'action_type': entry['action_type'],
      'timestamp': entry['timestamp'],
      'target_id': entry['target_id'],
      'previous_hash': previousHash,
    });
    
    return sha256.convert(utf8.encode(dataToHash)).toString();
  }
  
  /// Get the last hash from the ledger
  Future<String> _getLastHash() async {
    if (_lastKnownHash != null) return _lastKnownHash!;
    
    try {
      final result = await _supabase
          .from('audit_ledger')
          .select('current_hash')
          .order('sequence_number', ascending: false)
          .limit(1)
          .maybeSingle();
      
      return result?['current_hash'] ?? 'GENESIS_BLOCK';
    } catch (e) {
      return 'GENESIS_BLOCK';
    }
  }
  
  /// Get current tenant ID
  Future<String> _getCurrentTenantId() async {
    final userId = _supabase.auth.currentUser?.id;
    if (userId == null) throw Exception('No authenticated user');
    
    final profile = await _supabase
        .from('profiles')
        .select('tenant_id')
        .eq('id', userId)
        .single();
    
    return profile['tenant_id'];
  }
  
  /// Get device info for audit
  Future<Map<String, String>> _getDeviceInfo() async {
    final deviceInfo = DeviceInfoPlugin();
    final packageInfo = await PackageInfo.fromPlatform();
    
    String fingerprint = 'unknown';
    
    try {
      final androidInfo = await deviceInfo.androidInfo;
      fingerprint = androidInfo.fingerprint;
    } catch (_) {
      try {
        final iosInfo = await deviceInfo.iosInfo;
        fingerprint = iosInfo.identifierForVendor ?? 'ios_unknown';
      } catch (_) {}
    }
    
    return {
      'fingerprint': fingerprint,
      'appVersion': packageInfo.version,
    };
  }
  
  /// Get actor type based on user profile
  String _getActorType(String userId) {
    // This would be cached in practice
    return 'staff'; // Default, would be fetched from profile
  }
  
  /// Verify chain integrity (for compliance reports)
  Future<ChainVerificationResult> verifyChainIntegrity({
    DateTime? from,
    DateTime? to,
  }) async {
    var queryBuilder = _supabase
        .from('audit_ledger')
        .select();
    
    if (from != null) {
      queryBuilder = queryBuilder.gte('timestamp', from.toIso8601String());
    }
    if (to != null) {
      queryBuilder = queryBuilder.lte('timestamp', to.toIso8601String());
    }
    
    final logs = await queryBuilder.order('sequence_number', ascending: true);
    
    String expectedPreviousHash = 'GENESIS_BLOCK';
    int verifiedCount = 0;
    int brokenAt = -1;
    
    for (int i = 0; i < logs.length; i++) {
      final log = logs[i];
      
      // Verify previous hash matches
      if (log['previous_hash'] != expectedPreviousHash) {
        brokenAt = i;
        break;
      }
      
      // Verify current hash is correct
      final calculatedHash = _calculateHash(log, expectedPreviousHash);
      if (log['current_hash'] != calculatedHash) {
        brokenAt = i;
        break;
      }
      
      expectedPreviousHash = log['current_hash'];
      verifiedCount++;
    }
    
    return ChainVerificationResult(
      isValid: brokenAt == -1,
      totalRecords: logs.length,
      verifiedRecords: verifiedCount,
      brokenAtIndex: brokenAt,
    );
  }
}

/// Result of chain verification
class ChainVerificationResult {
  final bool isValid;
  final int totalRecords;
  final int verifiedRecords;
  final int brokenAtIndex;
  
  const ChainVerificationResult({
    required this.isValid,
    required this.totalRecords,
    required this.verifiedRecords,
    required this.brokenAtIndex,
  });
  
  @override
  String toString() {
    if (isValid) {
      return 'Chain verified: $verifiedRecords records intact';
    }
    return 'Chain broken at index $brokenAtIndex (verified $verifiedRecords of $totalRecords)';
  }
}
