import { assert, assertEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import {
  CRYPTO_SUITE,
  DataClass,
  isSensitiveMetadata,
  KEY_CEREMONY_RPC,
  mayEmitToAnalytics,
  serverCanRead,
} from "../../packages/platform/crypto/index.ts";
import { EVENT_CATALOG_V1, isKnownEventType, laneFor } from "../../packages/platform/events/catalog.ts";

// --- D7 data-class boundary ---------------------------------------------------

Deno.test("Class 1 is E2EE: the server cannot read it", () => {
  assertEquals(serverCanRead(DataClass.E2EE), false);
});

Deno.test("Class 2 (metadata) and Class 3 (opt-in) are server-readable", () => {
  assert(serverCanRead(DataClass.SERVER_READABLE));
  assert(serverCanRead(DataClass.SERVER_PROCESSING_OPT_IN));
});

Deno.test("data classes are exactly 1/2/3 (must match the DB CHECK constraint)", () => {
  assertEquals(
    [DataClass.E2EE, DataClass.SERVER_READABLE, DataClass.SERVER_PROCESSING_OPT_IN],
    [1, 2, 3],
  );
});

// --- Class 2 is "less raw", not "safe" (ADR-0019 §2) --------------------------

Deno.test("special-category labels are sensitive metadata and never hit the analytics lane", () => {
  for (const c of ["medical", "biometric", "genetic", "caste"]) {
    assert(isSensitiveMetadata(c), `${c} must be sensitive`);
    assertEquals(mayEmitToAnalytics(c), false, `${c} must never reach analytics (D15)`);
  }
});

Deno.test("ordinary categories may be emitted to analytics", () => {
  assertEquals(isSensitiveMetadata("invoice"), false);
  assert(mayEmitToAnalytics("invoice"));
});

// --- Approved primitives (no home-rolled crypto) ------------------------------

Deno.test("the crypto suite is the D7-approved primitive set", () => {
  assertEquals(CRYPTO_SUITE.aead, "chacha20-poly1305");
  assertEquals(CRYPTO_SUITE.kdf, "hkdf-sha256");
  assertEquals(CRYPTO_SUITE.keyAgreement, "x25519");
  assertEquals(CRYPTO_SUITE.passphraseKdf, "argon2id");
  // The wrap algorithm string is persisted with every wrapped key: it must be stable.
  assertEquals(CRYPTO_SUITE.wrapAlgorithm, "x25519-hkdf-sha256-chacha20poly1305");
});

// --- Ceremony surface ---------------------------------------------------------

Deno.test("every ceremony RPC in the contract exists by name", () => {
  const expected = [
    "enroll_device_key",
    "create_workspace_key",
    "grant_workspace_key_access",
    "revoke_device_key",
    "rotate_workspace_key",
    "register_subject_key",
    "register_document_key",
    "shred_subject_key",
    "set_workspace_privacy_policy",
  ].sort();
  assertEquals(Object.values(KEY_CEREMONY_RPC).sort(), expected);
});

// --- Event catalog: key ceremonies must be registered and correctly laned -----

Deno.test("all key-ceremony events are in the catalog", () => {
  for (
    const t of [
      "key.device_enrolled",
      "key.device_revoked",
      "key.workspace_created",
      "key.workspace_rotated",
      "key.access_granted",
      "key.access_revoked",
      "key.escrow_deposited",
      "key.subject_shredded",
      "key.document_registered",
      "privacy_policy.changed",
    ]
  ) {
    assert(isKnownEventType(t), `${t} missing from the Event Catalog`);
  }
});

Deno.test("erasure, escrow, rotation and policy changes are AUDIT-lane events", () => {
  // These are the compliance-critical facts an auditor must be able to prove
  // after a subject has been erased (ADR-0019 §6 / A4).
  assertEquals(laneFor("key.subject_shredded"), "audit");
  assertEquals(laneFor("key.escrow_deposited"), "audit");
  assertEquals(laneFor("key.workspace_rotated"), "audit");
  assertEquals(laneFor("key.device_revoked"), "audit");
  assertEquals(laneFor("privacy_policy.changed"), "audit");
});

Deno.test("catalog has no duplicate types after the S0.5 extension", () => {
  const types = EVENT_CATALOG_V1.map((e) => e.type);
  assertEquals(types.length, new Set(types).size);
});
