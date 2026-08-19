// =============================================================================
// Platform · A3 Unified Ingestion Pipeline (ADR-0014)
//
// ONE pipeline, MANY source adapters. Scanner, Discovery and Connectors are not
// three features -- they are three ADAPTERS feeding one pipeline. That is what
// makes CROSS-SOURCE DEDUP possible (the same PAN from the gallery and from
// Gmail collapses to one document) and what makes "add connector #21" a new
// adapter row rather than new plumbing.
//
//   adapter -> normalize -> DEDUP -> process -> recommend
//                                                  |
//                                        APPROVAL GATE (human)
//                                                  |
//                                          vault_document (A6)
//
// THE PIPELINE IS ALWAYS READY; ADAPTERS CARRY THE MATURITY (D2).
// Vaulting is APPROVAL-GATED, never automatic: confidence alone never acts.
// =============================================================================

import type { Maturity } from "../governance/maturities.ts";

export type AdapterKind = "device" | "cloud" | "agent";

export interface SourceAdapter {
  adapter: string;
  kind: AdapterKind;
  displayName: string;
  /** D2 maturity. EARLY_ACCESS = a waitlist card, NOT shippable software. */
  maturity: Maturity;
}

/** Mirrors the platform.source_adapters seed (S0.7 migration). */
export const SOURCE_ADAPTERS = [
  { adapter: "camera", kind: "device", displayName: "Camera scan", maturity: "READY" },
  { adapter: "gallery", kind: "device", displayName: "Photo gallery", maturity: "READY" },
  { adapter: "file", kind: "device", displayName: "File / PDF import", maturity: "READY" },
  { adapter: "web_upload", kind: "device", displayName: "Dashboard upload", maturity: "READY" },
  { adapter: "gdrive", kind: "cloud", displayName: "Google Drive", maturity: "READY" },
  { adapter: "gmail", kind: "cloud", displayName: "Gmail", maturity: "BETA" },
  { adapter: "onedrive", kind: "cloud", displayName: "OneDrive", maturity: "PREVIEW" },
  { adapter: "dropbox", kind: "cloud", displayName: "Dropbox", maturity: "PREVIEW" },
  { adapter: "sharepoint", kind: "cloud", displayName: "SharePoint", maturity: "PREVIEW" },
  { adapter: "outlook", kind: "cloud", displayName: "Outlook", maturity: "PREVIEW" },
  { adapter: "desktop_agent", kind: "agent", displayName: "Desktop agent", maturity: "EARLY_ACCESS" },
  { adapter: "browser_extension", kind: "agent", displayName: "Browser extension", maturity: "EARLY_ACCESS" },
  { adapter: "onprem_relay", kind: "agent", displayName: "On-prem relay", maturity: "EARLY_ACCESS" },
] as const satisfies readonly SourceAdapter[];

export type AdapterId = (typeof SOURCE_ADAPTERS)[number]["adapter"];

/**
 * D2: EARLY_ACCESS adapters are waitlist cards, not software. They CANNOT ingest.
 * Enforced in the database (`platform.assert_adapter_usable`); mirrored here so
 * the UI never offers an ingest affordance it cannot honour.
 */
export function canIngest(a: SourceAdapter): boolean {
  return a.maturity !== "EARLY_ACCESS";
}

/** The pipeline state machine. */
export type IngestionItemState =
  | "discovered"
  | "duplicate"
  | "recommended"
  | "approved"
  | "rejected"
  | "ignored"
  | "failed";

/**
 * The pipeline RECOMMENDS; a human DECIDES. Confidence alone never vaults or
 * deletes (D8 / scan-workflow). There is deliberately no "delete" recommendation:
 * the pipeline never blind-deletes.
 */
export type Recommendation = "protect" | "review" | "ignore";

export type IngestionDecision = "protect" | "ignore" | "discard";

export interface IngestionItem {
  id: string;
  adapter: AdapterId;
  subjectRef: string;
  /** SHA-256 of the CIPHERTEXT. The pipeline never sees plaintext. */
  contentHash: string;
  storagePath: string;
  /** The document key, wrapped under the subject key (S0.5). CIPHERTEXT. */
  wrappedDocKey: string;
  classification?: string;
  confidence?: number;
  dataClass: 1 | 2 | 3;
  state: IngestionItemState;
  recommendation?: Recommendation;
  /** Cross-source dedup: the document this item duplicates. */
  duplicateOf?: string;
  documentId?: string;
}

export const INGESTION_RPC = {
  startSession: "start_ingestion_session",
  submitItem: "submit_ingestion_item",
  /** THE APPROVAL GATE. 'protect' hands off to A6 vault_document (purpose-gated). */
  decideItem: "decide_ingestion_item",
  registerConnector: "register_connector",
  recordConnectorSync: "record_connector_sync",
} as const;
