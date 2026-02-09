import 'dart:async';

import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';
import 'package:local_auth/local_auth.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:device_info_plus/device_info_plus.dart';

import 'audit_ledger_service.dart';

/// Service for handling 2FA authentication via Kavach app as security key
/// 
/// Flow:
/// 1. Dashboard sends push notification with challenge
/// 2. App shows approval dialog with context
/// 3. User approves with biometric
/// 4. App updates authenticator_sessions table
/// 5. Dashboard polls/subscribes and completes login
class AuthenticatorService {
  final SupabaseClient _supabase;
  final LocalAuthentication _localAuth;
  final AuditLedgerService _auditService;
  
  // Global key for showing bottom sheets
  static final GlobalKey<NavigatorState> navigatorKey = GlobalKey<NavigatorState>();
  
  // Stream controller for pending challenges
  final _pendingChallenges = StreamController<AuthChallenge>.broadcast();
  Stream<AuthChallenge> get pendingChallenges => _pendingChallenges.stream;
  
  AuthenticatorService(this._supabase, this._auditService)
      : _localAuth = LocalAuthentication();
  
  /// Initialize the authenticator service
  Future<void> initialize() async {
    // Setup FCM listener for 2FA challenges
    FirebaseMessaging.onMessage.listen(_handleFCMMessage);
    FirebaseMessaging.onMessageOpenedApp.listen(_handleFCMMessage);
  }
  
  /// Handle incoming FCM message
  void _handleFCMMessage(RemoteMessage message) {
    if (message.data['type'] == '2fa_challenge') {
      _handleChallenge(message.data);
    }
  }
  
  /// Handle incoming 2FA challenge
  Future<void> _handleChallenge(Map<String, dynamic> data) async {
    final challenge = AuthChallenge(
      token: data['challenge_token'] ?? '',
      title: data['title'] ?? 'Authentication Request',
      description: data['description'] ?? 'Approve this action?',
      sessionType: data['session_type'] ?? 'web_login',
      context: data['context'] != null 
          ? Map<String, dynamic>.from(data['context'])
          : {},
      expiresAt: DateTime.now().add(const Duration(seconds: 60)),
    );
    
    _pendingChallenges.add(challenge);
    
    // Try to show the approval sheet
    if (navigatorKey.currentContext != null) {
      final approved = await showChallengeSheet(challenge);
      if (approved) {
        await _approveChallenge(challenge);
      } else {
        await _denyChallenge(challenge);
      }
    }
  }
  
  /// Show the challenge approval sheet
  Future<bool> showChallengeSheet(AuthChallenge challenge) async {
    final context = navigatorKey.currentContext;
    if (context == null) return false;
    
    return await showModalBottomSheet<bool>(
      context: context,
      isDismissible: false,
      enableDrag: false,
      backgroundColor: Colors.transparent,
      builder: (context) => _AuthChallengeSheet(
        challenge: challenge,
        onApprove: () async {
          // Require biometric before approving
          final authenticated = await _authenticateWithBiometric(
            'Approve: ${challenge.title}',
          );
          if (context.mounted) {
            Navigator.pop(context, authenticated);
          }
        },
        onDeny: () => Navigator.pop(context, false),
      ),
    ) ?? false;
  }
  
  /// Authenticate with biometric
  Future<bool> _authenticateWithBiometric(String reason) async {
    try {
      final canAuthenticate = await _localAuth.canCheckBiometrics ||
                             await _localAuth.isDeviceSupported();
      
      if (!canAuthenticate) {
        return true; // No biometric, allow anyway (fallback)
      }
      
      return await _localAuth.authenticate(
        localizedReason: reason,
        options: const AuthenticationOptions(
          biometricOnly: false,
          stickyAuth: true,
        ),
      );
    } catch (e) {
      debugPrint('Biometric auth error: $e');
      return false;
    }
  }
  
  /// Approve a challenge
  Future<void> _approveChallenge(AuthChallenge challenge) async {
    final deviceId = await _getDeviceId();
    final biometricType = await _getBiometricType();
    final userId = _supabase.auth.currentUser?.id;
    
    await _supabase.from('authenticator_sessions').update({
      'status': 'approved',
      'approved_at': DateTime.now().toUtc().toIso8601String(),
      'approved_device_id': deviceId,
      'biometric_type': biometricType,
    }).eq('challenge_token', challenge.token);
    
    // Log to audit ledger
    if (userId != null) {
      await _auditService.log2FAApproved(userId, challenge.token);
    }
  }
  
  /// Deny a challenge
  Future<void> _denyChallenge(AuthChallenge challenge) async {
    final userId = _supabase.auth.currentUser?.id;
    
    await _supabase.from('authenticator_sessions').update({
      'status': 'denied',
    }).eq('challenge_token', challenge.token);
    
    // Log to audit ledger
    if (userId != null) {
      await _auditService.log2FADenied(userId, challenge.token);
    }
  }
  
