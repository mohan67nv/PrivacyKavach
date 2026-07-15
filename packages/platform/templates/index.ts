// =============================================================================
// Platform · Templates + Themes D2 Maturity (S5.3)
//
// The complete contract for template descriptors, seed packs, terminology,
// widget/nav/role/workflow/report packs, theme maturity, co-branding, and
// known limitations — all at D2 readiness.
// =============================================================================

// ─── Template IDs ────────────────────────────────────────────────────────────
export const TEMPLATE_IDS = [
  "individual",
  "ca",
  "lawyer",
  "financial_advisor",
  "sme",
  "hospital",
  "school",
  "enterprise",
  "government",
  "custom_organization",
  "family",
] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

// ─── Template Maturities ─────────────────────────────────────────────────────
export const TEMPLATE_MATURITIES = [
  "ready",
  "beta",
  "preview",
  "early_access",
  "coming_soon",
] as const;
export type TemplateMaturity = (typeof TEMPLATE_MATURITIES)[number];

// ─── Selectability ───────────────────────────────────────────────────────────
export const SELECTABILITY_MODES = [
  "selectable",
  "contact",
  "not_selectable",
] as const;
export type SelectabilityMode = (typeof SELECTABILITY_MODES)[number];

// ─── Template Maturity + Selectability Mapping ───────────────────────────────
export const TEMPLATE_MATURITY_MAP: Record<TemplateId, { maturity: TemplateMaturity; selectability: SelectabilityMode }> = {
  individual: { maturity: "ready", selectability: "selectable" },
  ca: { maturity: "ready", selectability: "selectable" },
  lawyer: { maturity: "beta", selectability: "selectable" },
  financial_advisor: { maturity: "beta", selectability: "selectable" },
  sme: { maturity: "beta", selectability: "selectable" },
  hospital: { maturity: "preview", selectability: "selectable" },
  school: { maturity: "preview", selectability: "selectable" },
  enterprise: { maturity: "early_access", selectability: "contact" },
  government: { maturity: "early_access", selectability: "contact" },
  custom_organization: { maturity: "beta", selectability: "selectable" },
  family: { maturity: "coming_soon", selectability: "not_selectable" },
} as const;

// ─── Template Roles ──────────────────────────────────────────────────────────
export const TEMPLATE_ROLES: Record<TemplateId, readonly string[]> = {
  individual: ["owner"],
  ca: ["partner", "manager", "senior_associate", "associate", "intern", "admin", "client"],
  lawyer: ["senior_partner", "partner", "associate", "paralegal", "client"],
  financial_advisor: ["advisor", "associate", "analyst", "client"],
  sme: ["owner", "admin", "manager", "employee"],
  hospital: ["admin", "doctor", "nurse", "receptionist", "patient"],
  school: ["principal", "teacher", "admin_staff", "parent", "student"],
  enterprise: ["admin", "compliance_officer", "dpo", "manager", "employee", "auditor"],
  government: ["commissioner", "officer", "clerk", "citizen"],
  custom_organization: ["admin", "member"],
  family: ["head", "adult", "child"],
} as const;

// ─── Template Widget Packs ───────────────────────────────────────────────────
export const TEMPLATE_WIDGET_PACKS: Record<TemplateId, readonly string[]> = {
  individual: ["privacy_score", "recent_documents", "consent_status", "quick_actions"],
  ca: ["client_overview", "deadlines", "assignments", "compliance_tracker", "quick_actions"],
  lawyer: ["case_overview", "deadlines", "document_vault", "compliance_tracker", "quick_actions"],
  financial_advisor: ["portfolio_overview", "client_summary", "compliance_tracker", "quick_actions"],
  sme: ["privacy_score", "employee_data", "compliance_status", "quick_actions"],
  hospital: ["patient_consent", "data_inventory", "compliance_tracker", "quick_actions"],
  school: ["student_data", "consent_tracker", "compliance_status", "quick_actions"],
  enterprise: ["compliance_dashboard", "dsar_queue", "breach_monitor", "policy_status", "quick_actions"],
  government: ["citizen_requests", "compliance_dashboard", "audit_log", "quick_actions"],
  custom_organization: ["privacy_score", "recent_documents", "quick_actions"],
  family: ["family_vault", "shared_documents", "quick_actions"],
} as const;

