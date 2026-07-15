// =============================================================================
// Platform · Accessibility + Launch (S6.5) — Independent A11y + GA launch.
//
// THE FROZEN CONSTRAINT: independent WCAG 2.2 AA audit passes both clients;
// High Contrast token system meets AAA target; screen-reader/keyboard/zoom/
// reduced-motion/real-device matrices pass; release and rollback waves execute;
// M6=GA.
// =============================================================================

// ─── WCAG Levels ────────────────────────────────────────────────────────────

export const WCAG_LEVELS = ["a", "aa", "aaa"] as const;
export type WcagLevel = (typeof WCAG_LEVELS)[number];

// ─── Audit Types ────────────────────────────────────────────────────────────

export const AUDIT_TYPES = [
  "automated",
  "manual",
  "screen_reader",
  "keyboard",
  "zoom",
  "reduced_motion",
  "real_device",
] as const;
export type AuditType = (typeof AUDIT_TYPES)[number];

// ─── Audit Statuses ─────────────────────────────────────────────────────────

export const AUDIT_STATUSES = [
  "scheduled",
  "in_progress",
  "passed",
  "failed",
  "remediated",
] as const;
export type AuditStatus = (typeof AUDIT_STATUSES)[number];

// ─── Contrast Targets ───────────────────────────────────────────────────────

export const CONTRAST_TARGETS = ["aa_4_5", "aaa_7_0"] as const;
export type ContrastTarget = (typeof CONTRAST_TARGETS)[number];

// ─── Assistive Technologies ─────────────────────────────────────────────────

export const ASSISTIVE_TECHNOLOGIES = [
  "voiceover",
  "talkback",
  "nvda",
  "jaws",
  "switch_control",
] as const;
export type AssistiveTechnology = (typeof ASSISTIVE_TECHNOLOGIES)[number];

// ─── Release Stages ─────────────────────────────────────────────────────────

export const RELEASE_STAGES = [
  "canary",
  "beta",
  "staged_rollout",
  "general_availability",
  "rollback",
] as const;
export type ReleaseStage = (typeof RELEASE_STAGES)[number];

// ─── Rollout Percentages ────────────────────────────────────────────────────

export const ROLLOUT_PERCENTAGES = [
  "ten",
  "twenty_five",
  "fifty",
  "seventy_five",
  "hundred",
] as const;
export type RolloutPercentage = (typeof ROLLOUT_PERCENTAGES)[number];

// ─── Platform Clients ───────────────────────────────────────────────────────

export const PLATFORM_CLIENTS = [
  "mobile_ios",
  "mobile_android",
  "web_dashboard",
  "web_pwa",
] as const;
export type PlatformClient = (typeof PLATFORM_CLIENTS)[number];

// ─── RPC Endpoints ──────────────────────────────────────────────────────────

export const ACCESSIBILITY_RPC = [
  "runAudit",
  "getAuditResult",
  "listAudits",
  "checkContrast",
  "getContrastReport",
  "getAssistiveTechMatrix",
  "scheduleRealDeviceTest",
  "getReleaseStatus",
  "startCanary",
  "promoteRelease",
  "rollbackRelease",
  "getGaReadiness",
  "signOffLaunch",
  "getLaunchChecklist",
] as const;
export type AccessibilityRpc = (typeof ACCESSIBILITY_RPC)[number];
export const ACCESSIBILITY_RPC_COUNT = ACCESSIBILITY_RPC.length; // 14

// ─── Interfaces ─────────────────────────────────────────────────────────────

export interface A11yAudit {
  id: string;
  workspace_id: string;
  audit_type: AuditType;
  wcag_level: WcagLevel;
  client: PlatformClient;
  status: AuditStatus;
  findings_count?: number;
  critical_count?: number;
  report_url?: string;
  started_at: string;
  completed_at?: string;
  created_at: string;
}

export interface ContrastResult {
  id: string;
  workspace_id: string;
  target: ContrastTarget;
  foreground: string;
  background: string;
  ratio: number;
  passes: boolean;
  client: PlatformClient;
  tested_at: string;
}

export interface AssistiveTechResult {
  id: string;
  workspace_id: string;
  technology: AssistiveTechnology;
  client: PlatformClient;
  passed: boolean;
  issues_found: number;
  notes?: string;
  tested_at: string;
}

export interface ReleaseWave {
  id: string;
  workspace_id: string;
  stage: ReleaseStage;
  percentage: RolloutPercentage;
  client: PlatformClient;
  started_at: string;
  completed_at?: string;
  error_count: number;
  rollback_triggered: boolean;
}

export interface RollbackRecord {
  id: string;
  workspace_id: string;
  wave_id: string;
  reason: string;
  triggered_by: string;
  triggered_at: string;
  completed_at?: string;
}

export interface GaReadiness {
  wcag_aa_passed: boolean;
  contrast_aaa_passed: boolean;
  screen_reader_passed: boolean;
  keyboard_passed: boolean;
  zoom_passed: boolean;
  reduced_motion_passed: boolean;
  real_device_passed: boolean;
  canary_clean: boolean;
  rollback_tested: boolean;
  all_clients_passed: boolean;
  ready: boolean;
}

export interface LaunchChecklist {
  id: string;
  workspace_id: string;
  ga_readiness: GaReadiness;
  signed_off_by?: string;
  signed_off_at?: string;
  created_at: string;
  updated_at: string;
}
