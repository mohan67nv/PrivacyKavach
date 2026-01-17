import 'dart:async';

import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:flutter/foundation.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

/// Push Auth Handler - Handles push notification based 2FA for web portal login
/// 
/// This creates a Google-style multi-device authentication flow:
/// 1. User tries to login on Kavach Web Portal
/// 2. Portal calls Supabase function `push-auth-challenge`
/// 3. Function sends FCM push to user's Kavach mobile app
/// 4. This handler receives the push and shows approval UI
/// 5. User approves with biometric
/// 6. Portal polls/subscribes to see approval and completes login
class PushAuthHandler {
  static PushAuthHandler? _instance;
  static PushAuthHandler get instance => _instance ??= PushAuthHandler._();
  
  final FirebaseMessaging _messaging = FirebaseMessaging.instance;
  final FlutterLocalNotificationsPlugin _localNotifications = FlutterLocalNotificationsPlugin();
  final SupabaseClient _supabase = Supabase.instance.client;
  
  // Callbacks for handling auth requests
  Function(PushAuthRequest)? onAuthRequest;
  
  // Active auth request
  PushAuthRequest? _activeRequest;
  PushAuthRequest? get activeRequest => _activeRequest;
  
  PushAuthHandler._();
  
  /// Initialize push auth handler
  Future<void> initialize() async {
    // Request notification permissions
    await _messaging.requestPermission(
      alert: true,
      badge: true,
      sound: true,
      criticalAlert: true,
    );
    
    // Initialize local notifications
    await _localNotifications.initialize(
      const InitializationSettings(
        android: AndroidInitializationSettings('@mipmap/ic_launcher'),
        iOS: DarwinInitializationSettings(),
      ),
      onDidReceiveNotificationResponse: _onNotificationTapped,
    );
    
    // Create high-priority channel for auth requests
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
    
    // Listen for FCM messages
    FirebaseMessaging.onMessage.listen(_handleForegroundMessage);
    FirebaseMessaging.onMessageOpenedApp.listen(_handleBackgroundTap);
    
    // Check if app was opened from a terminated state notification
    final initialMessage = await _messaging.getInitialMessage();
    if (initialMessage != null) {
      _handleBackgroundTap(initialMessage);
    }
    
    // Get and store FCM token
    await _updateFCMToken();
    
    // Listen for token refresh
    _messaging.onTokenRefresh.listen(_onTokenRefresh);
  }
  
  /// Get FCM token and store in Supabase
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
  
  /// Handle FCM token refresh
  void _onTokenRefresh(String newToken) async {
    final userId = _supabase.auth.currentUser?.id;
    if (userId == null) return;
    
    await _supabase.from('profiles').update({
      'fcm_token': newToken,
      'fcm_token_updated_at': DateTime.now().toUtc().toIso8601String(),
    }).eq('id', userId);
  }
  
  /// Handle foreground FCM message
  void _handleForegroundMessage(RemoteMessage message) {
    if (message.data['type'] == 'push_auth_challenge') {
      final request = PushAuthRequest.fromFCM(message.data);
      _activeRequest = request;
      
      // Show local notification
      _showAuthNotification(request);
      
      // Trigger callback
      onAuthRequest?.call(request);
    }
  }
  
  /// Handle background message tap
  void _handleBackgroundTap(RemoteMessage message) {
    if (message.data['type'] == 'push_auth_challenge') {
      final request = PushAuthRequest.fromFCM(message.data);
      _activeRequest = request;
      onAuthRequest?.call(request);
    }
  }
  
  /// Handle notification tap when app is in foreground
  void _onNotificationTapped(NotificationResponse response) {
    if (_activeRequest != null) {
      onAuthRequest?.call(_activeRequest!);
    }
  }
  
  /// Show high-priority auth notification
  Future<void> _showAuthNotification(PushAuthRequest request) async {
    await _localNotifications.show(
      request.hashCode,
      '🔐 Login Approval Required',
      '${request.deviceInfo} is trying to sign in. Tap to approve.',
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
  
  /// Approve an auth request
  Future<bool> approveRequest(PushAuthRequest request, String biometricType) async {
    try {
      await _supabase.from('authenticator_sessions').update({
        'status': 'approved',
        'approved_at': DateTime.now().toUtc().toIso8601String(),
        'biometric_type': biometricType,
      }).eq('challenge_token', request.challengeToken);
      
      _activeRequest = null;
      return true;
    } catch (e) {
      debugPrint('Error approving auth request: $e');
      return false;
    }
  }
  
  /// Deny an auth request
  Future<bool> denyRequest(PushAuthRequest request) async {
    try {
      await _supabase.from('authenticator_sessions').update({
        'status': 'denied',
        'denied_at': DateTime.now().toUtc().toIso8601String(),
      }).eq('challenge_token', request.challengeToken);
      
      _activeRequest = null;
      return true;
    } catch (e) {
      debugPrint('Error denying auth request: $e');
      return false;
    }
  }
  
  /// Clear active request
  void clearActiveRequest() {
    _activeRequest = null;
    _localNotifications.cancelAll();
  }
}

/// Model for a push auth request
class PushAuthRequest {
  final String challengeToken;
  final String sessionType;
  final String deviceInfo;
  final String? location;
  final String? ipAddress;
  final DateTime createdAt;
  final DateTime expiresAt;
  
  const PushAuthRequest({
    required this.challengeToken,
    required this.sessionType,
    required this.deviceInfo,
    this.location,
    this.ipAddress,
    required this.createdAt,
    required this.expiresAt,
  });
  
  factory PushAuthRequest.fromFCM(Map<String, dynamic> data) {
    return PushAuthRequest(
      challengeToken: data['challenge_token'] ?? '',
      sessionType: data['session_type'] ?? 'web_login',
      deviceInfo: data['device_info'] ?? 'Unknown device',
      location: data['location'],
      ipAddress: data['ip_address'],
      createdAt: DateTime.now(),
      expiresAt: DateTime.now().add(const Duration(seconds: 60)),
    );
  }
  
  bool get isExpired => DateTime.now().isAfter(expiresAt);
  int get secondsRemaining => expiresAt.difference(DateTime.now()).inSeconds.clamp(0, 60);
  
  String get formattedExpiry {
    final remaining = secondsRemaining;
    return '${remaining}s remaining';
  }
}
