import {
  assertEquals,
  assertRejects,
  assertThrows,
} from "https://deno.land/std@0.192.0/testing/asserts.ts";
import {
  buildTwoFactorSmsUrl,
  generateNumericOtp,
  sendTwoFactorSms,
} from "../functions/_shared/twofactor_sms.ts";

Deno.test("custom 2Factor URL is explicitly SMS and never AUTOGEN or voice", () => {
  const url = buildTwoFactorSmsUrl({
    apiKey: "key",
    phone: "919876543210",
    otp: "123456",
    template: "OTP1",
  });
  assertEquals(
    url,
    "https://2factor.in/API/V1/key/SMS/919876543210/123456/OTP1",
  );
  assertEquals(url.includes("AUTOGEN"), false);
  assertEquals(url.toLowerCase().includes("voice"), false);
});

Deno.test("OTP generator always creates six numeric digits", () => {
  for (let index = 0; index < 100; index += 1) {
    const otp = generateNumericOtp();
    assertEquals(/^\d{6}$/.test(otp), true);
  }
});

Deno.test("SMS URL rejects malformed destination and template", () => {
  assertThrows(() =>
    buildTwoFactorSmsUrl({
      apiKey: "key",
      phone: "98765",
      otp: "123456",
      template: "OTP1",
    })
  );
  assertThrows(() =>
    buildTwoFactorSmsUrl({
      apiKey: "key",
      phone: "919876543210",
      otp: "123456",
      template: "",
    })
  );
});

Deno.test("provider failures do not expose or accept a session", async () => {
  await assertRejects(() =>
    sendTwoFactorSms({
      apiKey: "key",
      phone: "919876543210",
      template: "OTP1",
      fetcher: () =>
        Promise.resolve(
          new Response(
            JSON.stringify({ Status: "Error", Details: "rejected" }),
            { status: 400 },
          ),
        ),
    })
  );
});
