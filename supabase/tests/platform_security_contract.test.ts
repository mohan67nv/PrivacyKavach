import { assert, assertEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import { verifyWebhookSignature } from "../functions/_shared/webhook_hmac.ts";
import { PostgresRateLimiter } from "../functions/_shared/rate_limiter.ts";

const encoder = new TextEncoder();

async function signature(secret: string, body: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const digest = await crypto.subtle.sign("HMAC", key, encoder.encode(body));
  const hex = Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return `sha256=${hex}`;
}

Deno.test("webhook HMAC accepts exact signed bytes", async () => {
  const secret = "synthetic-test-secret";
  const body = '{"event":"consent.granted","id":"evt_test"}';
  const req = new Request("https://example.test/webhook", {
    method: "POST",
    headers: { "x-hub-signature-256": await signature(secret, body) },
    body,
  });
  const result = await verifyWebhookSignature(req, secret);
  assert(result.valid);
  assertEquals(result.rawBody, body);
});

Deno.test("webhook HMAC rejects missing, wrong, and altered signatures", async () => {
  const secret = "synthetic-test-secret";
  const body = '{"event":"consent.granted"}';
  const missing = await verifyWebhookSignature(new Request("https://example.test", { method: "POST", body }), secret);
  assertEquals(missing.valid, false);

  const wrong = await verifyWebhookSignature(new Request("https://example.test", {
    method: "POST",
    headers: { "x-hub-signature-256": await signature("wrong-secret", body) },
    body,
  }), secret);
  assertEquals(wrong.valid, false);

  const altered = await verifyWebhookSignature(new Request("https://example.test", {
    method: "POST",
    headers: { "x-hub-signature-256": await signature(secret, body) },
    body: `${body} `,
  }), secret);
  assertEquals(altered.valid, false);
});

Deno.test("Postgres rate limiter fails closed on RPC errors and exceptions", async () => {
  const logs: string[] = [];
  const logger = {
    error: (message: string) => logs.push(message),
    warn: (message: string) => logs.push(message),
  };

  const rpcErrorClient = { rpc: async () => ({ data: null, error: new Error("synthetic failure") }) };
  const limiterOnError = new PostgresRateLimiter(rpcErrorClient as never, logger as never);
  assertEquals(await limiterOnError.checkLimit("127.0.0.1", "test", 1, 60), false);

  const throwingClient = { rpc: async () => { throw new Error("synthetic exception"); } };
  const limiterOnException = new PostgresRateLimiter(throwingClient as never, logger as never);
  assertEquals(await limiterOnException.checkLimit("127.0.0.1", "test", 1, 60), false);
  assert(logs.some((message) => message.includes("failing closed")));
});
