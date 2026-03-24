import 'package:flutter/services.dart';
import 'package:flutter/material.dart';

class SecurityController {
  static const _channel = MethodChannel('com.kavach.app/security');

  /// Enables or disables screenshot protection
  static Future<void> setSecureFlag(bool secure) async {
    try {
      await _channel.invokeMethod('setSecureFlag', {'secure': secure});
    } catch (e) {
      debugPrint('SecurityController: Failed to toggle secure flag - \$e');
    }
  }
}

/// A mixin to apply FLAG_SECURE automatically to sensitive screens
mixin SecureScreenMixin<T extends StatefulWidget> on State<T> {
  @override
  void initState() {
    super.initState();
    SecurityController.setSecureFlag(true);
  }

  @override
  void dispose() {
    SecurityController.setSecureFlag(false);
    super.dispose();
  }
}
