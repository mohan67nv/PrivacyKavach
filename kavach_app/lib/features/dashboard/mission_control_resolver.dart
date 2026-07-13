import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'mission_control_model.dart';

// ─── Dashboard Config Provider ────────────────────────────────────────────

final dashboardConfigProvider =
    StateNotifierProvider<DashboardConfigNotifier, DashboardConfig?>((ref) {
  return DashboardConfigNotifier();
});

class DashboardConfigNotifier extends StateNotifier<DashboardConfig?> {
  DashboardConfigNotifier() : super(null);

  void setConfig(DashboardConfig config) {
    state = config;
  }

  void updateMode(DashboardMode mode) {
    if (state == null) return;
    state = DashboardConfig(
      workspaceId: state!.workspaceId,
      mode: mode,
      defaultWidgets: state!.defaultWidgets,
      pinnedWidgets: state!.pinnedWidgets,
      hiddenWidgets: state!.hiddenWidgets,
    );
  }

  void pinWidget(String widgetId) {
    if (state == null) return;
    if (state!.pinnedWidgets.contains(widgetId)) return;
    state = DashboardConfig(
      workspaceId: state!.workspaceId,
      mode: state!.mode,
      defaultWidgets: state!.defaultWidgets,
      pinnedWidgets: [...state!.pinnedWidgets, widgetId],
      hiddenWidgets: state!.hiddenWidgets.where((w) => w != widgetId).toList(),
    );
  }

  void hideWidget(String widgetId) {
    if (state == null) return;
    if (state!.hiddenWidgets.contains(widgetId)) return;
    state = DashboardConfig(
      workspaceId: state!.workspaceId,
      mode: state!.mode,
      defaultWidgets: state!.defaultWidgets,
      pinnedWidgets: state!.pinnedWidgets.where((w) => w != widgetId).toList(),
      hiddenWidgets: [...state!.hiddenWidgets, widgetId],
    );
  }
}

// ─── Activity Feed Provider ───────────────────────────────────────────────

final activityFeedProvider =
    StateNotifierProvider<ActivityFeedNotifier, List<ActivityEntry>>((ref) {
  return ActivityFeedNotifier();
});

class ActivityFeedNotifier extends StateNotifier<List<ActivityEntry>> {
  ActivityFeedNotifier() : super(const []);

  void addEntry(ActivityEntry entry) {
    state = [entry, ...state];
  }

  void markRead(String entryId) {
    state = [
      for (final e in state)
        if (e.id == entryId)
          ActivityEntry(
            id: e.id,
            workspaceId: e.workspaceId,
            category: e.category,
            severity: e.severity,
            title: e.title,
            description: e.description,
            actorId: e.actorId,
            actorName: e.actorName,
            entityType: e.entityType,
            entityId: e.entityId,
            occurredAt: e.occurredAt,
            read: true,
            dismissed: e.dismissed,
          )
        else
          e,
    ];
  }

  void dismiss(String entryId) {
    state = [
      for (final e in state)
        if (e.id == entryId)
          ActivityEntry(
            id: e.id,
            workspaceId: e.workspaceId,
            category: e.category,
            severity: e.severity,
            title: e.title,
            description: e.description,
            actorId: e.actorId,
            actorName: e.actorName,
            entityType: e.entityType,
            entityId: e.entityId,
            occurredAt: e.occurredAt,
            read: e.read,
            dismissed: true,
          )
        else
          e,
    ];
  }

  List<ActivityEntry> filter(ActivityFilter filter) {
    return state.where((e) {
      if (e.dismissed) return false;
      if (filter.categories != null &&
          !filter.categories!.contains(e.category) &&
          !filter.categories!.contains(ActivityCategory.all)) {
        return false;
      }
      if (filter.severities != null && !filter.severities!.contains(e.severity)) {
        return false;
      }
      if (filter.search != null && filter.search!.isNotEmpty) {
        final q = filter.search!.toLowerCase();
        if (!e.title.toLowerCase().contains(q) &&
            !e.description.toLowerCase().contains(q)) {
          return false;
        }
      }
      return true;
    }).toList();
  }

  int get unreadCount => state.where((e) => !e.read && !e.dismissed).length;
}

// ─── My Day Provider ──────────────────────────────────────────────────────

final myDayProvider =
    StateNotifierProvider<MyDayNotifier, List<MyDayAction>>((ref) {
  return MyDayNotifier();
});

class MyDayNotifier extends StateNotifier<List<MyDayAction>> {
  MyDayNotifier() : super(const []);

  void addAction(MyDayAction action) {
    state = [...state, action];
  }

  void completeAction(String actionId) {
    state = state.where((a) => a.id != actionId).toList();
  }

  int get urgentCount =>
      state.where((a) => a.priority == ActionPriority.urgent).length;
}
