import { assert, assertEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import {
  canAccept,
  canCancel,
  canResend,
  DEFAULT_EXPIRY_DAYS,
  INVITATION_CHANNELS,
  INVITATION_RPC,
  INVITATION_STATE_MACHINE,
  isResendAllowed,
  requiresContact,
} from "../../packages/platform/invitations/index.ts";

Deno.test("invitation channels contain exactly 6 entries matching B5 contract", () => {
  assertEquals(INVITATION_CHANNELS.length, 6);
  const ids = INVITATION_CHANNELS.map((c) => c.id);
  assertEquals(ids.length, new Set(ids).size, "duplicate channel ids");
  assert(ids.includes("email"));
  assert(ids.includes("sms"));
  assert(ids.includes("whatsapp"));
  assert(ids.includes("qr"));
  assert(ids.includes("link"));
  assert(ids.includes("csv"));
});

Deno.test("contact-required channels have a contactKind", () => {
  for (const ch of INVITATION_CHANNELS) {
    if (ch.requiresContact) {
      assert(ch.contactKind !== null, `${ch.id} requires contact but has no contactKind`);
    } else {
      assertEquals(ch.contactKind, null, `${ch.id} does not require contact but has contactKind`);
    }
  }
});

Deno.test("state machine: only sent/viewed can be accepted", () => {
  assert(canAccept("sent"));
  assert(canAccept("viewed"));
  assert(!canAccept("accepted"));
  assert(!canAccept("cancelled"));
  assert(!canAccept("expired"));
  assert(!canAccept("revoked"));
});

Deno.test("state machine: only sent/viewed can be cancelled", () => {
  assert(canCancel("sent"));
  assert(canCancel("viewed"));
  assert(!canCancel("accepted"));
  assert(!canCancel("cancelled"));
  assert(!canCancel("expired"));
});

Deno.test("state machine: only sent can be resent", () => {
  assert(canResend("sent"));
  assert(!canResend("viewed"));
  assert(!canResend("accepted"));
  assert(!canResend("cancelled"));
});

Deno.test("resend limits match channel constraints", () => {
  // Email allows 3 resends
  assert(isResendAllowed("email", 0));
  assert(isResendAllowed("email", 2));
  assert(!isResendAllowed("email", 3));
  // SMS allows 2
  assert(isResendAllowed("sms", 1));
  assert(!isResendAllowed("sms", 2));
  // QR allows 0
  assert(!isResendAllowed("qr", 0));
  // Link allows 0
  assert(!isResendAllowed("link", 0));
});

Deno.test("requiresContact identifies correct channels", () => {
  assert(requiresContact("email"));
  assert(requiresContact("sms"));
  assert(requiresContact("whatsapp"));
  assert(requiresContact("csv"));
  assert(!requiresContact("qr"));
  assert(!requiresContact("link"));
});

Deno.test("state machine transitions are consistent", () => {
  // 'accepted' can only go to 'revoked'
  assertEquals(INVITATION_STATE_MACHINE.accepted, ["revoked"]);
  // Terminal states have no outgoing transitions
  assertEquals(INVITATION_STATE_MACHINE.cancelled.length, 0);
  assertEquals(INVITATION_STATE_MACHINE.expired.length, 0);
  assertEquals(INVITATION_STATE_MACHINE.revoked.length, 0);
});

Deno.test("default expiry is 7 days", () => {
  assertEquals(DEFAULT_EXPIRY_DAYS, 7);
});

Deno.test("INVITATION_RPC lists all 7 endpoints", () => {
  const endpoints = Object.values(INVITATION_RPC);
  assertEquals(endpoints.length, 7);
  assertEquals(endpoints.length, new Set(endpoints).size, "duplicate RPC names");
  assert(endpoints.includes("create_invitation"));
  assert(endpoints.includes("accept_invitation"));
  assert(endpoints.includes("view_invitation"));
  assert(endpoints.includes("resend_invitation"));
  assert(endpoints.includes("cancel_invitation"));
  assert(endpoints.includes("expire_stale_invitations"));
});
