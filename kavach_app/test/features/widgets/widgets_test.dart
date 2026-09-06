import 'package:flutter_test/flutter_test.dart';
import 'package:kavach_app/features/widgets/widget_model.dart';

void main() {
  group('Widget Catalog', () {
    test('15 first-party widgets', () {
      expect(kWidgetCatalog.length, 15);
    });

    test('all widgets have unique IDs', () {
      final ids = kWidgetCatalog.map((w) => w.id).toList();
      expect(ids.length, ids.toSet().length);
    });

    test('6 categories covered', () {
      final categories = kWidgetCatalog.map((w) => w.category).toSet();
      expect(categories.length, 6);
      expect(categories, containsAll(WidgetCategory.values));
    });

    test('maturity distribution: 12 ready, 3 beta', () {
      final ready = kWidgetCatalog.where((w) => w.maturity == WidgetMaturity.ready);
      final beta = kWidgetCatalog.where((w) => w.maturity == WidgetMaturity.beta);
      expect(ready.length, 12);
      expect(beta.length, 3);
    });

    test('all widgets have at least one size', () {
      for (final w in kWidgetCatalog) {
        expect(w.sizes.isNotEmpty, isTrue, reason: '${w.id} has no sizes');
      }
    });

    test('all widgets have defaultSize in their sizes list', () {
      for (final w in kWidgetCatalog) {
        expect(w.sizes.contains(w.defaultSize), isTrue,
            reason: '${w.id} defaultSize not in sizes');
      }
    });

    test('all widgets support theme and a11y', () {
      for (final w in kWidgetCatalog) {
        expect(w.supportsTheme, isTrue, reason: '${w.id} theme');
        expect(w.supportsA11y, isTrue, reason: '${w.id} a11y');
      }
    });
  });

  group('Resolve Visible Widgets', () {
    test('filters by capability', () {
      final allCaps = <String>{
        'vault.read', 'consent.read', 'compliance.read', 'audit.read',
        'team.read', 'copilot.access', 'discovery.read', 'integrations.read',
      };
      final full = resolveVisibleWidgets(allCaps, true);
      final limited = resolveVisibleWidgets(<String>{}, false);
      expect(limited.length, lessThan(full.length));
      expect(
        limited.every((w) => w.requiredCapabilities.isEmpty),
        isTrue,
      );
    });

    test('hides beta when showBeta=false', () {
      final allCaps = <String>{
        'vault.read', 'consent.read', 'compliance.read', 'audit.read',
        'team.read', 'copilot.access', 'discovery.read', 'integrations.read',
      };
      final withBeta = resolveVisibleWidgets(allCaps, true);
      final noBeta = resolveVisibleWidgets(allCaps, false);
      expect(withBeta.length, greaterThan(noBeta.length));
      expect(
        noBeta.every((w) => w.maturity == WidgetMaturity.ready),
        isTrue,
      );
    });
  });

  group('Default Layout', () {
    test('4 sections', () {
      expect(kDefaultLayout.sections.length, 4);
    });

    test('4 columns', () {
      expect(kDefaultLayout.columns, 4);
    });

    test('all widget placements reference real widgets', () {
      final validIds = kWidgetCatalog.map((w) => w.id).toSet();
      for (final section in kDefaultLayout.sections) {
        for (final placement in section.widgets) {
          expect(validIds.contains(placement.widgetId), isTrue,
              reason: 'Unknown widget: ${placement.widgetId}');
        }
      }
    });

    test('no placement overflows grid', () {
      for (final section in kDefaultLayout.sections) {
        for (final p in section.widgets) {
          expect(p.col + p.width <= kDefaultLayout.columns, isTrue,
              reason: '${p.widgetId} overflows');
        }
      }
    });
  });

  group('Layout Validation', () {
    test('valid layout passes', () {
      final errors = validateLayout(kDefaultLayout);
      expect(errors, isEmpty);
    });

    test('unknown widget detected', () {
      final bad = DashboardLayout(
        version: 1,
        columns: 4,
        sections: [
          LayoutSection(
            id: 'test',
            label: 'Test',
            order: 0,
            collapsed: false,
            widgets: [
              WidgetPlacement(
                widgetId: 'nonexistent',
                col: 0,
                row: 0,
                width: 1,
                height: 1,
                pinned: false,
                hidden: false,
              ),
            ],
          ),
        ],
      );
      final errors = validateLayout(bad);
      expect(errors.isNotEmpty, isTrue);
    });
  });

  group('Layout Recovery', () {
    test('removes unknown widgets', () {
      final broken = DashboardLayout(
        version: 1,
        columns: 4,
        sections: [
          LayoutSection(
            id: 'test',
            label: 'Test',
            order: 0,
            collapsed: false,
            widgets: [
              WidgetPlacement(
                widgetId: 'deleted_widget',
                col: 0,
                row: 0,
                width: 1,
                height: 1,
                pinned: false,
                hidden: false,
              ),
              WidgetPlacement(
                widgetId: 'privacy_score',
                col: 1,
                row: 0,
                width: 1,
                height: 1,
                pinned: false,
                hidden: false,
              ),
            ],
          ),
        ],
      );
      final recovered = recoverLayout(broken);
      expect(recovered.sections[0].widgets.length, 1);
      expect(recovered.sections[0].widgets[0].widgetId, 'privacy_score');
    });
  });

  group('Widget State Machine', () {
    test('all states have valid transitions', () {
      for (final state in WidgetLifecycle.values) {
        final transitions = kWidgetStateTransitions[state];
        expect(transitions, isNotNull, reason: '${state.name} has no transitions');
      }
    });

    test('hidden can only go to loading', () {
      expect(kWidgetStateTransitions[WidgetLifecycle.hidden], [WidgetLifecycle.loading]);
    });

    test('error can go to loading or hidden', () {
      expect(kWidgetStateTransitions[WidgetLifecycle.error],
          containsAll([WidgetLifecycle.loading, WidgetLifecycle.hidden]));
    });
  });
}
