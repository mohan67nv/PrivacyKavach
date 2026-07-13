import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/settings/settings_model.dart';

void main() {
  group('Settings Registry', () {
    test('11 settings sections', () {
      expect(kSettingsRegistry.length, 11);
      expect(SettingsSection.values.length, 11);
    });

    test('all sections have unique IDs', () {
      final ids = kSettingsRegistry.map((s) => s.id).toList();
      expect(ids.length, ids.toSet().length);
    });

    test('sections are in sequential order', () {
      for (var i = 0; i < kSettingsRegistry.length; i++) {
        expect(kSettingsRegistry[i].order, i, reason: '${kSettingsRegistry[i].id}');
      }
    });

    test('appearance is first, support is last', () {
      expect(kSettingsRegistry.first.id, SettingsSection.appearance);
      expect(kSettingsRegistry.last.id, SettingsSection.support);
    });
  });

  group('Profile Registry', () {
    test('6 profile sections', () {
      expect(kProfileRegistry.length, 6);
      expect(ProfileSection.values.length, 6);
    });

    test('all sections have unique IDs', () {
      final ids = kProfileRegistry.map((s) => s.id).toList();
      expect(ids.length, ids.toSet().length);
    });

    test('account_deletion is destructive and requires reauth', () {
      final deletion = kProfileRegistry.firstWhere(
          (s) => s.id == ProfileSection.accountDeletion);
      expect(deletion.destructive, isTrue);
      expect(deletion.requiresReauth, isTrue);
    });

    test('api_keys and data_export require reauth', () {
      final apiKeys = kProfileRegistry.firstWhere(
          (s) => s.id == ProfileSection.apiKeys);
      final export_ = kProfileRegistry.firstWhere(
          (s) => s.id == ProfileSection.dataExport);
      expect(apiKeys.requiresReauth, isTrue);
      expect(export_.requiresReauth, isTrue);
    });

    test('destructive items come after non-destructive', () {
      final nonDestructiveOrders = kProfileRegistry
          .where((s) => !s.destructive)
          .map((s) => s.order);
      final destructiveOrders = kProfileRegistry
          .where((s) => s.destructive)
          .map((s) => s.order);
      if (destructiveOrders.isNotEmpty && nonDestructiveOrders.isNotEmpty) {
        expect(
          destructiveOrders.reduce((a, b) => a < b ? a : b),
          greaterThan(nonDestructiveOrders.reduce((a, b) => a > b ? a : b)),
        );
      }
    });
  });

  group('Labs Features', () {
    test('5 labs features', () {
      expect(kLabsFeatures.length, 5);
    });

    test('all features have unique IDs', () {
      final ids = kLabsFeatures.map((f) => f.id).toList();
      expect(ids.length, ids.toSet().length);
    });

    test('none enabled by default', () {
      expect(kLabsFeatures.every((f) => !f.enabledByDefault), isTrue);
    });
  });

  group('Trust Center', () {
    test('6 trust center sections', () {
      expect(TrustCenterSection.values.length, 6);
    });
  });

  group('Settings Resolver', () {
    test('filters by capability', () {
      final allCaps = <String>{
        'vault.read', 'integrations.read', 'team.read', 'audit.read',
        'copilot.access',
      };
      final full = resolveSettingsSections(allCaps);
      final limited = resolveSettingsSections(<String>{});
      expect(limited.length, lessThan(full.length));
      expect(full.length, 11);
    });

    test('sections without requiredCapability always show', () {
      final limited = resolveSettingsSections(<String>{});
      final alwaysVisible = kSettingsRegistry
          .where((s) => s.requiredCapability == null)
          .length;
      expect(limited.length, alwaysVisible);
    });
  });
}
