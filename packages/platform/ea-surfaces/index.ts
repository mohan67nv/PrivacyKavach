// =============================================================================
// Platform · EA Surfaces (S5.4) — Early Access program infrastructure.
//
// THE FROZEN CONSTRAINT: EA Surfaces does NOT implement full features — it
// provides the waitlist/coming-soon/teaser card infrastructure and advanced
// automation with policy-gated, human-approval-gated execution.
// =============================================================================

// ─── EA Features ─────────────────────────────────────────────────────────────

export const EA_FEATURES = [
  "advanced_automation",
  "e_sign",
  "desktop_agent",
  "browser_extension",
  "on_prem_relay",
] as const;
export type EaFeature = (typeof EA_FEATURES)[number];

// ─── EA Statuses ─────────────────────────────────────────────────────────────

export const EA_STATUSES = [
  "announced",
  "waitlist_open",
  "limited_access",
  "general_access",
  "sunset",
] as const;
export type EaStatus = (typeof EA_STATUSES)[number];

// ─── Waitlist Statuses ───────────────────────────────────────────────────────

export const WAITLIST_STATUSES = [
  "not_joined",
  "joined",
  "approved",
  "active",
  "declined",
] as const;
export type WaitlistStatus = (typeof WAITLIST_STATUSES)[number];

// ─── Automation Triggers ─────────────────────────────────────────────────────

export const AUTOMATION_TRIGGERS = [
  "policy_violation",
  "schedule",
  "threshold_breach",
  "manual",
] as const;
export type AutomationTrigger = (typeof AUTOMATION_TRIGGERS)[number];

// ─── Automation Actions ──────────────────────────────────────────────────────

export const AUTOMATION_ACTIONS = [
  "notify",
  "flag",
  "quarantine",
  "escalate",
  "auto_remediate",
] as const;
export type AutomationAction = (typeof AUTOMATION_ACTIONS)[number];

// ─── Approval Requirements ───────────────────────────────────────────────────

export const APPROVAL_REQUIREMENTS = [
  "none",
  "single_approver",
  "multi_approver",
  "admin_only",
] as const;
export type ApprovalRequirement = (typeof APPROVAL_REQUIREMENTS)[number];

// ─── Card Display Modes ──────────────────────────────────────────────────────

export const CARD_DISPLAY_MODES = [
  "teaser",
  "waitlist_form",
  "coming_soon",
  "learn_more",
] as const;
export type CardDisplayMode = (typeof CARD_DISPLAY_MODES)[number];

// ─── RPC Endpoints ───────────────────────────────────────────────────────────

export const EA_SURFACES_RPC = [
  "listEaFeatures",
  "getFeatureStatus",
  "joinWaitlist",
  "leaveWaitlist",
  "getWaitlistPosition",
  "listAutomationRules",
  "createAutomationRule",
  "toggleAutomationRule",
  "getApprovalQueue",
  "approveAutomation",
  "rejectAutomation",
  "getEaCard",
] as const;
export type EaSurfacesRpc = (typeof EA_SURFACES_RPC)[number];
export const EA_SURFACES_RPC_COUNT = EA_SURFACES_RPC.length; // 12

// ─── Interfaces ──────────────────────────────────────────────────────────────

export interface EaFeatureRecord {
  id: string;
  feature: EaFeature;
  status: EaStatus;
  title: string;
  description: string;
  announced_at?: string;
  waitlist_opens_at?: string;
  limited_access_at?: string;
  general_access_at?: string;
  created_at: string;
  updated_at: string;
}

export interface WaitlistEntry {
  id: string;
  workspace_id: string;
  feature: EaFeature;
  user_id: string;
  status: WaitlistStatus;
  position?: number;
  joined_at: string;
  approved_at?: string;
  declined_at?: string;
}

export interface AutomationRule {
  id: string;
  workspace_id: string;
  name: string;
  trigger: AutomationTrigger;
  action: AutomationAction;
  approval_requirement: ApprovalRequirement;
  policy_id?: string;
  enabled: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface AutomationExecution {
  id: string;
  workspace_id: string;
  rule_id: string;
  trigger_event: string;
  action: AutomationAction;
  status: "pending_approval" | "approved" | "rejected" | "executed" | "blocked";
  approved_by?: string;
  executed_at?: string;
  blocked_reason?: string;
  created_at: string;
}

export interface ApprovalRequest {
  id: string;
  workspace_id: string;
  execution_id: string;
  rule_id: string;
  requested_by: string;
  approved_by?: string;
  rejected_by?: string;
  status: "pending" | "approved" | "rejected" | "expired";
  expires_at: string;
  created_at: string;
  resolved_at?: string;
}

export interface EaCard {
  id: string;
  feature: EaFeature;
  display_mode: CardDisplayMode;
  title: string;
  subtitle: string;
  cta_label: string;
  cta_url?: string;
  image_url?: string;
  priority: number;
  active: boolean;
  created_at: string;
}
