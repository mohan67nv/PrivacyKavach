// =============================================================================
// Platform · Onboarding (ADR-0026) — Template descriptors + onboarding flows.
//
// FROZEN BOUNDARY (PFA §B2): B2 Organization Lifecycle owns Onboarding.
// D15: activation events carry event name + workspace_id + step_key ONLY.
//
// D6: ONE identity, MANY workspaces.
// =============================================================================

export type TemplateMaturity =
  | "ready"
  | "beta"
  | "preview"
  | "early_access"
  | "coming_soon";

export type OnboardingStatus =
  | "not_started"
  | "in_progress"
  | "completed"
  | "abandoned";

export type StepStatus = "pending" | "completed" | "skipped";

export type StepCategory = "setup" | "explanation" | "choice" | "activation";

export interface TemplateDescriptor {
  id: string;
  name: string;
  maturity: TemplateMaturity;
  selectable: boolean;
  description: string;
  trialEligible: boolean;
  trialPlan: string | null;
  trialDays: number | null;
  onboardingSteps: string[];
}

export interface OnboardingStep {
  key: string;
  name: string;
  description: string;
  required: boolean;
  category: StepCategory;
}

export const CANONICAL_TEMPLATES: readonly TemplateDescriptor[] = [
  { id: "individual", name: "Individual", maturity: "ready", selectable: true, description: "Personal vault, privacy/security/settings", trialEligible: false, trialPlan: null, trialDays: null, onboardingSteps: ["welcome", "privacy_explanation", "e2ee_explanation", "accessibility_choice", "personal_workspace_setup", "first_value"] },
  { id: "chartered_accountant", name: "Chartered Accountant", maturity: "ready", selectable: true, description: "Owner/admin/staff/assistant/client roles", trialEligible: true, trialPlan: "pro", trialDays: 14, onboardingSteps: ["welcome", "template_choice", "ca_workspace_setup", "privacy_explanation", "e2ee_explanation", "role_permission_explanation", "invite_team", "accessibility_choice", "trial_eligibility", "first_value"] },
  { id: "lawyer", name: "Lawyer", maturity: "beta", selectable: true, description: "Cases/clients/evidence/contracts/deadlines", trialEligible: true, trialPlan: "pro", trialDays: 14, onboardingSteps: ["welcome", "template_choice", "workspace_setup", "privacy_explanation", "e2ee_explanation", "role_permission_explanation", "invite_team", "accessibility_choice", "trial_eligibility", "first_value"] },
  { id: "financial_advisor", name: "Financial Advisor", maturity: "beta", selectable: true, description: "Clients/KYC/investment/tax/insurance/reminders", trialEligible: true, trialPlan: "pro", trialDays: 14, onboardingSteps: ["welcome", "template_choice", "workspace_setup", "privacy_explanation", "e2ee_explanation", "role_permission_explanation", "invite_team", "accessibility_choice", "trial_eligibility", "first_value"] },
  { id: "sme", name: "SME", maturity: "beta", selectable: true, description: "SME/MSME/Startup terminology packs", trialEligible: true, trialPlan: "pro", trialDays: 14, onboardingSteps: ["welcome", "template_choice", "workspace_setup", "privacy_explanation", "e2ee_explanation", "role_permission_explanation", "invite_team", "accessibility_choice", "trial_eligibility", "first_value"] },
  { id: "hospital", name: "Hospital", maturity: "preview", selectable: true, description: "Patient/doctor/nurse/reception/billing/lab roles", trialEligible: false, trialPlan: null, trialDays: null, onboardingSteps: ["welcome", "template_choice", "workspace_setup", "privacy_explanation", "e2ee_explanation", "role_permission_explanation", "invite_team", "accessibility_choice", "sector_limitations", "first_value"] },
  { id: "school", name: "School", maturity: "preview", selectable: true, description: "Admin/teacher/parent/student roles", trialEligible: false, trialPlan: null, trialDays: null, onboardingSteps: ["welcome", "template_choice", "workspace_setup", "privacy_explanation", "e2ee_explanation", "role_permission_explanation", "invite_team", "accessibility_choice", "sector_limitations", "first_value"] },
  { id: "enterprise", name: "Enterprise", maturity: "early_access", selectable: false, description: "Departments/teams/DPO/security/compliance roles", trialEligible: false, trialPlan: null, trialDays: null, onboardingSteps: ["welcome", "template_choice", "workspace_setup", "privacy_explanation", "e2ee_explanation", "role_permission_explanation", "accessibility_choice", "first_value"] },
  { id: "government", name: "Government", maturity: "early_access", selectable: false, description: "Security-review and procurement intake", trialEligible: false, trialPlan: null, trialDays: null, onboardingSteps: ["welcome", "template_choice", "workspace_setup", "privacy_explanation", "e2ee_explanation", "role_permission_explanation", "accessibility_choice", "first_value"] },
  { id: "custom_organization", name: "Custom Organization", maturity: "beta", selectable: true, description: "Configurable terminology, roles, permissions", trialEligible: true, trialPlan: "pro", trialDays: 14, onboardingSteps: ["welcome", "template_choice", "workspace_setup", "privacy_explanation", "e2ee_explanation", "role_permission_explanation", "invite_team", "accessibility_choice", "trial_eligibility", "first_value"] },
  { id: "family", name: "Family", maturity: "coming_soon", selectable: false, description: "Demand card only; V2 per D14", trialEligible: false, trialPlan: null, trialDays: null, onboardingSteps: [] },
] as const;

