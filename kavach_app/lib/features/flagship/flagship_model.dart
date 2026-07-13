import 'package:flutter/foundation.dart';

// ─── D0 Journey Steps ─────────────────────────────────────────────────────────

enum D0JourneyStep {
  inviteClient,
  clientAcceptsInvitation,
  createDocumentRequest,
  clientReceivesRequest,
  scanOrUploadDocument,
  classifyDocument,
  establishConsent,
  vaultDocument,
  generateReport,
  downloadReport,
}

const kD0JourneyStepCount = 10;

// ─── M2 Demo Steps ───────────────────────────────────────────────────────────

enum M2DemoStep {
  caSignsIn,
  caInvitesClient,
  clientOnboards,
  caCreatesRequest,
  clientReceivesNotification,
  clientScansDocument,
  pipelineClassifies,
  clientGrantsConsent,
  documentVaults,
  caGeneratesReport,
  caDownloadsReport,
  offlineResilience,
}

const kM2DemoStepCount = 12;

// ─── Quality Gates ────────────────────────────────────────────────────────────

enum QualityGate {
  noDeadActions,
  wcagAaContrast,
  perfFirstPaintUnder3s,
  securityRlsAllTables,
  privacyD15NoPiiInEvents,
  offlineReadWorks,
  reconnectReplays,
  reportPermissionScoped,
}

const kQualityGateCount = 8;

// ─── Connectivity States ──────────────────────────────────────────────────────

enum ConnectivityState { online, offline, reconnecting }

// ─── Phase 2 Sprints ──────────────────────────────────────────────────────────

const kPhase2Sprints = [
  'S2.1_scanner',
  'S2.2_vault',
  'S2.3_consent_center',
  'S2.4_privacy_score',
  'S2.5_mission_control',
  'S2.6_inbox_messaging',
  'S2.7_document_requests',
];

// ─── Step → Sprint Mapping ───────────────────────────────────────────────────

const kStepToSprint = <D0JourneyStep, String>{
  D0JourneyStep.inviteClient: 'S1.3',
  D0JourneyStep.clientAcceptsInvitation: 'S1.3',
  D0JourneyStep.createDocumentRequest: 'S2.7',
  D0JourneyStep.clientReceivesRequest: 'S2.6',
  D0JourneyStep.scanOrUploadDocument: 'S2.1',
  D0JourneyStep.classifyDocument: 'S2.1',
  D0JourneyStep.establishConsent: 'S2.3',
  D0JourneyStep.vaultDocument: 'S2.2',
  D0JourneyStep.generateReport: 'S0.7',
  D0JourneyStep.downloadReport: 'S2.7',
};

// ─── Journey Step Result ──────────────────────────────────────────────────────

@immutable
class JourneyStepResult {
  final D0JourneyStep step;
  final bool passed;
  final String prerequisite;
  final String verifiedBy;

  const JourneyStepResult({
    required this.step,
    required this.passed,
    required this.prerequisite,
    required this.verifiedBy,
  });
}

// ─── M2 Verdict ───────────────────────────────────────────────────────────────

@immutable
class M2Verdict {
  final bool allStepsPassed;
  final bool allGatesPassed;
  final List<JourneyStepResult> stepResults;
  final String timestamp;

  const M2Verdict({
    required this.allStepsPassed,
    required this.allGatesPassed,
    this.stepResults = const [],
    required this.timestamp,
  });
}
