import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'app/startup/startup_failure_app.dart';
import 'app/surety_app.dart';
import 'core/backend/supabase_bootstrap.dart';
import 'core/backend/supabase_providers.dart';
import 'core/config/app_environment.dart';

Future<void> bootstrap({
  AppEnvironment? environment,
  BackendBootstrap? backend,
}) async {
  WidgetsFlutterBinding.ensureInitialized();
  try {
    final resolvedEnvironment = environment ?? AppEnvironment.fromCompileTime();
    final client = await (backend ?? SupabaseBackendBootstrap()).initialize(
      resolvedEnvironment,
    );
    runApp(
      ProviderScope(
        overrides: [supabaseClientProvider.overrideWithValue(client)],
        child: const SuretyApp(),
      ),
    );
  } on Object {
    runApp(const ProviderScope(child: StartupFailureApp()));
  }
}
