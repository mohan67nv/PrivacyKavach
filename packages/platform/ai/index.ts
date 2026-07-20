// =============================================================================
// Platform · AI Gateway (ADR-0028, PFA §B6) — internal BETA.
//
// The gateway does not run models. It DECIDES and it RECORDS. Inference happens
// on the device (D8) or at the edge; what has to be true EVERY time — the routing
// decision, the purpose gate that authorises data leaving the device, the
// calibration that makes confidences comparable, the meter, and the eval gate
// that blocks a bad model — lives where it cannot be forgotten.
//
// D8: ON-DEVICE FIRST, ALWAYS. The privacy posture NEVER varies by tier. Cloud is
// a fallback that must be EARNED twice: the workspace opted in to Class-3 server
// processing (S0.5) AND the purpose gate allows this subject+purpose (INV-4).
// Fail either and we refuse — we never silently degrade to cloud.
// =============================================================================

export type Execution = "on_device" | "cloud" | "refused";
export type AITask = "ocr" | "classify" | "pii" | "summarize";

export interface RoutingDecision {
  execution: Execution;
  modelKey?: AITask;
  version?: string;
  costPer1k?: number;
  /** Never cosmetic: the UI must be able to tell the user WHY. */
  reason:
    | "on_device_first"
    | "cloud_consented"
    | "class3_not_opted_in"
    | "purpose_denied"
    | "cloud_requires_purpose_and_subject"
    | "no_model_available";
}

/** These tasks have on-device models and must never leave the device. */
export const ON_DEVICE_TASKS: readonly AITask[] = ["ocr", "classify", "pii"];

export function mustRunOnDevice(task: AITask): boolean {
  return ON_DEVICE_TASKS.includes(task);
}

/**
 * Platt-style calibration, mirroring platform.calibrate_confidence.
 *
 * Why this exists: a raw 0.9 from a small on-device model and a 0.9 from a large
 * cloud model do not mean the same thing — and the ingestion pipeline (S0.9)
 * acts on that number at a 0.90 threshold. Calibration is what makes the
 * threshold a PRODUCT decision instead of an accident of whichever model happens
 * to be loaded.
 */
export function calibrate(raw: number, a = 1.0, b = 0.0): number {
  const p = Math.min(Math.max(raw, 0.0001), 0.9999);
  const z = a * Math.log(p / (1 - p)) + b;
  return Math.round((1 / (1 + Math.exp(-z))) * 1000) / 1000;
}

/**
 * The eval promotion gate. A candidate that regresses beyond tolerance cannot be
 * promoted, and an UNEVALUATED model cannot be promoted at all — "the new model
 * is better, trust me" is not a deployment strategy.
 */
export function canPromote(
  candidateAccuracy: number | null,
  incumbentAccuracy: number | null,
  tolerance = 0.01,
): boolean {
  if (candidateAccuracy === null) return false;
  if (incumbentAccuracy === null) return true;
  return candidateAccuracy >= incumbentAccuracy - tolerance;
}

export const AI_RPC = {
  route: "platform.route_ai_task",
  calibrate: "platform.calibrate_confidence",
  canPromote: "platform.can_promote_model",
  promote: "platform.promote_model",
} as const;
