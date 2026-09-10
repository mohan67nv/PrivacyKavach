import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'scanner_model.dart';

final deviceTierProvider = StateProvider<DeviceTier>((ref) => DeviceTier.mid);

final tierBudgetProvider = Provider<TierBudget>((ref) {
  final tier = ref.watch(deviceTierProvider);
  return budgetForTier(tier);
});

final confidenceThresholdsProvider = StateProvider<ConfidenceThresholds>(
  (ref) => kDefaultConfidenceThresholds,
);

final scanSessionProvider =
    StateNotifierProvider<ScanSessionNotifier, ScanSessionState>((ref) {
  return ScanSessionNotifier();
});

class ScanSessionState {
  final ScanSessionStatus status;
  final ScannerSource? source;
  final List<ScanItemResult> items;
  final int totalPipelineMs;

  const ScanSessionState({
    this.status = ScanSessionStatus.active,
    this.source,
    this.items = const [],
    this.totalPipelineMs = 0,
  });

  ScanSessionState copyWith({
    ScanSessionStatus? status,
    ScannerSource? source,
    List<ScanItemResult>? items,
    int? totalPipelineMs,
  }) {
    return ScanSessionState(
      status: status ?? this.status,
      source: source ?? this.source,
      items: items ?? this.items,
      totalPipelineMs: totalPipelineMs ?? this.totalPipelineMs,
    );
  }
}

class ScanSessionNotifier extends StateNotifier<ScanSessionState> {
  ScanSessionNotifier() : super(const ScanSessionState());

  void startSession(ScannerSource source) {
    state = ScanSessionState(
      status: ScanSessionStatus.active,
      source: source,
    );
  }

  void addItem(ScanItemResult item) {
    state = state.copyWith(
      items: [...state.items, item],
      totalPipelineMs: state.totalPipelineMs + item.pipelineMs,
    );
  }

  void decideItem(String itemId, ScannerDecision decision) {
    state = state.copyWith(
      items: [
        for (final item in state.items)
          if (item.id == itemId)
            ScanItemResult(
              id: item.id,
              sessionId: item.sessionId,
              source: item.source,
              documentType: item.documentType,
              confidence: item.confidence,
              confidenceLevel: item.confidenceLevel,
              piiFieldsDetected: item.piiFieldsDetected,
              recommendation: item.recommendation,
              decision: decision,
              languageDetected: item.languageDetected,
              dedupMatch: item.dedupMatch,
              personMatch: item.personMatch,
              preprocessOps: item.preprocessOps,
              pipelineMs: item.pipelineMs,
            )
          else
            item,
      ],
    );
  }

  void completeSession() {
    state = state.copyWith(status: ScanSessionStatus.completed);
  }

  void cancelSession() {
    state = state.copyWith(status: ScanSessionStatus.cancelled);
  }

  int get undecidedCount =>
      state.items.where((i) => i.decision == null).length;

  int get protectedCount =>
      state.items.where((i) => i.decision == ScannerDecision.protect).length;
}
