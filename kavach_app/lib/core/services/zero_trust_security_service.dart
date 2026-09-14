import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class SecurityState {
  final bool isLocked;
  final String reason;

  const SecurityState({this.isLocked = false, this.reason = ''});
}

class ZeroTrustSecurityService extends StateNotifier<SecurityState>
    with WidgetsBindingObserver {
  ZeroTrustSecurityService() : super(const SecurityState()) {
    WidgetsBinding.instance.addObserver(this);
  }

  DateTime? _pausedTime;
  static const int _gracePeriodSeconds = 60;

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.paused ||
        state == AppLifecycleState.inactive) {
      _pausedTime ??= DateTime.now();
    } else if (state == AppLifecycleState.resumed) {
      if (_pausedTime != null) {
        final backgroundDuration = DateTime.now().difference(_pausedTime!);
        if (backgroundDuration.inSeconds > _gracePeriodSeconds) {
          lockSession(
              'Session expired due to inactivity. Please authenticate to resume.');
        }
        _pausedTime = null;
      }
    }
  }

  void lockSession(String reason) {
    state = SecurityState(isLocked: true, reason: reason);
  }

  void unlockSession() {
    state = const SecurityState(isLocked: false, reason: '');
    _pausedTime = null;
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }
}

final securityServiceProvider =
    StateNotifierProvider<ZeroTrustSecurityService, SecurityState>((ref) {
  return ZeroTrustSecurityService();
});
