import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../core/theme/theme_controller.dart';
import '../core/theme/theme_registry.dart';
import '../features/auth/application/identity_session_controller.dart';
import 'router/app_router.dart';

class SuretyApp extends ConsumerWidget {
  const SuretyApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(appRouterProvider);
    // Keeps the platform identity/session bootstrap (ADR-0022) alive for the
    // app's lifetime, independent of which screen is on-screen.
    ref.watch(identitySessionControllerProvider);
    final preference = ref.watch(themePreferenceProvider).value ??
        const ThemePreference(id: SuretyThemeRegistry.defaultId);
    return MaterialApp.router(
      title: 'Surety',
      debugShowCheckedModeBanner: false,
      routerConfig: router,
      theme: SuretyThemeRegistry.themeFor(
        preference.id,
        amoled: preference.amoled,
      ),
    );
  }
}
