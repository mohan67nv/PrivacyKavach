// =============================================================================
// Platform · S2.1 Scanner + On-Device Pipeline (ADR-0032)
//
// The user-facing scan feature surface atop §A3 Unified Ingestion. Camera,
// gallery, file, and PDF adapters run preprocessing → deskew → language
// detection → OCR → classify → PII → metadata/person matching → dedup
// entirely on-device under device-tier budgets (D8).  Confidence is calibrated;
// decisions are Protect/Delete/Ignore/Move/Encrypt/Archive — but the pipeline
// RECOMMENDS, a human DECIDES (D8).
// =============================================================================

import type { AdapterId } from "../ingestion/index.ts";

// ─── Scanner Sources (device-local adapters only) ────────────────────────────

export const SCANNER_SOURCES = [
  "camera",
  "gallery",
  "file",
  "pdf",
] as const;
export type ScannerSource = (typeof SCANNER_SOURCES)[number];
export const SCANNER_SOURCE_COUNT = SCANNER_SOURCES.length; // 4

// ─── Pipeline Stages ─────────────────────────────────────────────────────────

export const PIPELINE_STAGES = [
  "capture",
  "preprocess",
  "deskew",
  "language_detect",
  "ocr",
  "classify",
  "pii_detect",
  "metadata_extract",
  "person_match",
  "dedup",
  "recommend",
] as const;
export type PipelineStage = (typeof PIPELINE_STAGES)[number];
export const PIPELINE_STAGE_COUNT = PIPELINE_STAGES.length; // 11

// ─── Preprocessing ───────────────────────────────────────────────────────────

export const PREPROCESS_OPERATIONS = [
  "auto_crop",
  "perspective_correct",
  "contrast_enhance",
  "noise_reduce",
  "binarize",
  "rotate_correct",
] as const;
export type PreprocessOp = (typeof PREPROCESS_OPERATIONS)[number];

// ─── Document Classifications ────────────────────────────────────────────────

export const DOCUMENT_TYPES = [
  "aadhaar",
  "pan",
  "passport",
  "voter_id",
  "driving_license",
  "bank_statement",
  "medical_report",
  "insurance_card",
  "student_id",
  "biodata",
  "address_proof",
  "income_proof",
  "phone_number",
  "email_address",
  "bulk_pii_list",
  "unknown",
] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];
export const DOCUMENT_TYPE_COUNT = DOCUMENT_TYPES.length; // 16

// ─── PII Fields ──────────────────────────────────────────────────────────────

export const PII_FIELDS = [
  "name",
  "date_of_birth",
  "address",
  "phone",
  "email",
  "aadhaar_number",
  "pan_number",
  "passport_number",
  "voter_id_number",
  "license_number",
  "account_number",
  "ifsc_code",
  "upi_id",
  "gstin",
  "photo",
] as const;
export type PIIField = (typeof PII_FIELDS)[number];
export const PII_FIELD_COUNT = PII_FIELDS.length; // 15

// ─── Confidence Calibration ─────────────────────────────────────────────────

export interface ConfidenceThresholds {
  readonly high: number;
  readonly medium: number;
  readonly low: number;
  readonly reject: number;
}

export const DEFAULT_CONFIDENCE_THRESHOLDS: ConfidenceThresholds = {
  high: 0.90,
  medium: 0.70,
  low: 0.50,
  reject: 0.30,
} as const;

export type ConfidenceLevel = "high" | "medium" | "low" | "uncertain";

export function classifyConfidence(
  score: number,
  thresholds: ConfidenceThresholds = DEFAULT_CONFIDENCE_THRESHOLDS,
): ConfidenceLevel {
  if (score >= thresholds.high) return "high";
  if (score >= thresholds.medium) return "medium";
  if (score >= thresholds.low) return "low";
  return "uncertain";
}

// ─── Scanner Decisions ──────────────────────────────────────────────────────

export const SCANNER_DECISIONS = [
  "protect",
  "delete",
  "ignore",
  "move",
  "encrypt",
  "archive",
] as const;
export type ScannerDecision = (typeof SCANNER_DECISIONS)[number];
export const SCANNER_DECISION_COUNT = SCANNER_DECISIONS.length; // 6

// ─── Scanner Recommendations (pipeline output, D8: recommends, never acts) ──

