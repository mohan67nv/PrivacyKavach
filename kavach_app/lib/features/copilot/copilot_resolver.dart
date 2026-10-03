import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'copilot_model.dart';

class CopilotNotifier extends StateNotifier<List<CopilotMessage>> {
  CopilotNotifier() : super([]);

  void addMessage(CopilotMessage message) {
    state = [...state, message];
  }

  void clearConversation(String conversationId) {
    state = state.where((m) => m.conversationId != conversationId).toList();
  }

  List<CopilotMessage> forConversation(String conversationId) =>
      state.where((m) => m.conversationId == conversationId).toList();
}

class InsightNotifier extends StateNotifier<List<Insight>> {
  InsightNotifier() : super([]);

  void addInsight(Insight insight) {
    state = [...state, insight];
  }

  void acknowledge(String id) {
    state = [
      for (final i in state)
        if (i.id == id)
          Insight(
            id: i.id,
            workspaceId: i.workspaceId,
            type: i.type,
            title: i.title,
            explanation: i.explanation,
            citations: i.citations,
            priority: i.priority,
            status: InsightStatus.acknowledged,
          )
        else
          i,
    ];
  }

  void actOn(String id, InsightAction action) {
    state = [
      for (final i in state)
        if (i.id == id)
          Insight(
            id: i.id,
            workspaceId: i.workspaceId,
            type: i.type,
            title: i.title,
            explanation: i.explanation,
            citations: i.citations,
            priority: i.priority,
            status: action == InsightAction.fix
                ? InsightStatus.fixed
                : InsightStatus.ignored,
            actionTaken: action,
          )
        else
          i,
    ];
  }

  List<Insight> get activeInsights =>
      state.where((i) => i.isActionable).toList();

  int get criticalCount =>
      state.where((i) => i.isActionable && i.priority == InsightPriority.critical).length;
}

final copilotProvider =
    StateNotifierProvider<CopilotNotifier, List<CopilotMessage>>(
  (ref) => CopilotNotifier(),
);

final insightProvider =
    StateNotifierProvider<InsightNotifier, List<Insight>>(
  (ref) => InsightNotifier(),
);
