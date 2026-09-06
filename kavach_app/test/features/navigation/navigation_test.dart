import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/navigation/nav_model.dart';

void main() {
  group('Nav Model', () {
    test('4 nav groups in correct order', () {
      expect(NavGroup.values.length, 4);
      expect(NavGroup.values[0], NavGroup.core);
      expect(NavGroup.values[1], NavGroup.intelligence);
      expect(NavGroup.values[2], NavGroup.governance);
      expect(NavGroup.values[3], NavGroup.platform);
    });

    test('nav manifest has items in all 4 groups', () {
      final groups = navManifest.map((i) => i.group).toSet();
      expect(groups, containsAll(NavGroup.values));
    });

    test('all nav items have unique ids', () {
      final ids = navManifest.map((i) => i.id).toList();
      expect(ids.length, ids.toSet().length);
    });

    test('18 total nav items', () {
      expect(navManifest.length, 18);
    });

    test('5 mobile bottom nav items', () {
      final bottom = navManifest.where((i) => i.mobileBottomNav).toList();
      expect(bottom.length, 5);
    });

    test('bottom nav order: home, vault, scanner, notifications, settings', () {
      final bottom = navManifest.where((i) => i.mobileBottomNav).toList()
        ..sort((a, b) =>
            (a.mobileBottomNavOrder ?? 99).compareTo(b.mobileBottomNavOrder ?? 99));
      expect(bottom[0].id, 'home');
      expect(bottom[1].id, 'vault');
      expect(bottom[2].id, 'scanner');
      expect(bottom[3].id, 'notifications');
      expect(bottom[4].id, 'settings');
    });

    test('all routes start with /', () {
      for (final item in navManifest) {
        expect(item.route.startsWith('/'), isTrue, reason: '${item.id} route');
      }
    });
  });

  group('Command Registry', () {
    test('12 commands', () {
      expect(commandRegistry.length, 12);
    });

    test('all commands have unique ids', () {
      final ids = commandRegistry.map((c) => c.id).toList();
      expect(ids.length, ids.toSet().length);
    });

    test('navigate commands have route actions', () {
      final navCmds =
          commandRegistry.where((c) => c.category == CommandCategory.navigate);
      for (final cmd in navCmds) {
        expect(cmd.action.startsWith('/'), isTrue, reason: cmd.id);
      }
    });

    test('action commands have route actions', () {
      final actionCmds =
          commandRegistry.where((c) => c.category == CommandCategory.action);
      for (final cmd in actionCmds) {
        expect(cmd.action.startsWith('/'), isTrue, reason: cmd.id);
      }
    });
  });

  group('Contextual FABs', () {
    test('home route has scan FAB', () {
      expect(fabForRoute('/')?.id, 'fab_scan');
    });

    test('vault route has upload FAB', () {
      expect(fabForRoute('/vault')?.id, 'fab_upload');
    });

    test('consent route has new consent FAB', () {
      expect(fabForRoute('/consent')?.id, 'fab_new_consent');
    });

    test('team route has invite FAB', () {
      expect(fabForRoute('/team')?.id, 'fab_invite');
    });

    test('reports route has generate FAB', () {
      expect(fabForRoute('/reports')?.id, 'fab_generate');
    });

    test('unknown route returns null', () {
      expect(fabForRoute('/nonexistent'), isNull);
    });
  });

  group('Nav Resolver (logic)', () {
    final allCaps = <String>{
      'vault.read', 'vault.write', 'discovery.read', 'copilot.access',
      'consent.read', 'consent.write', 'compliance.read', 'reports.read',
      'audit.read', 'evidence.read', 'policies.read', 'team.read',
      'team.write', 'integrations.read', 'widgets.read',
    };

    test('filters by capability', () {
      final limitedCaps = <String>{'vault.read', 'consent.read'};
      final full = resolveNavItems(allCaps, showPreview: true);
      final limited = resolveNavItems(limitedCaps, showPreview: false);
      expect(limited.length, lessThan(full.length));
      expect(limited.any((i) => i.id == 'copilot'), isFalse);
      expect(limited.any((i) => i.id == 'team'), isFalse);
    });

    test('hides preview items when showPreview is false', () {
      final withPreview = resolveNavItems(allCaps, showPreview: true);
      final noPreview = resolveNavItems(allCaps, showPreview: false);
      final previewItems =
          withPreview.where((i) => i.maturity == NavItemMaturity.preview);
      expect(previewItems.isNotEmpty, isTrue);
      for (final item in previewItems) {
        expect(noPreview.any((i) => i.id == item.id), isFalse);
      }
    });

    test('workspace switch target is 300ms', () {
      expect(workspaceSwitchTargetMs, 300);
    });
  });

  group('Command Search', () {
    final allCaps = <String>{
      'vault.read', 'vault.write', 'discovery.read', 'copilot.access',
      'consent.read', 'consent.write', 'compliance.read', 'reports.read',
      'audit.read', 'evidence.read', 'policies.read', 'team.read',
      'team.write', 'integrations.read', 'widgets.read',
    };

    test('finds commands by keyword', () {
      final results = searchCommandItems('vault', allCaps);
      expect(results.isNotEmpty, isTrue);
      expect(results.any((c) => c.id == 'nav.vault'), isTrue);
    });

    test('finds commands by label', () {
      final results = searchCommandItems('home', allCaps);
      expect(results.isNotEmpty, isTrue);
      expect(results.any((c) => c.id == 'nav.home'), isTrue);
    });

    test('empty query returns empty', () {
      final results = searchCommandItems('', allCaps);
      expect(results, isEmpty);
    });

    test('filters by capability', () {
      final limitedCaps = <String>{};
      final results = searchCommandItems('vault', limitedCaps);
      expect(results.any((c) => c.id == 'nav.vault'), isFalse);
    });
  });
}
