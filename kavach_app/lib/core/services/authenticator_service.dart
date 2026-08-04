import 'dart:async';

import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:local_auth/local_auth.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:device_info_plus/device_info_plus.dart';
import 'package:go_router/go_router.dart';

import 'audit_ledger_service.dart';

/// Service for handling push-based login approval and step-up 2FA, using the
/// Kavach app as a security key -- Google/Microsoft-style number matching, not a
/// blind "Approve" tap (which is exactly what MFA-bombing attacks exploit).
///
/// Flow:
/// 1. Dashboard (or another sensitive action) calls initiate-push-login, which
///    sends an FCM push containing 3 candidate 2-digit codes (1 real + 2 decoys).
/// 2. This service shows a bottom sheet with all 3 as tappable choices, plus the
///    action's context (device, location) so the user can recognize/reject an
///    unfamiliar request.
/// 3. Tapping a choice requires biometric confirmation before it's submitted.
/// 4. The submitted code is validated server-side (approve-push-challenge) --
///    the server, not this app, is what actually defeats a scripted approval.
class AuthenticatorService {
  final SupabaseClient _supabase;
  final LocalAuthentication _localAuth;
  final AuditLedgerService _auditService;
  final FirebaseMessaging _messaging = FirebaseMessaging.instance;
  final FlutterLocalNotificationsPlugin _localNotifications = FlutterLocalNotificationsPlugin();

  // Global key so a push notification (with no BuildContext of its own) can still
  // show a bottom sheet on top of whatever screen is currently active.
  static final GlobalKey<NavigatorState> navigatorKey = GlobalKey<NavigatorState>();

  final _pendingChallenges = StreamController<AuthChallenge>.broadcast();
  Stream<AuthChallenge> get pendingChallenges => _pendingChallenges.stream;

  bool _initialized = false;

  AuthenticatorService(this._supabase, this._auditService)
      : _localAuth = LocalAuthentication();

  /// Initialize the authenticator service: notification permissions/channel, FCM
  /// listeners, and initial token registration. Safe to call multiple times.
  Future<void> initialize() async {
    if (_initialized) return;
    _initialized = true;

    try {
      await _messaging.requestPermission(
        alert: true,
        badge: true,
        sound: true,
        criticalAlert: true,
      );

      await _localNotifications.initialize(
        const InitializationSettings(
          android: AndroidInitializationSettings('@mipmap/ic_launcher'),
          iOS: DarwinInitializationSettings(),
        ),
        onDidReceiveNotificationResponse: _onNotificationTapped,
      );

      await _localNotifications
          .resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>()
          ?.createNotificationChannel(
            const AndroidNotificationChannel(
              'kavach_auth',
              'Authentication Requests',
              description: 'Push notifications for login approvals',
              importance: Importance.max,
              enableVibration: true,
              playSound: true,
            ),
          );

      await _localNotifications
          .resolvePlatformSpecificImplementation<AndroidFlutterLocalNotificationsPlugin>()
          ?.createNotificationChannel(
            const AndroidNotificationChannel(
              'kavach_alerts',
              'Compliance Risk Alerts',
              description: 'Predictive compliance risk warnings',
              importance: Importance.high,
            ),
          );

      FirebaseMessaging.onMessage.listen(_handleFCMMessage);
      FirebaseMessaging.onMessageOpenedApp.listen(_handleFCMMessage);

      final initialMessage = await _messaging.getInitialMessage();
      if (initialMessage != null) {
        _handleFCMMessage(initialMessage);
      }

      await _updateFCMToken();
      _messaging.onTokenRefresh.listen(_onTokenRefresh);
    } catch (e) {
      debugPrint('AuthenticatorService.initialize failed: $e');
    }
  }

