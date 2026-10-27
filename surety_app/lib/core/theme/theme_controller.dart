import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';

import 'theme_registry.dart';

const _themePreferenceKey = 'surety.theme';
const _amoledPreferenceKey = 'surety.theme.cyber_midnight.amoled';

class ThemePreference {
  const ThemePreference({required this.id, this.amoled = false});

  final SuretyThemeId id;
  final bool amoled;

  ThemePreference copyWith({SuretyThemeId? id, bool? amoled}) => ThemePreference(
        id: id ?? this.id,
        amoled: amoled ?? this.amoled,
      );
}

class ThemePreferenceNotifier extends AsyncNotifier<ThemePreference> {
  @override
  Future<ThemePreference> build() async {
    final preferences = await SharedPreferences.getInstance();
    return ThemePreference(
      id: SuretyThemeRegistry.parseStored(
        preferences.getString(_themePreferenceKey),
      ),
      amoled: preferences.getBool(_amoledPreferenceKey) ?? false,
    );
  }

  Future<void> select(SuretyThemeId id) async {
    final current = state.value ?? const ThemePreference(id: SuretyThemeRegistry.defaultId);
    final next = current.copyWith(id: id);
    state = AsyncData(next);
    final preferences = await SharedPreferences.getInstance();
    await preferences.setString(_themePreferenceKey, id.name);
  }

  Future<void> setAmoled(bool enabled) async {
    final current = state.value ?? const ThemePreference(id: SuretyThemeRegistry.defaultId);
    final next = current.copyWith(amoled: enabled);
    state = AsyncData(next);
    final preferences = await SharedPreferences.getInstance();
    await preferences.setBool(_amoledPreferenceKey, enabled);
  }
}

final themePreferenceProvider =
    AsyncNotifierProvider<ThemePreferenceNotifier, ThemePreference>(
  ThemePreferenceNotifier.new,
);
