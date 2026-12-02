// Extracts the bare 10-digit Indian national mobile number from whatever
// shape a caller typed it in (raw 10-digit, +91-prefixed, 91-prefixed
// without +, or a leading-0 11-digit landline-style entry).
//
// The bug this replaces: several call sites used to check
// `formattedPhone.startsWith('91')` to decide whether a country code was
// already present. That is a false-positive trap -- a huge fraction of
// real Indian mobile numbers are plain 10-digit numbers that *themselves*
// start with the digits "91" (e.g. 9113087214), with no country code at
// all. For those numbers the old check silently skipped prepending the
// real "91" code, sending a bare 10-digit string to 2Factor (which needs
// 12-15 digits) and producing "Invalid SMS destination" -- indistinguishable
// from every other provider failure without reading server logs.
//
// This function is length-driven instead of prefix-guessing, matching the
// already-correct pattern in generate-upload-link/index.ts.
export function extractIndianNationalNumber(input: string): string | null {
  const digits = input.replace(/\D/g, "");

  let national: string | null = null;
  if (digits.length === 10) {
    national = digits;
  } else if (digits.length === 12 && digits.startsWith("91")) {
    national = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    national = digits.slice(1);
  }

  if (!national || !/^[6-9]\d{9}$/.test(national)) return null;
  return national;
}