export const ONBOARDING_STEPS: readonly OnboardingStep[] = [
  { key: "welcome", name: "Welcome", description: "First-run welcome screen", required: true, category: "setup" },
  { key: "template_choice", name: "Template Choice", description: "Choose organization template", required: true, category: "setup" },
  { key: "personal_workspace_setup", name: "Personal Workspace", description: "Configure personal vault workspace", required: true, category: "setup" },
  { key: "ca_workspace_setup", name: "CA Firm Setup", description: "Configure CA firm workspace", required: true, category: "setup" },
  { key: "workspace_setup", name: "Workspace Setup", description: "Configure workspace name and basics", required: true, category: "setup" },
  { key: "privacy_explanation", name: "Privacy Explanation", description: "How Surety protects your data", required: true, category: "explanation" },
  { key: "e2ee_explanation", name: "E2EE Explanation", description: "End-to-end encryption explained", required: true, category: "explanation" },
  { key: "role_permission_explanation", name: "Roles & Permissions", description: "How roles and access control work", required: true, category: "explanation" },
  { key: "invite_team", name: "Invite Team", description: "Invite team members (skippable)", required: false, category: "setup" },
  { key: "accessibility_choice", name: "Accessibility", description: "Choose accessibility preferences", required: false, category: "choice" },
  { key: "trial_eligibility", name: "Trial Eligibility", description: "Pro trial offer (if eligible)", required: false, category: "choice" },
  { key: "sector_limitations", name: "Sector Limitations", description: "Preview/known limitations notice", required: true, category: "explanation" },
  { key: "first_value", name: "First Value", description: "Reach first meaningful action", required: true, category: "activation" },
] as const;

export function isStepRequired(stepKey: string): boolean {
  const step = ONBOARDING_STEPS.find((s) => s.key === stepKey);
  return step?.required ?? true;
}

export function isStepSkippable(stepKey: string): boolean {
  return !isStepRequired(stepKey);
}

export function getTemplateSteps(templateId: string): string[] {
  const template = CANONICAL_TEMPLATES.find((t) => t.id === templateId);
  return template ? [...template.onboardingSteps] : [];
}

export function isTrialEligible(templateId: string): boolean {
  const template = CANONICAL_TEMPLATES.find((t) => t.id === templateId);
  return template?.trialEligible ?? false;
}

export function selectableTemplates(): TemplateDescriptor[] {
  return CANONICAL_TEMPLATES.filter((t) => t.selectable);
}

export const ONBOARDING_RPC = {
  start: "start_onboarding",
  completeStep: "complete_onboarding_step",
  getProgress: "get_onboarding_progress",
  checkTrialEligibility: "check_trial_eligibility",
  abandon: "abandon_onboarding",
} as const;