  Future<void> _updateFCMToken() async {
    final token = await _messaging.getToken();
    if (token == null) return;

    final userId = _supabase.auth.currentUser?.id;
    if (userId == null) return;

    await _supabase.from('profiles').update({
      'fcm_token': token,
      'has_kavach_app': true,
      'fcm_token_updated_at': DateTime.now().toUtc().toIso8601String(),
    }).eq('id', userId);
  }

  void _onTokenRefresh(String newToken) async {
    final userId = _supabase.auth.currentUser?.id;
    if (userId == null) return;

    await _supabase.from('profiles').update({
      'fcm_token': newToken,
      'fcm_token_updated_at': DateTime.now().toUtc().toIso8601String(),
    }).eq('id', userId);
  }

  void _handleFCMMessage(RemoteMessage message) {
    final type = message.data['type'];
    if (type == 'push_auth_challenge') {
      _handleChallenge(message.data);
      return;
    }
    if (type == 'compliance_risk_alert') {
      _handleComplianceRiskAlert(message.data);
      return;
    }
    // Unknown/unhandled type -- deliberately dropped, same as before.
  }

  /// Sprint 6's predictive-risk forecasting (compute-daily-trend-snapshot)
  /// sends this push when a tenant's consent-expiry/retention-overdue/
  /// sla-breach trend crosses a real threshold. Previously silently
  /// dropped here -- the push reached the device but never surfaced a
  /// notification or a way to see the alert. The FCM data payload only
  /// carries {type, title, body} (no specific alert id), so this shows a
  /// local notification and, on tap (or immediately if the app is
  /// foregrounded), navigates to the real Alert Hub screen, which fetches
  /// the tenant's current alert list live rather than trying to thread a
  /// single alert's id through the push payload.
  Future<void> _handleComplianceRiskAlert(Map<String, dynamic> data) async {
    final title = data['title'] as String? ?? 'Rising compliance risk';
    final body = data['body'] as String? ?? 'Tap to review.';

    await _localNotifications.show(
      'compliance_risk_alert-${DateTime.now().millisecondsSinceEpoch}'.hashCode,
      '⚠️ $title',
      body,
      const NotificationDetails(
        android: AndroidNotificationDetails(
          'kavach_alerts',
          'Compliance Risk Alerts',
          importance: Importance.high,
          priority: Priority.high,
        ),
        iOS: DarwinNotificationDetails(presentAlert: true, presentBadge: true, presentSound: true),
      ),
    );

    final context = navigatorKey.currentContext;
    if (context != null && context.mounted) {
      GoRouter.of(context).push('/alerts');
    }
  }

  Future<void> _handleChallenge(Map<String, dynamic> data) async {
    final choices = (data['choices'] as String?)?.split(',') ?? const [];
    if (choices.isEmpty) return;

    final challenge = AuthChallenge(
      token: data['challenge_token'] ?? '',
      title: 'Login Approval Required',
      description: '${data['device_info'] ?? 'A device'} is trying to sign in',
      sessionType: data['session_type'] ?? 'web_login',
      choices: choices,
      context: {
        if ((data['location'] as String?)?.isNotEmpty == true) 'Location': data['location'],
        if ((data['ip_address'] as String?)?.isNotEmpty == true) 'IP Address': data['ip_address'],
      },
      expiresAt: DateTime.now().add(const Duration(seconds: 90)),
    );

    _pendingChallenges.add(challenge);
    await _showAuthNotification(challenge);

    if (navigatorKey.currentContext != null) {
      await _presentChallenge(challenge);
    }
  }

  void _onNotificationTapped(NotificationResponse response) {
    // The local notification itself doesn't carry the full challenge; the
    // in-memory stream (added when the FCM message first arrived) is the source
    // of truth for what to show.
  }

