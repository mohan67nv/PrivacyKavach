// =============================================================================
// Platform · Reports & Evidence (ADR-0032, PFA §C2) — internal BETA contract.
//
// Three properties, and all three are load-bearing:
//
//   QUEUED            It runs on the durable job runtime, never inline. A large
//                     evidence bundle must not hold a request open.
//
//   PERMISSION-SCOPED The report contains exactly what the REQUESTER may see —
//                     not what the workspace holds, and emphatically not what the
//                     privileged worker rendering it can reach. A report is an
//                     ACL surface. This is where compliance products leak.
//
//   SEALED            sha256(content) hash-chained to the previous seal, so an
//                     auditor holding the output can prove it is the one we
//                     generated, and tampering with any earlier report breaks
//                     every later seal.
//
// A report NEVER contains Class-1 content (D7): the server cannot read it, and a
// report that could would be an E2EE violation, not a feature.
// =============================================================================

import type { Maturity } from "../governance/maturities.ts";

export type ReportState = "queued" | "generating" | "rendered" | "sealed" | "failed";
export type ReportFormat = "json" | "csv" | "pdf" | "xlsx";

export interface ReportTemplate {
  key: string;
  /** An i18n key, never a literal — reports localize like everything else. */
  titleKey: string;
  requiredPermission: string;
  maturity: Maturity;
}

export const REPORT_TEMPLATES = [
  {
    key: "privacy_summary",
    titleKey: "report.privacy_summary.title",
    requiredPermission: "reports.request",
    maturity: "BETA",
  },
] as const satisfies readonly ReportTemplate[];

export interface SealedReport {
  id: string;
  state: ReportState;
  /** sha256 of the canonical content. */
  contentHash: string;
  /** The previous seal in this workspace — this is what makes it a CHAIN. */
  prevSealHash: string | null;
  /** sha256(prevSealHash ‖ contentHash ‖ reportId). */
  sealHash: string;
  sealedAt: string;
}

export const REPORT_RPC = {
  request: "request_report",
  render: "platform.render_report",
  seal: "platform.seal_report",
  verify: "platform.verify_report_seal",
  processJob: "platform.process_report_job",
} as const;

/**
 * The scope actually applied to a rendered report.
 * `workspace` requires `documents.read_all`; everyone else gets `requester`.
 * Two members of one workspace legitimately receive DIFFERENT reports from the
 * same template, and that is correct behaviour, not a bug.
 */
export type ReportScope = "workspace" | "requester";

export function scopeFor(canReadAll: boolean): ReportScope {
  return canReadAll ? "workspace" : "requester";
}
