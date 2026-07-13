import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../navigation/nav_resolver.dart';
import 'settings_model.dart';

// ─── Resolved Settings Sections ──────────────────────────────────────────────

/// Provides the list of settings sections visible to the current user,
/// filtered by their capabilities.
final settingsSectionsProvider = Provider<List<SettingsSectionDef>>((ref) {
  final capabilities = ref.watch(userCapabilitiesProvider);
  return resolveSettingsSections(capabilities);
});

// ─── Labs Features ───────────────────────────────────────────────────────────

/// Provides all labs features the current user has capability to see.
final labsFeaturesProvider = Provider<List<LabsFeature>>((ref) {
  final capabilities = ref.watch(userCapabilitiesProvider);
  return kLabsFeatures.where((feature) {
    if (feature.gatedBy != null && !capabilities.contains(feature.gatedBy)) {
      return false;
    }
    return true;
  }).toList();
});

// ─── Labs Toggle State ───────────────────────────────────────────────────────

/// User-controlled toggle state for labs features.
/// Keys are feature IDs, values are enabled/disabled.
final labsEnabledProvider = StateProvider<Map<String, bool>>((ref) {
  return {};
});
