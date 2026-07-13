import 'dart:math';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../navigation/nav_resolver.dart';
import 'widget_model.dart';

// ─── Catalog Provider ────────────────────────────────────────────────────────

final widgetCatalogProvider = Provider<List<WidgetManifest>>((ref) {
  return kWidgetCatalog;
});

// ─── Show Beta Toggle ────────────────────────────────────────────────────────

final widgetShowBetaProvider = StateProvider<bool>((ref) => false);

// ─── Visible Widgets ─────────────────────────────────────────────────────────

final visibleWidgetsProvider = Provider<List<WidgetManifest>>((ref) {
  final capabilities = ref.watch(userCapabilitiesProvider);
  final showBeta = ref.watch(widgetShowBetaProvider);
  return resolveVisibleWidgets(capabilities, showBeta);
});

// ─── Per-Widget State ────────────────────────────────────────────────────────

final widgetStateProvider =
    StateProvider.family<WidgetLifecycle, String>((ref, widgetId) => WidgetLifecycle.loading);

// ─── Dashboard Layout Notifier ───────────────────────────────────────────────

final dashboardLayoutProvider =
    StateNotifierProvider<DashboardLayoutNotifier, DashboardLayout>((ref) {
  return DashboardLayoutNotifier();
});

class DashboardLayoutNotifier extends StateNotifier<DashboardLayout> {
  DashboardLayoutNotifier() : super(kDefaultLayout);

  void move(String widgetId, int col, int row) {
    state = state.copyWith(
      sections: state.sections.map((s) {
        return s.copyWith(
          widgets: s.widgets.map((p) {
            if (p.widgetId == widgetId) return p.copyWith(col: col, row: row);
            return p;
          }).toList(),
        );
      }).toList(),
    );
  }

  void resize(String widgetId, int width, int height) {
    state = state.copyWith(
      sections: state.sections.map((s) {
        return s.copyWith(
          widgets: s.widgets.map((p) {
            if (p.widgetId == widgetId) return p.copyWith(width: width, height: height);
            return p;
          }).toList(),
        );
      }).toList(),
    );
  }

  void hide(String widgetId) {
    state = state.copyWith(
      sections: state.sections.map((s) {
        return s.copyWith(
          widgets: s.widgets.map((p) {
            if (p.widgetId == widgetId) return p.copyWith(hidden: true);
            return p;
          }).toList(),
        );
      }).toList(),
    );
  }

  void show(String widgetId) {
    state = state.copyWith(
      sections: state.sections.map((s) {
        return s.copyWith(
          widgets: s.widgets.map((p) {
            if (p.widgetId == widgetId) return p.copyWith(hidden: false);
            return p;
          }).toList(),
        );
      }).toList(),
    );
  }

  void pin(String widgetId) {
    state = state.copyWith(
      sections: state.sections.map((s) {
        return s.copyWith(
          widgets: s.widgets.map((p) {
            if (p.widgetId == widgetId) return p.copyWith(pinned: true);
            return p;
          }).toList(),
        );
      }).toList(),
    );
  }

  void unpin(String widgetId) {
    state = state.copyWith(
      sections: state.sections.map((s) {
        return s.copyWith(
          widgets: s.widgets.map((p) {
            if (p.widgetId == widgetId) return p.copyWith(pinned: false);
            return p;
          }).toList(),
        );
      }).toList(),
    );
  }

  void addSection(String label) {
    final maxOrder = state.sections.fold<int>(0, (m, s) => max(m, s.order));
    final id = label.toLowerCase().replaceAll(RegExp(r'[^a-z0-9]'), '_');
    state = state.copyWith(
      sections: [
        ...state.sections,
        LayoutSection(id: id, label: label, order: maxOrder + 1),
      ],
    );
  }

  void removeSection(String sectionId) {
    state = state.copyWith(
      sections: state.sections.where((s) => s.id != sectionId).toList(),
    );
  }

  void reorderSection(String sectionId, int order) {
    state = state.copyWith(
      sections: state.sections.map((s) {
        if (s.id == sectionId) return s.copyWith(order: order);
        return s;
      }).toList(),
    );
  }

  void moveToSection(String widgetId, String sectionId) {
    WidgetPlacement? target;
    final updatedSections = state.sections.map((s) {
      final match = s.widgets.where((p) => p.widgetId == widgetId);
      if (match.isNotEmpty) {
        target = match.first;
        return s.copyWith(widgets: s.widgets.where((p) => p.widgetId != widgetId).toList());
      }
      return s;
    }).toList();

    if (target == null) return;

    state = state.copyWith(
      sections: updatedSections.map((s) {
        if (s.id == sectionId) {
          return s.copyWith(widgets: [...s.widgets, target!]);
        }
        return s;
      }).toList(),
    );
  }

  void importLayout(DashboardLayout layout) {
    final errors = validateLayout(layout);
    if (errors.isEmpty) {
      state = layout;
    } else {
      state = recoverLayout(layout);
    }
  }

  void restoreDefault() {
    state = kDefaultLayout;
  }
}
