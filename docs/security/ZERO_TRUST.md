# Zero Trust Architecture

**Date:** 2026-07-08  
**Sources:** Restructured from original architecture and security design drafts.

---

## Current Implementation

```
Every request → Auth Middleware → Tenant Resolution → RLS → Action
```

- **Authentication:** Supabase JWT, validated on every request.
- **Tenant resolution:** Always from authenticated profile, never from request body.
- **RLS:** Database-layer enforcement of tenant and role boundaries.
- **Session management:** 60-second grace period on app backgrounding, then biometric re-auth.
- **Geo-fencing:** India-only access enforced via IP country detection.

---

## Phase 1 Hardening (Current Sprint Target)

1. All edge functions must use the shared `_shared/auth.ts` middleware.
2. No edge function accepts tenant_id from request body for protected operations.
3. Failed RLS denials are logged as `compliance_events` with `level: security`.
4. OTP-protected actions rate-limited: 3 attempts, 10-minute lockout.

---

## Vision 2031 — Strict Zero-Trust (Future)

These are planned for enterprise-tier deployments. Not in Phase 0-2 scope.

### Immediate Session Lock

**Current:** 60-second grace period when app backgrounds.  
**Future:** Immediate lock. App suspension triggers session suspension. Resuming requires instant biometric re-auth. Matches banking-app security behavior.

### Strict Network Whitelisting

**Current:** India-only geo-fencing.  
**Future:** Admin specifies exact office router IP. Mobile app verifies external IP before showing vault data. Any off-network access is denied at the data layer — not just the UI.

### Planned Zero-Trust Enhancements

- Device posture checking (rooted device detection already seeded)
- Certificate pinning for production builds
- Ephemeral session tokens (short-lived, non-refreshable in high-security mode)
- Hardware attestation for Android Key Attestation

---

## What Zero Trust Means for Development

```
When writing any new edge function:
  □ Never trust the request body to identify the tenant
  □ Always validate the JWT
  □ Always resolve tenant context from the profile table
  □ Log auth failures as security events
  □ Rate-limit public endpoints before they reach business logic
```

---

## Related Documents

- [SECURITY_ARCHITECTURE.md](SECURITY_ARCHITECTURE.md) — full security model
- [ADR-0009](../adr/ADR-0009-minimum-pii-architecture.md) — minimum PII principle