// ─── Template Nav Configs ────────────────────────────────────────────────────
export const TEMPLATE_NAV_CONFIGS: Record<TemplateId, readonly string[]> = {
  individual: ["home", "documents", "consent", "privacy_score", "settings"],
  ca: ["home", "clients", "assignments", "deadlines", "vault", "reports", "settings"],
  lawyer: ["home", "cases", "documents", "deadlines", "vault", "reports", "settings"],
  financial_advisor: ["home", "clients", "portfolio", "compliance", "reports", "settings"],
  sme: ["home", "employees", "documents", "compliance", "reports", "settings"],
  hospital: ["home", "patients", "consent", "data_inventory", "compliance", "settings"],
  school: ["home", "students", "consent", "data_inventory", "compliance", "settings"],
  enterprise: ["home", "compliance", "dsar", "breach", "policy", "audit", "reports", "settings"],
  government: ["home", "citizens", "requests", "compliance", "audit", "reports", "settings"],
  custom_organization: ["home", "members", "documents", "compliance", "settings"],
  family: ["home", "vault", "shared", "settings"],
} as const;

// ─── Terminology Packs ───────────────────────────────────────────────────────
export interface TerminologyEntry {
  key: string;
  label: string;
  plural: string;
}

export const TERMINOLOGY_PACKS: Record<TemplateId, readonly TerminologyEntry[]> = {
  individual: [
    { key: "subject", label: "You", plural: "You" },
    { key: "document", label: "Document", plural: "Documents" },
  ],
  ca: [
    { key: "subject", label: "Client", plural: "Clients" },
    { key: "document", label: "Filing", plural: "Filings" },
    { key: "workspace", label: "Firm", plural: "Firms" },
  ],
  lawyer: [
    { key: "subject", label: "Client", plural: "Clients" },
    { key: "document", label: "Document", plural: "Documents" },
    { key: "workspace", label: "Practice", plural: "Practices" },
  ],
  financial_advisor: [
    { key: "subject", label: "Client", plural: "Clients" },
    { key: "document", label: "Statement", plural: "Statements" },
    { key: "workspace", label: "Advisory", plural: "Advisories" },
  ],
  sme: [
    { key: "subject", label: "Employee", plural: "Employees" },
    { key: "document", label: "Record", plural: "Records" },
    { key: "workspace", label: "Company", plural: "Companies" },
  ],
  hospital: [
    { key: "subject", label: "Patient", plural: "Patients" },
    { key: "document", label: "Record", plural: "Records" },
    { key: "workspace", label: "Hospital", plural: "Hospitals" },
  ],
  school: [
    { key: "subject", label: "Student", plural: "Students" },
    { key: "document", label: "Record", plural: "Records" },
    { key: "workspace", label: "School", plural: "Schools" },
  ],
  enterprise: [
    { key: "subject", label: "Data Subject", plural: "Data Subjects" },
    { key: "document", label: "Asset", plural: "Assets" },
    { key: "workspace", label: "Organization", plural: "Organizations" },
  ],
  government: [
    { key: "subject", label: "Citizen", plural: "Citizens" },
    { key: "document", label: "Record", plural: "Records" },
    { key: "workspace", label: "Department", plural: "Departments" },
  ],
  custom_organization: [
    { key: "subject", label: "Member", plural: "Members" },
    { key: "document", label: "Document", plural: "Documents" },
    { key: "workspace", label: "Organization", plural: "Organizations" },
  ],
  family: [
    { key: "subject", label: "Family Member", plural: "Family Members" },
    { key: "document", label: "Document", plural: "Documents" },
    { key: "workspace", label: "Family", plural: "Families" },
  ],
} as const;

// ─── Seed Pack Statuses ──────────────────────────────────────────────────────
export const SEED_PACK_STATUSES = [
  "available",
  "generating",
  "applied",
  "failed",
] as const;
export type SeedPackStatus = (typeof SEED_PACK_STATUSES)[number];

