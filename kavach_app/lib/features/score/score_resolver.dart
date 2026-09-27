import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'score_model.dart';

// ─── Score Snapshot Provider ───────────────────────────────────────────────

final scoreSnapshotProvider =
    StateNotifierProvider<ScoreSnapshotNotifier, List<ScoreSnapshot>>((ref) {
  return ScoreSnapshotNotifier();
});

class ScoreSnapshotNotifier extends StateNotifier<List<ScoreSnapshot>> {
  ScoreSnapshotNotifier() : super(const []);

  void addSnapshot(ScoreSnapshot snapshot) {
    state = [...state, snapshot];
  }

  ScoreSnapshot? latest(String workspaceId, ScoreScope scope) {
    final matching = state
        .where((s) => s.workspaceId == workspaceId && s.scope == scope)
        .toList();
    if (matching.isEmpty) return null;
    matching.sort((a, b) => b.computedAt.compareTo(a.computedAt));
    return matching.first;
  }

  List<ScoreTrendPoint> trendHistory(String workspaceId, ScoreScope scope) {
    return state
        .where((s) => s.workspaceId == workspaceId && s.scope == scope)
        .map((s) => ScoreTrendPoint(
              score: s.totalScore,
              grade: s.grade,
              computedAt: s.computedAt,
            ))
        .toList()
      ..sort((a, b) => a.computedAt.compareTo(b.computedAt));
  }
}

// ─── Recommendation Provider ──────────────────────────────────────────────

final recommendationProvider = StateNotifierProvider<RecommendationNotifier,
    List<PrivacyRecommendation>>((ref) {
  return RecommendationNotifier();
});

class RecommendationNotifier
    extends StateNotifier<List<PrivacyRecommendation>> {
  RecommendationNotifier() : super(const []);

  void addRecommendation(PrivacyRecommendation rec) {
    state = [...state, rec];
  }

  void dismiss(String recId) {
    state = [
      for (final r in state)
        if (r.id == recId)
          PrivacyRecommendation(
            id: r.id,
            signal: r.signal,
            priority: r.priority,
            title: r.title,
            description: r.description,
            impact: r.impact,
            actionUrl: r.actionUrl,
            dismissed: true,
          )
        else
          r,
    ];
  }

  List<PrivacyRecommendation> active() {
    return state.where((r) => !r.dismissed).toList();
  }

  List<PrivacyRecommendation> forSignal(ScoreSignal signal) {
    return state.where((r) => r.signal == signal && !r.dismissed).toList();
  }
}

// ─── Risk Provider ────────────────────────────────────────────────────────

final privacyRiskProvider =
    StateNotifierProvider<PrivacyRiskNotifier, List<PrivacyRisk>>((ref) {
  return PrivacyRiskNotifier();
});

class PrivacyRiskNotifier extends StateNotifier<List<PrivacyRisk>> {
  PrivacyRiskNotifier() : super(const []);

  void addRisk(PrivacyRisk risk) {
    state = [...state, risk];
  }

  void mitigate(String riskId) {
    state = [
      for (final r in state)
        if (r.id == riskId)
          PrivacyRisk(
            id: r.id,
            workspaceId: r.workspaceId,
            signal: r.signal,
            riskLevel: r.riskLevel,
            title: r.title,
            description: r.description,
            affectedItems: r.affectedItems,
            mitigated: true,
          )
        else
          r,
    ];
  }

  List<PrivacyRisk> activeRisks() {
    return state.where((r) => !r.mitigated).toList();
  }

  int criticalCount() {
    return state
        .where((r) => !r.mitigated && r.riskLevel == RiskLevel.critical)
        .length;
  }
}
