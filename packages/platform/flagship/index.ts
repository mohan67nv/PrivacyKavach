// =============================================================================
// Platform · Flagship Journey + M2 Gate (S2.8, D0)
//
// The D0 journey — the single most important path in the product:
//   Invite → Request → Scan/Upload → Classify → Consent → Vault → Report
//
// Every step is a real B-context capability proven by prior sprints. M2 proves
// they compose into one coherent end-to-end flow with no dead actions.
// =============================================================================

// ─── D0 Journey Steps ─────────────────────────────────────────────────────────

export const D0_JOURNEY_STEPS = [
  "invite_client",
  "client_accepts_invitation",
  "create_document_request",
  "client_receives_request",
  "scan_or_upload_document",
  "classify_document",
  "establish_consent",
  "vault_document",
  "generate_report",
  "download_report",
] as const;
export type D0JourneyStep = (typeof D0_JOURNEY_STEPS)[number];
export const D0_JOURNEY_STEP_COUNT = D0_JOURNEY_STEPS.length; // 10

// ─── M2 Demo Steps ───────────────────────────────────────────────────────────

export const M2_DEMO_STEPS = [
  "ca_signs_in",
  "ca_invites_client",
  "client_onboards",
  "ca_creates_request",
  "client_receives_notification",
  "client_scans_document",
  "pipeline_classifies",
  "client_grants_consent",
  "document_vaults",
  "ca_generates_report",
  "ca_downloads_report",
  "offline_resilience",
] as const;
export type M2DemoStep = (typeof M2_DEMO_STEPS)[number];
export const M2_DEMO_STEP_COUNT = M2_DEMO_STEPS.length; // 12

// ─── Quality Gates ────────────────────────────────────────────────────────────

export const QUALITY_GATES = [
  "no_dead_actions",
  "wcag_aa_contrast",
  "perf_first_paint_under_3s",
  "security_rls_all_tables",
  "privacy_d15_no_pii_in_events",
  "offline_read_works",
  "reconnect_replays",
  "report_permission_scoped",
] as const;
export type QualityGate = (typeof QUALITY_GATES)[number];
export const QUALITY_GATE_COUNT = QUALITY_GATES.length; // 8

// ─── Connectivity States ──────────────────────────────────────────────────────

export const CONNECTIVITY_STATES = [
  "online",
  "offline",
  "reconnecting",
] as const;
export type ConnectivityState = (typeof CONNECTIVITY_STATES)[number];

// ─── Journey Verification ─────────────────────────────────────────────────────

export interface JourneyStepResult {
  readonly step: D0JourneyStep;
  readonly passed: boolean;
  readonly prerequisite: string;
  readonly verifiedBy: string;
}

export interface M2Verdict {
  readonly allStepsPassed: boolean;
  readonly allGatesPassed: boolean;
  readonly stepResults: readonly JourneyStepResult[];
  readonly gateResults: readonly { gate: QualityGate; passed: boolean }[];
  readonly timestamp: string;
}

// ─── Phase 2 Sprint Dependencies (what M2 composes) ──────────────────────────

export const PHASE2_SPRINTS = [
  "S2.1_scanner",
  "S2.2_vault",
  "S2.3_consent_center",
  "S2.4_privacy_score",
  "S2.5_mission_control",
  "S2.6_inbox_messaging",
  "S2.7_document_requests",
] as const;
export type Phase2Sprint = (typeof PHASE2_SPRINTS)[number];

// ─── Journey Step → Sprint Mapping ───────────────────────────────────────────

export const STEP_TO_SPRINT: Record<D0JourneyStep, string> = {
  invite_client: "S1.3",
  client_accepts_invitation: "S1.3",
  create_document_request: "S2.7",
  client_receives_request: "S2.6",
  scan_or_upload_document: "S2.1",
  classify_document: "S2.1",
  establish_consent: "S2.3",
  vault_document: "S2.2",
  generate_report: "S0.7",
  download_report: "S2.7",
} as const;

// ─── RPC ──────────────────────────────────────────────────────────────────────

export const FLAGSHIP_RPC = {
  verifyJourney: "verify_flagship_journey",
  runM2Demo: "run_m2_demo",
  checkQualityGates: "check_quality_gates",
  getJourneyStatus: "get_journey_status",
} as const;

export const FLAGSHIP_RPC_COUNT = Object.keys(FLAGSHIP_RPC).length; // 4
