// =============================================================================
// Platform · E2EE — the D7 three-class data boundary
// Decision: FOUNDER_DECISIONS D7 · Spec: ADR-0019
//
// This is the contract every engine consults before touching data:
//   Class 1  content, E2EE          -> the server CANNOT read it. Client-only.
//   Class 2  derived metadata       -> server-readable by design (RLS-scoped).
//   Class 3  Class-1 content the workspace has EXPLICITLY opted into server
//            processing for (cloud OCR fallback, summarisation, semantic index).
//
// The boundary is enforced in the database (see the S0.5 migration): a Class-3
// document key cannot be registered unless the workspace opted in.
// =============================================================================

export const DataClass = {
  /** Vault content: originals, previews, OCR text, thumbnails. Server holds ciphertext only. */
  E2EE: 1,
  /** Derived metadata: classification, risk, confidence, hashes, entity refs, graph edges, scores, audit. */
  SERVER_READABLE: 2,
  /** Class-1 content disclosed to the server for a named purpose, under an explicit workspace opt-in. */
  SERVER_PROCESSING_OPT_IN: 3,
} as const;

export type DataClassValue = (typeof DataClass)[keyof typeof DataClass];

/** Can the server read plaintext of this class? */
export function serverCanRead(cls: DataClassValue): boolean {
  return cls !== DataClass.E2EE;
}

/**
 * Class 2 is "less raw", NOT "safe" (ADR-0019 §2). Derived metadata can be
 * highly sensitive — e.g. "this subject has a document classified
 * medical/oncology". Special-category labels are treated as sensitive metadata:
 * RLS-scoped, minimised, and NEVER emitted to the analytics lane (D15).
 */
export const SENSITIVE_METADATA_CATEGORIES = [
  "medical",
  "health",
  "biometric",
  "genetic",
  "sexual_orientation",
  "religious_belief",
  "political_opinion",
  "caste",
] as const;

export type SensitiveCategory = (typeof SENSITIVE_METADATA_CATEGORIES)[number];

export function isSensitiveMetadata(category: string): boolean {
  return (SENSITIVE_METADATA_CATEGORIES as readonly string[]).includes(category);
}

/**
 * May this classification label be emitted on the analytics lane?
 * Never, for special categories (D15 no-content rule + ADR-0019 §2).
 */
export function mayEmitToAnalytics(category: string): boolean {
  return !isSensitiveMetadata(category);
}
