import 'package:device_info_plus/device_info_plus.dart';
import 'package:flutter/foundation.dart';
import 'package:package_info_plus/package_info_plus.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

/// Internal crash/error reporting, replacing sentry_flutter.
///
/// See supabase/functions/kavach-telemetry -- reports go to Kavach's own
/// backend (the kavach-telemetry edge function) instead of directly to a
/// third-party US-hosted service from every device, matching this
/// product's Zero-PII/Zero-Trust positioning. Never throws: a broken
/// telemetry path must not crash the app it's trying to report crashes
/// from.
class TelemetryService {
  static Future<void> captureException(Object exception, {StackTrace? stackTrace, Map<String, dynamic>? context}) async {
    try {
      final deviceId = await _getDeviceId();
      final packageInfo = await PackageInfo.fromPlatform();

      await Supabase.instance.client.functions.invoke(
        'kavach-telemetry',
        body: {
          'device_id': deviceId,
          'platform': defaultTargetPlatform.name,
          'app_version': '${packageInfo.version}+${packageInfo.buildNumber}',
          'message': exception.toString(),
          'stack_trace': stackTrace?.toString(),
          'context': context,
        },
      );
    } catch (e) {
      debugPrint('TelemetryService: failed to report exception: $e');
    }
  }

  static Future<String> _getDeviceId() async {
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
}
