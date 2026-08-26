import { assert, assertEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import {
  type AuthFactor,
  canEnrollBiometric,
  canRevokeFactor,
  IDENTITY_RPC,
  isClonedAuthenticator,
  reauthRequired,
  REMOTE_WIPE_DESTROYS_KEYS_NOT_FILES,
  SENSITIVE_ACTIONS,
} from "../../packages/platform/identity/index.ts";
import { isKnownEventType, laneFor } from "../../packages/platform/events/catalog.ts";

const otp: AuthFactor = { id: "f1", kind: "otp_phone", status: "active" };
const bio: AuthFactor = { id: "f2", kind: "biometric", status: "active", deviceKeyId: "d1" };
const passkey: AuthFactor = { id: "f3", kind: "passkey", status: "active", signCount: 9 };

Deno.test("SF-2 — a biometric needs a non-biometric fallback before it can exist", () => {
  assert(!canEnrollBiometric([]), "a biometric-only account must be impossible");
  assert(!canEnrollBiometric([bio]), "a biometric cannot back another biometric");
  assert(canEnrollBiometric([otp]));
});

Deno.test("SF-1 — the last factor can never be removed", () => {
  assertEquals(canRevokeFactor([otp], "f1"), { allowed: false, reason: "sf1_last_factor" });
});

Deno.test("SF-2 on removal — you cannot strand a biometric with nothing behind it", () => {
  const r = canRevokeFactor([otp, bio], "f1");
  assertEquals(r, { allowed: false, reason: "sf2_would_strand_biometric" });
  // ...but with a second fallback present, it is fine.
  assertEquals(canRevokeFactor([otp, passkey, bio], "f1"), { allowed: true });
  // And the biometric itself always goes freely — removing it strands nobody.
  assertEquals(canRevokeFactor([otp, bio], "f2"), { allowed: true });
});

Deno.test("a passkey signature counter that does not ADVANCE means a clone", () => {
  assert(!isClonedAuthenticator(5, 9), "a legitimate advance");
  assert(isClonedAuthenticator(9, 7), "counter went backwards => cloned");
  assert(isClonedAuthenticator(9, 9), "counter did not move => replay");
  assert(!isClonedAuthenticator(0, 0), "authenticators that do not count are not clones");
});

Deno.test("AAL2 expires — a step-up that lasts forever is not a step-up", () => {
  const now = new Date("2031-01-01T12:00:00Z");
  assert(reauthRequired("aal1", null, now));
  assert(reauthRequired("aal2", null, now), "aal2 with no expiry must not be trusted");
  assert(reauthRequired("aal2", new Date("2031-01-01T11:59:00Z"), now), "expired");
  assert(!reauthRequired("aal2", new Date("2031-01-01T12:04:00Z"), now), "still fresh");
});

Deno.test("the most destructive actions get the SHORTEST freshness window", () => {
  assert(SENSITIVE_ACTIONS.remote_wipe < SENSITIVE_ACTIONS.export_vault);
  assertEquals(SENSITIVE_ACTIONS.remote_wipe, 120);
  assertEquals(SENSITIVE_ACTIONS.erase_subject, 120, "erasure is irreversible");
});

Deno.test("remote wipe destroys KEYS, not files", () => {
  // An attacker holding the phone will simply not run the app. Deleting files is
  // a request; destroying the wrapped keys is a fact.
  assert(REMOTE_WIPE_DESTROYS_KEYS_NOT_FILES);
});

Deno.test("OTP minting and session liveness are service_role ceremonies", () => {
  // A client that could mint a challenge and read back the code would make the
  // OTP decorative; one that could assert liveness would make revocation advisory.
  assert(IDENTITY_RPC.issueOtp.startsWith("platform."));
  assert(IDENTITY_RPC.sessionIsLive.startsWith("platform."));
  assert(!IDENTITY_RPC.verifyOtp.startsWith("platform."), "verifying is a client action");
});

Deno.test("EVENT CATALOG LOCKSTEP — S1.1 events, with the security ones on AUDIT", () => {
  for (const t of ["identity.registered", "session.started", "membership.changed"]) {
    assert(isKnownEventType(t), `${t} missing from the catalog`);
  }
  // Every one of these is a thing an investigator needs after an incident.
  for (const t of ["identity.factor_cloned", "otp.locked_out", "session.revoked",
                   "device.wipe_ordered", "session.reauthenticated"] as const) {
    assertEquals(laneFor(t), "audit", `${t} must be on the audit lane`);
  }
});

Deno.test("B2 never imports A1 — the frozen boundary, asserted", async () => {
  const src = await Deno.readTextFile(
    new URL("../../packages/platform/identity/index.ts", import.meta.url),
  );
  assert(
    !/from\s+["'][^"']*capabilities/.test(src),
    "Identity (B2) must not import the Capability engine (A1). Membership facts travel as EVENTS.",
  );
});
