/// Platform S6.5 — Accessibility + Launch · Flutter domain model
library;

import 'package:flutter_riverpod/flutter_riverpod.dart';

// ─── Enums ───────────────────────────────────────────────────────────────────

enum WcagLevel { a, aa, aaa }

enum AuditType { automated, manual, screenReader, keyboard, zoom, reducedMotion, realDevice }

enum AuditStatus { scheduled, inProgress, passed, failed, remediated }

enum ContrastTarget { aa45, aaa70 }

enum AssistiveTechnology { voiceover, talkback, nvda, jaws, switchControl }

enum ReleaseStage { canary, beta, stagedRollout, generalAvailability, rollback }

enum RolloutPercentage { ten, twentyFive, fifty, seventyFive, hundred }

enum PlatformClient { mobileIos, mobileAndroid, webDashboard, webPwa }

// ─── Models ──────────────────────────────────────────────────────────────────

class A11yAudit {
  const A11yAudit({
    required this.id,
    required this.workspaceId,
    required this.auditType,
    required this.wcagLevel,
    required this.client,
    required this.status,
    this.findingsCount = 0,
    this.criticalCount = 0,
    this.reportUrl,
    this.startedAt,
    this.completedAt,
    required this.createdAt,
  });

  final String id;
  final String workspaceId;
  final AuditType auditType;
  final WcagLevel wcagLevel;
  final PlatformClient client;
  final AuditStatus status;
  final int findingsCount;
  final int criticalCount;
  final String? reportUrl;
  final DateTime? startedAt;
  final DateTime? completedAt;
  final DateTime createdAt;

  bool get isPassed => status == AuditStatus.passed;
  bool get isFailed => status == AuditStatus.failed;
  bool get isRemediated => status == AuditStatus.remediated;
  bool get isInProgress => status == AuditStatus.inProgress;
  bool get hasCriticalIssues => criticalCount > 0;
}

class ContrastResult {
  const ContrastResult({
    required this.id,
    required this.workspaceId,
    required this.target,
    required this.foreground,
    required this.background,
    required this.ratio,
    required this.passes,
    required this.client,
    required this.testedAt,
  });

  final String id;
  final String workspaceId;
  final ContrastTarget target;
  final String foreground;
  final String background;
  final double ratio;
  final bool passes;
  final PlatformClient client;
  final DateTime testedAt;

  bool get meetsAA => ratio >= 4.5;
  bool get meetsAAA => ratio >= 7.0;
}

class AssistiveTechResult {
  const AssistiveTechResult({
    required this.id,
    required this.workspaceId,
    required this.technology,
    required this.client,
    required this.passed,
    this.issuesFound = 0,
    this.notes,
    required this.testedAt,
  });

  final String id;
  final String workspaceId;
  final AssistiveTechnology technology;
  final PlatformClient client;
  final bool passed;
  final int issuesFound;
  final String? notes;
  final DateTime testedAt;

  bool get hasIssues => issuesFound > 0;
}

class ReleaseWave {
  const ReleaseWave({
    required this.id,
    required this.workspaceId,
    required this.stage,
    required this.percentage,
    required this.client,
    required this.startedAt,
    this.completedAt,
    this.errorCount = 0,
    this.rollbackTriggered = false,
  });

  final String id;
  final String workspaceId;
  final ReleaseStage stage;
  final RolloutPercentage percentage;
  final PlatformClient client;
  final DateTime startedAt;
  final DateTime? completedAt;
  final int errorCount;
  final bool rollbackTriggered;

  bool get isActive => completedAt == null && !rollbackTriggered;
  bool get isComplete => completedAt != null;
  bool get isCanary => stage == ReleaseStage.canary;
  bool get isGa => stage == ReleaseStage.generalAvailability;
}

class RollbackRecord {
  const RollbackRecord({
    required this.id,
    required this.workspaceId,
    required this.waveId,
    required this.reason,
    required this.triggeredBy,
    required this.triggeredAt,
    this.completedAt,
  });

  final String id;
  final String workspaceId;
  final String waveId;
  final String reason;
  final String triggeredBy;
  final DateTime triggeredAt;
  final DateTime? completedAt;

  bool get isComplete => completedAt != null;
}

class GaReadiness {
  const GaReadiness({
    required this.wcagAaPassed,
    required this.contrastAaaPassed,
    required this.screenReaderPassed,
    required this.keyboardPassed,
    required this.zoomPassed,
    required this.reducedMotionPassed,
    required this.realDevicePassed,
    required this.canaryClean,
    required this.rollbackTested,
    required this.allClientsPassed,
  });

  final bool wcagAaPassed;
  final bool contrastAaaPassed;
  final bool screenReaderPassed;
  final bool keyboardPassed;
  final bool zoomPassed;
  final bool reducedMotionPassed;
  final bool realDevicePassed;
  final bool canaryClean;
  final bool rollbackTested;
  final bool allClientsPassed;

  bool get ready =>
      wcagAaPassed &&
      contrastAaaPassed &&
      screenReaderPassed &&
      keyboardPassed &&
      zoomPassed &&
      reducedMotionPassed &&
      realDevicePassed &&
      canaryClean &&
      rollbackTested &&
      allClientsPassed;
}

class LaunchChecklist {
  const LaunchChecklist({
    required this.id,
    required this.workspaceId,
    required this.gaReadiness,
    this.signedOffBy,
    this.signedOffAt,
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final String workspaceId;
  final GaReadiness gaReadiness;
  final String? signedOffBy;
  final DateTime? signedOffAt;
  final DateTime createdAt;
  final DateTime updatedAt;

  bool get isSignedOff => signedOffBy != null;
  bool get isReady => gaReadiness.ready;
}

// ─── Providers ───────────────────────────────────────────────────────────────

final a11yAuditsProvider = StateProvider<List<A11yAudit>>((_) => []);
final contrastResultsProvider = StateProvider<List<ContrastResult>>((_) => []);
final assistiveTechResultsProvider = StateProvider<List<AssistiveTechResult>>((_) => []);
final releaseWavesProvider = StateProvider<List<ReleaseWave>>((_) => []);
final launchChecklistsProvider = StateProvider<List<LaunchChecklist>>((_) => []);

final passedAuditsProvider = Provider<List<A11yAudit>>((ref) {
  return ref.watch(a11yAuditsProvider).where((a) => a.isPassed).toList();
});

final activeWavesProvider = Provider<List<ReleaseWave>>((ref) {
  return ref.watch(releaseWavesProvider).where((w) => w.isActive).toList();
});
