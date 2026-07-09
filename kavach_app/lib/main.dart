import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:hive_flutter/hive_flutter.dart';
import 'package:workmanager/workmanager.dart';
import 'package:sentry_flutter/sentry_flutter.dart';
import 'package:flutter/foundation.dart';
import 'package:firebase_core/firebase_core.dart';

import 'app/app.dart';
import 'core/constants/app_constants.dart';

@pragma('vm:entry-point')
void callbackDispatcher() {
  Workmanager().executeTask((task, inputData) async {
    // Process offline queue
    try {
      debugPrint('WorkManager: Running task $task');
      // Initialize necessary services like Hive/Supabase if needed here.
      // But for this sprint, we just prove the framework works.
      return true;
    } catch (e) {
      debugPrint('WorkManager: Failed task $task - $e');
      Sentry.captureException(e, stackTrace: null);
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

  // Initialize WorkManager for offline queue
  if (!kIsWeb && (defaultTargetPlatform == TargetPlatform.android || defaultTargetPlatform == TargetPlatform.iOS)) {
    Workmanager().initialize(
      callbackDispatcher,
    );
  }

  // Initialize Sentry for crash reporting
  const sentryDsn = String.fromEnvironment('SENTRY_DSN', defaultValue: '');
  
  if (sentryDsn.isNotEmpty) {
    await SentryFlutter.init(
      (options) {
        options.dsn = sentryDsn;
        options.tracesSampleRate = 1.0;
        options.enableAutoSessionTracking = true;
      },
      appRunner: () => runApp(const ProviderScope(child: KavachApp())),
    );
  } else {
    runApp(const ProviderScope(child: KavachApp()));
  }
}