export const SCANNER_RECOMMENDATIONS = [
  "protect",
  "review",
  "ignore",
] as const;
export type ScannerRecommendation = (typeof SCANNER_RECOMMENDATIONS)[number];

export function recommendFromConfidence(
  confidence: number,
  thresholds: ConfidenceThresholds = DEFAULT_CONFIDENCE_THRESHOLDS,
): ScannerRecommendation {
  const level = classifyConfidence(confidence, thresholds);
  switch (level) {
    case "high":
      return "protect";
    case "medium":
      return "review";
    case "low":
    case "uncertain":
      return "ignore";
  }
}

// ─── Device Tier Budgets ─────────────────────────────────────────────────────

export const DEVICE_TIERS = ["low", "mid", "high"] as const;
export type DeviceTier = (typeof DEVICE_TIERS)[number];

export interface TierBudget {
  readonly tier: DeviceTier;
  readonly maxScanTimeMs: number;
  readonly maxMemoryMb: number;
  readonly maxBatchSize: number;
  readonly ocrConcurrency: number;
  readonly modelSize: "tiny" | "small" | "full";
}

export const TIER_BUDGETS: readonly TierBudget[] = [
  {
    tier: "low",
    maxScanTimeMs: 5000,
    maxMemoryMb: 128,
    maxBatchSize: 3,
    ocrConcurrency: 1,
    modelSize: "tiny",
  },
  {
    tier: "mid",
    maxScanTimeMs: 3000,
    maxMemoryMb: 256,
    maxBatchSize: 10,
    ocrConcurrency: 2,
    modelSize: "small",
  },
  {
    tier: "high",
    maxScanTimeMs: 1500,
    maxMemoryMb: 512,
    maxBatchSize: 25,
    ocrConcurrency: 4,
    modelSize: "full",
  },
] as const;

export function budgetForTier(tier: DeviceTier): TierBudget {
  return TIER_BUDGETS.find((b) => b.tier === tier)!;
}

// ─── Scan Session ────────────────────────────────────────────────────────────

export const SCAN_SESSION_STATUSES = [
  "active",
  "processing",
  "awaiting_decision",
  "completed",
  "cancelled",
] as const;
export type ScanSessionStatus = (typeof SCAN_SESSION_STATUSES)[number];

export interface ScanSessionDef {
  readonly id: string;
  readonly workspaceId: string;
  readonly source: ScannerSource;
  readonly deviceTier: DeviceTier;
  readonly status: ScanSessionStatus;
  readonly itemCount: number;
  readonly startedAt: string;
  readonly completedAt?: string;
}

// ─── Scan Item (pipeline output per document) ────────────────────────────────

export interface ScanItemResult {
  readonly id: string;
  readonly sessionId: string;
  readonly source: ScannerSource;
  readonly documentType: DocumentType;
  readonly confidence: number;
  readonly confidenceLevel: ConfidenceLevel;
  readonly piiFieldsDetected: readonly PIIField[];
  readonly recommendation: ScannerRecommendation;
  readonly decision?: ScannerDecision;
  readonly languageDetected?: string;
  readonly ocrText?: string;
  readonly dedupMatch?: string;
  readonly personMatch?: string;
  readonly preprocessOps: readonly PreprocessOp[];
  readonly pipelineMs: number;
}

// ─── Languages Supported ─────────────────────────────────────────────────────

export const SUPPORTED_LANGUAGES = [
  "en",
  "hi",
  "mr",
  "ta",
  "te",
  "kn",
  "bn",
  "gu",
  "ml",
  "pa",
] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
export const SUPPORTED_LANGUAGE_COUNT = SUPPORTED_LANGUAGES.length; // 10

// ─── Scanner RPC ─────────────────────────────────────────────────────────────

export const SCANNER_RPC = {
  start_session: "POST /scanner/session",
  capture_item: "POST /scanner/session/:id/capture",
  import_items: "POST /scanner/session/:id/import",
  get_results: "GET /scanner/session/:id/results",
  decide_item: "POST /scanner/items/:id/decide",
  decide_batch: "POST /scanner/items/batch-decide",
  get_session_history: "GET /scanner/sessions",
  get_scan_stats: "GET /scanner/stats",
  calibrate_confidence: "POST /scanner/calibrate",
} as const;
export const SCANNER_RPC_COUNT = Object.keys(SCANNER_RPC).length; // 9
