import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../theme/app_theme.dart';

/// Theme modes: dark, light, gold
enum AppThemeMode { dark, light, green }

/// Theme state notifier with persistence
class ThemeNotifier extends StateNotifier<AppThemeMode> {
  static const String _key = 'app_theme_mode';

  ThemeNotifier() : super(AppThemeMode.light) {
    _loadTheme();
  }

  Future<void> _loadTheme() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final themeName = prefs.getString(_key) ?? 'light';
      state = AppThemeMode.values.firstWhere(
        (e) => e.name == themeName,
        orElse: () => AppThemeMode.light,
      );
    } catch (e) {
      state = AppThemeMode.light;
    }
  }

  Future<void> setTheme(AppThemeMode mode) async {
    state = mode;
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_key, mode.name);
    } catch (e) {
      debugPrint('Error saving theme: $e');
    }
  }

  ThemeData getThemeData(AppThemeMode mode) {
    switch (mode) {
      case AppThemeMode.dark:
        return AppTheme.darkTheme;
      case AppThemeMode.light:
        return AppTheme.lightTheme;
      case AppThemeMode.green:
        return AppTheme.wiseGreenTheme;
    }
  }
}

/// Global theme provider
final themeProvider = StateNotifierProvider<ThemeNotifier, AppThemeMode>(
  (ref) => ThemeNotifier(),
);

/// Helper to get ThemeData
final themeDataProvider = Provider<ThemeData>((ref) {
  final mode = ref.watch(themeProvider);
  return ref.read(themeProvider.notifier).getThemeData(mode);
});
