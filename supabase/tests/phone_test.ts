import { assertEquals } from "https://deno.land/std@0.192.0/testing/asserts.ts";
import { extractIndianNationalNumber } from "../functions/_shared/phone.ts";

Deno.test("accepts a plain 10-digit number, including ones starting with 91", () => {
  // The regression case: a real 10-digit mobile number that happens to
  // start with the digits "91" -- must NOT be mistaken for one that
  // already carries a country code.
  assertEquals(extractIndianNationalNumber("9113087214"), "9113087214");
  assertEquals(extractIndianNationalNumber("9876543210"), "9876543210");
});

Deno.test("strips a genuine +91/91 country code", () => {
  assertEquals(extractIndianNationalNumber("+919876543210"), "9876543210");
  assertEquals(extractIndianNationalNumber("919876543210"), "9876543210");
  assertEquals(extractIndianNationalNumber("+91 98765 43210"), "9876543210");
});

Deno.test("strips a leading 0 (11-digit landline-style entry)", () => {
  assertEquals(extractIndianNationalNumber("09876543210"), "9876543210");
});

Deno.test("rejects numbers outside the valid Indian mobile range", () => {
  assertEquals(extractIndianNationalNumber("1234567890"), null); // doesn't start 6-9
  assertEquals(extractIndianNationalNumber("12345"), null); // too short
  assertEquals(extractIndianNationalNumber("91123456789012"), null); // too long
});