// ─── Theme IDs ───────────────────────────────────────────────────────────────
export const THEME_IDS = [
  "light",
  "dark",
  "wise_green",
  "high_contrast",
  "obsidian",
  "terracotta",
  "forest",
  "ocean",
  "royal_purple",
] as const;
export type ThemeId = (typeof THEME_IDS)[number];

// ─── Theme Maturities ────────────────────────────────────────────────────────
export const THEME_MATURITY_MAP: Record<ThemeId, TemplateMaturity> = {
  light: "ready",
  dark: "ready",
  wise_green: "ready",
  high_contrast: "ready",
  obsidian: "preview",
  terracotta: "beta",
  forest: "preview",
  ocean: "preview",
  royal_purple: "preview",
} as const;

// ─── Co-Brand Modes ──────────────────────────────────────────────────────────
export const CO_BRAND_MODES = [
  "none",
  "logo_only",
  "logo_and_colors",
  "full_custom",
] as const;
export type CoBrandMode = (typeof CO_BRAND_MODES)[number];

// ─── Template Contract Interface ─────────────────────────────────────────────
export interface TemplateContract {
  templateId: TemplateId;
  maturity: TemplateMaturity;
  selectability: SelectabilityMode;
  capabilities: string[];
  roles: readonly string[];
  permissions: string[];
  terminology: readonly TerminologyEntry[];
  onboardingSteps: string[];
  navSections: readonly string[];
  defaultWidgets: readonly string[];
  quickActions: string[];
  workflows: string[];
  reports: string[];
  policyDefaults: string[];
  theme: ThemeId;
  localization: string[];
  knownLimitations: string[];
}

// ─── Seed Pack Interface ─────────────────────────────────────────────────────
export interface SeedPack {
  id: string;
  templateId: TemplateId;
  workspaceId: string;
  status: SeedPackStatus;
  version: number;
  appliedAt?: string;
  failedReason?: string;
}

// ─── Theme Maturity Entry ────────────────────────────────────────────────────
export interface ThemeMaturityEntry {
  themeId: ThemeId;
  maturity: TemplateMaturity;
  a11yScore: number;
  contrastAAPass: boolean;
  contrastAAAPass: boolean;
}

// ─── Cobrand Config ──────────────────────────────────────────────────────────
export interface CobrandConfig {
  id: string;
  workspaceId: string;
  mode: CoBrandMode;
  logoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  contrastRatio?: number;
  meetsContrastAA: boolean;
}

// ─── Widget Pack Entry ───────────────────────────────────────────────────────
export interface WidgetPackEntry {
  templateId: TemplateId;
  widgets: readonly string[];
  defaultLayout: string;
}

// ─── Nav Config Entry ────────────────────────────────────────────────────────
export interface NavConfigEntry {
  templateId: TemplateId;
  sections: readonly string[];
  collapsible: boolean;
}

// ─── RPC ─────────────────────────────────────────────────────────────────────
export const TEMPLATES_THEMES_RPC = {
  getTemplateContract: "platform.templates_get_contract",
  listTemplates: "platform.templates_list",
  applySeedPack: "platform.templates_apply_seed_pack",
  getTerminology: "platform.templates_get_terminology",
  getThemeConfig: "platform.themes_get_config",
  applyCobranding: "platform.themes_apply_cobranding",
  validateCobrandContrast: "platform.themes_validate_cobrand_contrast",
  getWidgetPack: "platform.templates_get_widget_pack",
  getNavConfig: "platform.templates_get_nav_config",
  getRolePack: "platform.templates_get_role_pack",
  getWorkflowPack: "platform.templates_get_workflow_pack",
  getReportPack: "platform.templates_get_report_pack",
  getKnownLimitations: "platform.templates_get_known_limitations",
  getTemplateMaturity: "platform.templates_get_maturity",
} as const;

export const TEMPLATES_THEMES_RPC_COUNT = Object.keys(TEMPLATES_THEMES_RPC).length;