  /// Get device ID
  Future<String> _getDeviceId() async {
    final deviceInfo = DeviceInfoPlugin();
    try {
      final androidInfo = await deviceInfo.androidInfo;
      return androidInfo.id;
    } catch (_) {
      try {
        final iosInfo = await deviceInfo.iosInfo;
        return iosInfo.identifierForVendor ?? 'ios_unknown';
      } catch (_) {
        return 'unknown';
      }
    }
  }
  
  /// Get biometric type available
  Future<String?> _getBiometricType() async {
    try {
      final biometrics = await _localAuth.getAvailableBiometrics();
      if (biometrics.contains(BiometricType.face)) {
        return 'face_id';
      } else if (biometrics.contains(BiometricType.fingerprint)) {
        return 'fingerprint';
      } else if (biometrics.contains(BiometricType.strong)) {
        return 'fingerprint';
      }
      return 'pin';
    } catch (_) {
      return null;
    }
  }
  
  /// Check if authenticator is enabled for current user
  Future<bool> isEnabled() async {
    final userId = _supabase.auth.currentUser?.id;
    if (userId == null) return false;
    
    final profile = await _supabase
        .from('profiles')
        .select('authenticator_enabled')
        .eq('id', userId)
        .maybeSingle();
    
    return profile?['authenticator_enabled'] ?? false;
  }
  
  /// Enable authenticator for current user
  Future<void> enable() async {
    final userId = _supabase.auth.currentUser?.id;
    if (userId == null) return;
    
    await _supabase.from('profiles').update({
      'authenticator_enabled': true,
      'has_kavach_app': true,
      'app_device_id': await _getDeviceId(),
    }).eq('id', userId);
  }
  
  /// Disable authenticator for current user
  Future<void> disable() async {
    final userId = _supabase.auth.currentUser?.id;
    if (userId == null) return;
    
    await _supabase.from('profiles').update({
      'authenticator_enabled': false,
    }).eq('id', userId);
  }
  
  void dispose() {
    _pendingChallenges.close();
  }
}

/// Model for an authentication challenge
class AuthChallenge {
  final String token;
  final String title;
  final String description;
  final String sessionType;
  final Map<String, dynamic> context;
  final DateTime expiresAt;
  
  const AuthChallenge({
    required this.token,
    required this.title,
    required this.description,
    required this.sessionType,
    required this.context,
    required this.expiresAt,
  });
  
  bool get isExpired => DateTime.now().isAfter(expiresAt);
  
  int get secondsRemaining => expiresAt.difference(DateTime.now()).inSeconds;
}

/// Widget for showing the challenge approval sheet
class _AuthChallengeSheet extends StatelessWidget {
  final AuthChallenge challenge;
  final VoidCallback onApprove;
  final VoidCallback onDeny;
  
  const _AuthChallengeSheet({
    required this.challenge,
    required this.onApprove,
    required this.onDeny,
  });
  
  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      padding: const EdgeInsets.all(24),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          // Handle bar
          Container(
            width: 40,
            height: 4,
            decoration: BoxDecoration(
              color: Colors.grey[300],
              borderRadius: BorderRadius.circular(2),
            ),
          ),
          const SizedBox(height: 24),
          
          // Icon
          Container(
            width: 64,
            height: 64,
            decoration: BoxDecoration(
              color: Colors.blue.shade50,
              shape: BoxShape.circle,
            ),
            child: Icon(
              Icons.security,
              size: 32,
              color: Colors.blue.shade700,
            ),
          ),
          const SizedBox(height: 16),
          
          // Title
          Text(
            challenge.title,
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(
              fontWeight: FontWeight.bold,
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 8),
          
          // Description
          Text(
            challenge.description,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
              color: Colors.grey[600],
            ),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 16),
          
          // Context details
          if (challenge.context.isNotEmpty) ...[
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: Colors.grey[100],
                borderRadius: BorderRadius.circular(12),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: challenge.context.entries.map((e) => Padding(
                  padding: const EdgeInsets.symmetric(vertical: 2),
                  child: Row(
                    children: [
                      Text(
                        '${e.key}: ',
                        style: const TextStyle(
                          fontWeight: FontWeight.w500,
                          fontSize: 12,
                        ),
                      ),
                      Expanded(
                        child: Text(
                          '${e.value}',
                          style: TextStyle(
                            color: Colors.grey[700],
                            fontSize: 12,
                          ),
                        ),
                      ),
                    ],
                  ),
                )).toList(),
              ),
            ),
            const SizedBox(height: 24),
          ],
          
          // Buttons
          Row(
            children: [
              Expanded(
                child: OutlinedButton(
                  onPressed: onDeny,
                  style: OutlinedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    side: BorderSide(color: Colors.red.shade300),
                    foregroundColor: Colors.red,
                  ),
                  child: const Text('Deny'),
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                flex: 2,
                child: ElevatedButton.icon(
                  onPressed: onApprove,
                  icon: const Icon(Icons.fingerprint),
                  label: const Text('Approve'),
                  style: ElevatedButton.styleFrom(
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    backgroundColor: Colors.green,
                    foregroundColor: Colors.white,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          
          // Timer
          Text(
            'Expires in ${challenge.secondsRemaining}s',
            style: TextStyle(
              color: Colors.grey[500],
              fontSize: 12,
            ),
          ),
        ],
      ),
    );
  }
}
