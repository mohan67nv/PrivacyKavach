import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter/material.dart';

class NudgeNotificationHandler {
  static const _channel = MethodChannel('com.kavach.app/nudge');

  static Future<void> checkInitialRoute(BuildContext context) async {
    try {
      final String? route = await _channel.invokeMethod('getInitialRoute');
      if (route != null && route.isNotEmpty) {
        if (context.mounted) {
          context.push(route);
        }
      }
    } catch (e) {
      debugPrint('NudgeNotificationHandler: Failed to get initial route - \$e');
    }
  }
}
