import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'consent_model.dart';

final consentNoticeProvider =
    StateNotifierProvider<ConsentNoticeNotifier, List<ConsentNotice>>((ref) {
  return ConsentNoticeNotifier();
});

class ConsentNoticeNotifier extends StateNotifier<List<ConsentNotice>> {
  ConsentNoticeNotifier() : super(const []);

  void addNotice(ConsentNotice notice) {
    state = [...state, notice];
  }

  void publishNotice(String noticeId) {
    state = [
      for (final n in state)
        if (n.id == noticeId)
          ConsentNotice(
            id: n.id,
            workspaceId: n.workspaceId,
            purposeCode: n.purposeCode,
            version: n.version,
            status: ConsentNoticeStatus.published,
            title: n.title,
            defaultLocale: n.defaultLocale,
            publishedAt: DateTime.now().toIso8601String(),
          )
        else
          n,
    ];
  }

  List<ConsentNotice> forPurpose(String purposeCode) {
    return state.where((n) => n.purposeCode == purposeCode).toList();
  }

  ConsentNotice? latestPublished(String purposeCode) {
    final published = state
        .where((n) =>
            n.purposeCode == purposeCode &&
            n.status == ConsentNoticeStatus.published)
        .toList();
    if (published.isEmpty) return null;
    published.sort((a, b) => b.version.compareTo(a.version));
    return published.first;
  }
}

final bulkConsentJobProvider =
    StateNotifierProvider<BulkConsentJobNotifier, List<BulkConsentJob>>((ref) {
  return BulkConsentJobNotifier();
});

class BulkConsentJobNotifier extends StateNotifier<List<BulkConsentJob>> {
  BulkConsentJobNotifier() : super(const []);

  void addJob(BulkConsentJob job) {
    state = [...state, job];
  }

  void updateProgress(String jobId, int processed, int failed) {
    state = [
      for (final j in state)
        if (j.id == jobId)
          BulkConsentJob(
            id: j.id,
            workspaceId: j.workspaceId,
            purposeCode: j.purposeCode,
            noticeId: j.noticeId,
            captureChannel: j.captureChannel,
            status: j.status,
            totalRecords: j.totalRecords,
            processedRecords: processed,
            failedRecords: failed,
            format: j.format,
          )
        else
          j,
    ];
  }

  void completeJob(String jobId, BulkConsentStatus status) {
    state = [
      for (final j in state)
        if (j.id == jobId)
          BulkConsentJob(
            id: j.id,
            workspaceId: j.workspaceId,
            purposeCode: j.purposeCode,
            noticeId: j.noticeId,
            captureChannel: j.captureChannel,
            status: status,
            totalRecords: j.totalRecords,
            processedRecords: j.processedRecords,
            failedRecords: j.failedRecords,
            format: j.format,
          )
        else
          j,
    ];
  }

  int get activeJobCount =>
      state.where((j) => !j.isComplete).length;
}

final consentTimelineProvider =
    StateNotifierProvider<ConsentTimelineNotifier, List<ConsentTimelineEntry>>(
        (ref) {
  return ConsentTimelineNotifier();
});

class ConsentTimelineNotifier
    extends StateNotifier<List<ConsentTimelineEntry>> {
  ConsentTimelineNotifier() : super(const []);

  void addEntry(ConsentTimelineEntry entry) {
    state = [...state, entry];
  }

  List<ConsentTimelineEntry> forConsent(String consentId) {
    return state.where((e) => e.consentId == consentId).toList();
  }
}