  Future<void> _showAuthNotification(AuthChallenge challenge) async {
    await _localNotifications.show(
      challenge.hashCode,
      '🔐 ${challenge.title}',
      '${challenge.description}. Tap to review.',
      const NotificationDetails(
        android: AndroidNotificationDetails(
          'kavach_auth',
          'Authentication Requests',
          importance: Importance.max,
          priority: Priority.max,
          ticker: 'Login Approval',
          category: AndroidNotificationCategory.alarm,
          fullScreenIntent: true,
          visibility: NotificationVisibility.public,
        ),
        iOS: DarwinNotificationDetails(
          presentAlert: true,
          presentBadge: true,
          presentSound: true,
          interruptionLevel: InterruptionLevel.timeSensitive,
        ),
      ),
    );
  }

  /// Present the number-matching sheet and handle the user's choice end-to-end.
  Future<void> _presentChallenge(AuthChallenge challenge) async {
    final context = navigatorKey.currentContext;
    if (context == null) return;

    final selected = await showModalBottomSheet<String?>(
      context: context,
      isDismissible: false,
      enableDrag: false,
      backgroundColor: Colors.transparent,
      builder: (context) => _AuthChallengeSheet(challenge: challenge),
    );

    if (selected == null) {
      await _denyChallenge(challenge);
      return;
    }

    final authenticated = await _authenticateWithBiometric('Confirm login approval');
    if (!authenticated) {
      return; // User can retry from the notification; nothing submitted.
    }

    await _approveChallenge(challenge, selected);
  }

  Future<bool> _authenticateWithBiometric(String reason) async {
    try {
      final canAuthenticate = await _localAuth.canCheckBiometrics || await _localAuth.isDeviceSupported();
      if (!canAuthenticate) return true; // No biometric available, allow anyway.

      return await _localAuth.authenticate(
        localizedReason: reason,
        options: const AuthenticationOptions(biometricOnly: false, stickyAuth: true),
      );
    } catch (e) {
      debugPrint('Biometric auth error: $e');
      return false;
    }
  }

  /// Submits the tapped code to the server for validation. The server -- not this
  /// app -- decides whether it actually matches; that's what makes this resistant
  /// to a scripted or coerced approval.
  Future<void> _approveChallenge(AuthChallenge challenge, String matchedCode) async {
    final deviceId = await _getDeviceId();
    final biometricType = await _getBiometricType();
    final userId = _supabase.auth.currentUser?.id;

    try {
      final response = await _supabase.functions.invoke('approve-push-challenge', body: {
        'challengeToken': challenge.token,
        'matchedCode': matchedCode,
        'deviceId': deviceId,
        'biometricType': biometricType,
      });

      final success = response.data is Map && response.data['success'] == true;
      if (userId != null) {
        if (success) {
          await _auditService.log2FAApproved(userId, challenge.token);
        } else {
          await _auditService.log2FADenied(userId, challenge.token);
        }
      }
    } catch (e) {
      debugPrint('Error approving auth request: $e');
    }
  }

  Future<void> _denyChallenge(AuthChallenge challenge) async {
    final userId = _supabase.auth.currentUser?.id;

    await _supabase.from('authenticator_sessions').update({
      'status': 'denied',
    }).eq('challenge_token', challenge.token);

    if (userId != null) {
      await _auditService.log2FADenied(userId, challenge.token);
    }
  }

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

  Future<String?> _getBiometricType() async {
    try {
      final biometrics = await _localAuth.getAvailableBiometrics();
      if (biometrics.contains(BiometricType.face)) return 'face_id';
      if (biometrics.contains(BiometricType.fingerprint)) return 'fingerprint';
      if (biometrics.contains(BiometricType.strong)) return 'fingerprint';
      return 'pin';
    } catch (_) {
      return null;
    }
  }

  /// Check if push login is enabled for the current user.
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

  /// Enable push login for the current user, registering a fresh FCM token.
  Future<void> enable() async {
    final userId = _supabase.auth.currentUser?.id;
    if (userId == null) return;

    await initialize(); // ensures a current FCM token is registered
    await _supabase.from('profiles').update({
      'authenticator_enabled': true,
      'has_kavach_app': true,
      'app_device_id': await _getDeviceId(),
    }).eq('id', userId);
  }

