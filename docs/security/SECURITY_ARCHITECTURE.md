# Security Architecture

**Source:** Restructured from original architecture and security design drafts.  
**Date:** 2026-07-08

---

## Zero-Trust Model

Every request is untrusted until verified.

```
Request → Auth Middleware → Tenant Resolution → RLS → Action
```

1. **Auth Middleware:** Validate Supabase JWT. Extract `user_id`, `role`.
2. **Tenant Resolution:** Load profile → get `tenant_id`. Never trust `tenant_id` from request body for protected operations.
3. **RLS:** Postgres enforces tenant isolation at the data layer as the second line of defense.
4. **Action:** Business logic executes only after both auth and RLS pass.

---

## Minimum-PII Storage Rules

See [ADR-0009](../adr/ADR-0009-minimum-pii-architecture.md) for the full decision.

| Data | Storage Rule |
|---|---|
| Phone numbers | `SHA-256(phone + per_tenant_salt)` — raw only in consent_artifacts |
| Email | Only in rights_requests and grievances. Hashed in audit logs. |
| Document content | Never in DB. Only encrypted blob in R2. |
| Names | Not required. Only in rights/grievance intake where legally required. |
| Device ID | Anonymous token. Not real device ID. |
| IP Address | Audit logs only. Purge after 90 days. |
| Aadhaar/PAN | Document type label only. Number never stored. |

---

## Encryption Key Architecture

```
Mobile (per tenant):
  Master Key → Android Keystore / iOS Keychain via FlutterSecureStorage. Never sent to server.
  File DEK   → HKDF(master_key, file_nonce, 'kavach-file-encryption'). Never stored. Derived on demand.
  Consent signing key → Ed25519 keypair. Public key in tenant record. Private key in FlutterSecureStorage.

Server-side:
  R2 credentials → Supabase environment secrets only.
  Presigned URLs → Generated server-side. Upload TTL: 15 min. Download TTL: 30 sec.
  Webhook secrets → Stored hashed. Used for HMAC-SHA256 signing.
```

---

## Chain of Custody Model

Every document action creates an immutable chain.

```
Document uploaded       → Hash(document) in pii_inventory.file_hash_sha256
Consent granted         → consent_log hash_chain (SHA-256 linked)
Evidence bundle created → SHA-256 of full bundle in evidence_bundles.bundle_hash
Erasure completed       → deletion_certificate with hash of erased record
```

---

## Public Portal Security

| Risk | Mitigation |
|---|---|
| Spam submissions | Rate limit: 5 requests/IP/10 min |
| OTP brute force | 3 attempts max. 10-minute lockout. |
| CSRF | SameSite cookie. CORS restricted to kavach.app. |
| PII at intake | Minimal required fields. Phone optional. |

---

## Security Events to Log

All emitted as `compliance_events` with `level: security`:

```
auth.login_success / auth.login_failure
auth.session_expired / auth.biometric_challenge / auth.biometric_failure
document.access_attempt_blocked / document.screenshot_attempt
link.access_expired / link.max_views_exceeded
rls.policy_denial
otp.failed_attempt / otp.lockout_triggered
rate_limit.triggered
```

---

## Privacy by Design Checklist

For every new feature, verify:

```
□ Does this feature require storing personal data?
  → If yes: is it absolutely necessary?
  → If yes: is it the minimum required?

□ Is the data hashed, tokenized, or anonymized where possible?
□ Is the data encrypted at rest?
□ Is the data encrypted in transit?
□ Does the data have a defined retention period?
□ Will the data be included in erasure requests?
□ Does this feature create a new audit event?
□ Is the feature accessible to all tenants, or just the relevant one?
□ Does this feature affect the compliance score?
□ Is the feature's data minimization approach documented?
```

---

## Related Documents

- [ZERO_TRUST.md](ZERO_TRUST.md)
- [ADR-0003](../adr/ADR-0003-server-side-consent-hash-chain.md) — server-side consent integrity
- [ADR-0009](../adr/ADR-0009-minimum-pii-architecture.md) — minimum PII architecture
