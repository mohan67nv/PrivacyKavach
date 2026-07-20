// =============================================================================
// Platform · Localization + Telemetry Completion (S6.3) — Contracts.
//
// THE FROZEN CONSTRAINT: All strings externalized from inception remain
// complete; locale/RTL cascade passes; D15 schema proves no content,
// pseudonym rotation, retention/opt-out and published policy.
//
// D15 RULE: Telemetry NEVER contains user content — only structural IDs,
// pseudonymized workspace hashes, and rotating session IDs.
// =============================================================================

// ─── Supported Locales ──────────────────────────────────────────────────────

export const SUPPORTED_LOCALES = [
  "en_in",
  "hi",
  "mr",
  "ta",
  "te",
  "kn",
  "gu",
  "bn",
  "ml",
  "pa",
] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

// ─── Locale Statuses ────────────────────────────────────────────────────────

export const LOCALE_STATUSES = [
  "complete",
  "partial",
  "machine_translated",
  "missing",
] as const;
export type LocaleStatus = (typeof LOCALE_STATUSES)[number];

// ─── Text Directions ────────────────────────────────────────────────────────

export const TEXT_DIRECTIONS = ["ltr", "rtl"] as const;
export type TextDirection = (typeof TEXT_DIRECTIONS)[number];

// ─── String Categories ──────────────────────────────────────────────────────

export const STRING_CATEGORIES = [
  "ui_label",
  "error_message",
  "notification",
  "legal",
  "onboarding",
  "help",
] as const;
export type StringCategory = (typeof STRING_CATEGORIES)[number];

// ─── Telemetry Schemas ──────────────────────────────────────────────────────

export const TELEMETRY_SCHEMAS = [
  "interaction",
  "navigation",
  "performance",
  "error",
  "feature_usage",
] as const;
export type TelemetrySchema = (typeof TELEMETRY_SCHEMAS)[number];

// ─── Telemetry Retention ────────────────────────────────────────────────────

export const TELEMETRY_RETENTION = [
  "session_only",
  "seven_days",
  "thirty_days",
  "ninety_days",
] as const;
export type TelemetryRetention = (typeof TELEMETRY_RETENTION)[number];

// ─── Pseudonym Strategies ───────────────────────────────────────────────────

export const PSEUDONYM_STRATEGIES = [
  "rotating_id",
  "workspace_hash",
  "none",
] as const;
export type PseudonymStrategy = (typeof PSEUDONYM_STRATEGIES)[number];

// ─── Opt-Out Levels ─────────────────────────────────────────────────────────

export const OPT_OUT_LEVELS = [
  "full_opt_out",
  "essential_only",
  "custom",
] as const;
export type OptOutLevel = (typeof OPT_OUT_LEVELS)[number];

// ─── RPC Endpoints ──────────────────────────────────────────────────────────

export const LOCALIZATION_RPC = {
  getLocale: "platform.get_locale",
  setLocale: "platform.set_locale",
  getStringBundle: "platform.get_string_bundle",
  getMissingStrings: "platform.get_missing_strings",
  getLocaleCompleteness: "platform.get_locale_completeness",
  getTextDirection: "platform.get_text_direction",
  getTelemetrySchema: "platform.get_telemetry_schema",
  setTelemetryOptOut: "platform.set_telemetry_opt_out",
  getOptOutLevel: "platform.get_opt_out_level",
  rotatePseudonym: "platform.rotate_pseudonym",
  getTelemetryRetention: "platform.get_telemetry_retention",
  getPrivacyPolicy: "platform.get_privacy_policy",
  validateNoContent: "platform.validate_no_content",
  getLocalizationReport: "platform.get_localization_report",
} as const;

export const LOCALIZATION_RPC_COUNT = Object.keys(LOCALIZATION_RPC).length; // 14

// ─── Interfaces ─────────────────────────────────────────────────────────────

export interface LocaleConfig {
  id: string;
  workspace_id: string;
  locale: SupportedLocale;
  direction: TextDirection;
  fallback_locale: SupportedLocale;
  status: LocaleStatus;
  created_at: string;
  updated_at: string;
}

export interface StringEntry {
  id: string;
  workspace_id: string;
  locale: SupportedLocale;
  category: StringCategory;
  key: string;
  value: string;
  status: LocaleStatus;
  created_at: string;
  updated_at: string;
}

export interface LocaleCompleteness {
  locale: SupportedLocale;
  total_strings: number;
  translated_strings: number;
  percentage: number;
  status: LocaleStatus;
}

export interface TelemetryEvent {
  id: string;
  workspace_id: string;
  schema: TelemetrySchema;
  pseudonym_id: string;
  retention: TelemetryRetention;
  contains_content: boolean;
  created_at: string;
}

export interface TelemetryPolicy {
  id: string;
  workspace_id: string;
  schema: TelemetrySchema;
  retention: TelemetryRetention;
  pseudonym_strategy: PseudonymStrategy;
  opt_out_level: OptOutLevel;
  content_blocked: boolean;
  published: boolean;
  published_at?: string;
  created_at: string;
  updated_at: string;
}

export interface PseudonymRecord {
  id: string;
  workspace_id: string;
  user_hash: string;
  rotating_id: string;
  strategy: PseudonymStrategy;
  rotated_at: string;
  expires_at: string;
  created_at: string;
}

export interface OptOutConfig {
  id: string;
  workspace_id: string;
  level: OptOutLevel;
  schemas_opted_out: TelemetrySchema[];
  retention_override?: TelemetryRetention;
  created_at: string;
  updated_at: string;
}
