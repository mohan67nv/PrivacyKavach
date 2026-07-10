// Shared helpers used across load-test scenarios.

// Real DPDP purpose codes seeded in the base schema (purpose_catalog,
// 001_initial_schema.sql) -- used instead of an invented code so
// sdk-create-consent-request's real "validate against purpose_catalog"
// check (supabase/functions/sdk-create-consent-request/index.ts) passes
// under load instead of every request failing at that check.
export const PURPOSE_CODES = ['MARKETING', 'KYC_VERIFICATION', 'ONBOARDING'];

export function randomPurposeCode() {
  return PURPOSE_CODES[Math.floor(Math.random() * PURPOSE_CODES.length)];
}

// 10-digit Indian mobile numbers starting 6-9, matching the
// /^\d{10}$/ validation every phone-accepting endpoint in this codebase
// uses. A fixed prefix (default '9') keeps generated numbers visually
// distinguishable from real data when reviewing logs/DB rows afterward.
export function randomPhone(prefix) {
  const p = (prefix || '9').toString().slice(0, 1);
  let rest = '';
  for (let i = 0; i < 9; i++) {
    rest += Math.floor(Math.random() * 10);
  }
  return `${p}${rest}`;
}

export function randomEmail() {
  return `loadtest-${Date.now()}-${Math.floor(Math.random() * 100000)}@example.invalid`;
}

// RFC-4122-ish v4 UUID, good enough for load-test payloads that need a
// plausible-looking id (not for anything requiring real uniqueness
// guarantees against a live keyspace).
export function randomUuid() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function jsonHeaders(extra) {
  return Object.assign({ 'Content-Type': 'application/json' }, extra || {});
}