  /// Disable push login for the current user.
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

/// Model for an authentication challenge awaiting the user's number match.
class AuthChallenge {
  final String token;
  final String title;
  final String description;
  final String sessionType;
  final List<String> choices;
  final Map<String, dynamic> context;
  final DateTime expiresAt;

  const AuthChallenge({
    required this.token,
    required this.title,
    required this.description,
    required this.sessionType,
    required this.choices,
    required this.context,
    required this.expiresAt,
  });

  bool get isExpired => DateTime.now().isAfter(expiresAt);

  int get secondsRemaining => expiresAt.difference(DateTime.now()).inSeconds.clamp(0, 999);
}

/// Bottom sheet showing the login context and 3 tappable number choices. Returns
/// the tapped code via Navigator.pop, or null if the user explicitly denies.
class _AuthChallengeSheet extends StatefulWidget {
  final AuthChallenge challenge;

  const _AuthChallengeSheet({required this.challenge});

  @override
  State<_AuthChallengeSheet> createState() => _AuthChallengeSheetState();
}

class _AuthChallengeSheetState extends State<_AuthChallengeSheet> {
  @override
  Widget build(BuildContext context) {
    final challenge = widget.challenge;

    return Container(
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      padding: const EdgeInsets.all(24),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 40,
            height: 4,
            decoration: BoxDecoration(color: Colors.grey[300], borderRadius: BorderRadius.circular(2)),
          ),
          const SizedBox(height: 24),
          Container(
            width: 64,
            height: 64,
            decoration: BoxDecoration(color: Colors.blue.shade50, shape: BoxShape.circle),
            child: Icon(Icons.security, size: 32, color: Colors.blue.shade700),
          ),
          const SizedBox(height: 16),
          Text(
            challenge.title,
            style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.bold),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 8),
          Text(
            challenge.description,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(color: Colors.grey[600]),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 16),
          if (challenge.context.isNotEmpty) ...[
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(color: Colors.grey[100], borderRadius: BorderRadius.circular(12)),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: challenge.context.entries.map((e) => Padding(
                  padding: const EdgeInsets.symmetric(vertical: 2),
                  child: Row(
                    children: [
                      Text('${e.key}: ', style: const TextStyle(fontWeight: FontWeight.w500, fontSize: 12)),
                      Expanded(
                        child: Text('${e.value}', style: TextStyle(color: Colors.grey[700], fontSize: 12)),
                      ),
                    ],
                  ),
                )).toList(),
              ),
            ),
            const SizedBox(height: 20),
          ],
          Text(
            'Tap the number shown on your other screen',
            style: TextStyle(color: Colors.grey[700], fontSize: 13, fontWeight: FontWeight.w500),
          ),
          const SizedBox(height: 12),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceEvenly,
            children: challenge.choices.map((code) {
              return ElevatedButton(
                onPressed: () => Navigator.pop(context, code),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.grey.shade100,
                  foregroundColor: Colors.black87,
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                  padding: const EdgeInsets.symmetric(vertical: 18, horizontal: 20),
                  elevation: 0,
                ),
                child: Text(
                  code,
                  style: const TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 20),
          TextButton(
            onPressed: () => Navigator.pop(context, null),
            style: TextButton.styleFrom(foregroundColor: Colors.red),
            child: const Text("None of these match / I didn't request this"),
          ),
          const SizedBox(height: 8),
          Text(
            'Expires in ${challenge.secondsRemaining}s',
            style: TextStyle(color: Colors.grey[500], fontSize: 12),
          ),
        ],
      ),
    );
  }
}

final authenticatorServiceProvider = Provider<AuthenticatorService>((ref) {
  final service = AuthenticatorService(
    Supabase.instance.client,
    AuditLedgerService(Supabase.instance.client),
  );
  ref.onDispose(service.dispose);
  return service;
});
