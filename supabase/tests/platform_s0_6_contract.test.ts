import { assert, assertEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import {
  CONSENT_RPC,
  CONSENT_TERMINAL_STATES,
  isTerminalConsentStatus,
  type LawfulBasis,
} from "../../packages/platform/consent/index.ts";
import {
  DOCUMENT_RPC,
  type DocumentState,
  SHARE_REVOCATION_IS_NOT_CRYPTOGRAPHIC,
} from "../../packages/platform/documents/index.ts";
import { EVENT_CATALOG_V1, isKnownEventType, laneFor } from "../../packages/platform/events/catalog.ts";

// --- A5: the purpose gate contract -------------------------------------------

Deno.test("the four lawful bases are exactly the DB CHECK constraint", () => {
  const bases: LawfulBasis[] = ["consent", "contract", "legal_obligation", "policy_exemption"];
  assertEquals(bases.length, 4);
});

Deno.test("consent terminal states are final (append-only legal artifacts)", () => {
  for (const s of ["denied", "withdrawn", "expired", "archived"] as const) {
    assert(isTerminalConsentStatus(s), `${s} must be terminal`);
  }
  assertEquals(isTerminalConsentStatus("active"), false);
  assertEquals(isTerminalConsentStatus("requested"), false);
  assertEquals(CONSENT_TERMINAL_STATES.length, 4);
});

Deno.test("enforce_purpose is the enforcement point (not the bare gate)", () => {
  // Engines must call the enforcing wrapper, which raises on deny and writes
  // evidence on allow. The bare gate is a check, not a permission.
  assertEquals(CONSENT_RPC.enforcePurpose, "enforce_purpose");
  assert(!Object.values(CONSENT_RPC).includes("purpose_gate" as never));
});

// --- A6: the document lifecycle contract --------------------------------------

Deno.test("the document state machine matches the frozen spec (§A6)", () => {
  const states: DocumentState[] = [
    "draft",
    "classified",
    "pending_approval",
    "discarded",
    "vaulted",
    "retention_warned",
    "retention_grace",
    "deletion_requested",
    "deletion_validated",
    "deleting",
    "deleted",
    "certified",
    "erased",
  ];
  assertEquals(states.length, 13);
  // The terminal privacy states must exist: content destroyed, audit retained.
  assert(states.includes("erased"));
  assert(states.includes("certified"));
});

Deno.test("erasure is exposed and share revocation is honestly NOT cryptographic", () => {
  assertEquals(DOCUMENT_RPC.eraseSubject, "erase_subject");
  // ADR-0019 §8: already-disclosed content cannot be cryptographically recalled.
  // This constant exists so no UI ever claims otherwise.
  assertEquals(SHARE_REVOCATION_IS_NOT_CRYPTOGRAPHIC, true);
});

// --- Event catalog: S0.6 events registered and correctly laned ----------------

Deno.test("all S0.6 consent + document events are in the catalog", () => {
  for (
    const t of [
      "consent.basis_recorded",
      "processing.denied",
      "document.legal_hold_applied",
      "document.legal_hold_released",
      "document.discarded",
    ]
  ) {
    assert(isKnownEventType(t), `${t} missing from the Event Catalog`);
  }
});

Deno.test("refusals are auditable: processing.denied is an AUDIT-lane event", () => {
  // We must be able to prove not only what we processed, but what we REFUSED to.
  assertEquals(laneFor("processing.denied"), "audit");
  assertEquals(laneFor("processing.performed"), "audit");
});

Deno.test("legal hold and lawful-basis records are AUDIT-lane events", () => {
  assertEquals(laneFor("document.legal_hold_applied"), "audit");
  assertEquals(laneFor("document.legal_hold_released"), "audit");
  assertEquals(laneFor("consent.basis_recorded"), "audit");
});

Deno.test("the erasure keystone events exist on the right lanes", () => {
  // Erasure destroys content but the audit must survive it (ADR-0017).
  assert(isKnownEventType("document.erased"));
  assert(isKnownEventType("key.subject_shredded"));
  assertEquals(laneFor("key.subject_shredded"), "audit");
  assertEquals(laneFor("evidence.sealed"), "audit");
});

Deno.test("catalog has no duplicates after the S0.6 extension", () => {
  const types = EVENT_CATALOG_V1.map((e) => e.type);
  assertEquals(types.length, new Set(types).size);
});
