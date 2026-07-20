import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:hive_flutter/hive_flutter.dart';
import 'package:workmanager/workmanager.dart';
import 'package:flutter/foundation.dart';
import 'package:firebase_core/firebase_core.dart';

import 'app/app.dart';
import 'core/constants/app_constants.dart';
import 'core/services/telemetry_service.dart';
import 'core/services/background_upload_retry.dart';

const String offlineQueueRetryTask = 'offline_queue_retry';

@pragma('vm:entry-point')
void callbackDispatcher() {
  Workmanager().executeTask((task, inputData) async {
    try {
      debugPrint('WorkManager: Running task $task');
      if (task == offlineQueueRetryTask) {
        final retried = await retryAllQueuedUploads();
        debugPrint('WorkManager: Retried $retried queued upload(s)');
      }
      return true;
    } catch (e) {
      debugPrint('WorkManager: Failed task $task - $e');
      await TelemetryService.captureException(e, context: {'task': task});
      return false;
    }
  });
}

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Set preferred orientations
  await SystemChrome.setPreferredOrientations([
    DeviceOrientation.portraitUp,
    DeviceOrientation.portraitDown,
  ]);

  // Set system UI overlay style - Light Theme
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.dark,  // Dark icons on light background
      systemNavigationBarColor: Color(0xFFFAFAFA),  // Ghost white
      systemNavigationBarIconBrightness: Brightness.dark,
    ),
  );

  // Initialize Hive for local encrypted storage
  await Hive.initFlutter();

  // Initialize Firebase (push notifications for login approval, biometric 2FA).
  // Android reads config automatically from android/app/google-services.json via
  // the Gradle plugin; no equivalent iOS config exists yet, so this is guarded --
  // a missing/misconfigured platform should degrade push features, not crash the app.
  if (!kIsWeb) {
    try {
      await Firebase.initializeApp();
    } catch (e) {
      debugPrint('Firebase initialization failed (push login/2FA will be unavailable): $e');
    }
  }

  // Initialize Supabase
  await Supabase.initialize(
    url: AppConstants.supabaseUrl,
    anonKey: AppConstants.supabaseAnonKey,
    authOptions: const FlutterAuthClientOptions(
      authFlowType: AuthFlowType.pkce,
    ),
  );

  // Initialize WorkManager for offline queue. registerPeriodicTask is the
  // "app closed" half of the offline queue's retry story -- the
  // connectivity-regained listener (app_shell.dart) is the "app open"
  // half; previously neither existed, so a queued upload only ever
  // retried if a screen happened to call VaultService.retryQueuedUploads()
  // itself (e.g. reopening the guided discovery screen).
  if (!kIsWeb && (defaultTargetPlatform == TargetPlatform.android || defaultTargetPlatform == TargetPlatform.iOS)) {
    Workmanager().initialize(
      callbackDispatcher,
    );
    Workmanager().registerPeriodicTask(
      offlineQueueRetryTask,
      offlineQueueRetryTask,
      frequency: const Duration(hours: 1),
      constraints: Constraints(
        networkType: NetworkType.connected,
      ),
      existingWorkPolicy: ExistingPeriodicWorkPolicy.keep,
    );
  }

  // Crash reporting: see TelemetryService -- reports go to Kavach's own
  // kavach-telemetry edge function rather than to a third-party service
  // (sentry_flutter, previously used here, sent device identifiers and
  // crash metadata directly to Sentry's US-hosted servers from every
  // device, unconditionally -- see docs/Audit/KNOWN_GAPS.md).
  FlutterError.onError = (FlutterErrorDetails details) {
    FlutterError.presentError(details);
    TelemetryService.captureException(
      details.exceptionAsString(),
      stackTrace: details.stack,
      context: {'library': details.library},
    );
  };
  PlatformDispatcher.instance.onError = (error, stack) {
    TelemetryService.captureException(error, stackTrace: stack, context: {'source': 'platform_dispatcher'});
    return true;
  };

  runApp(const ProviderScope(child: KavachApp()));
}
