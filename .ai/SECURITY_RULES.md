# Security Rules

Security and privacy checklist for every change in this repository.

---

## Zero Trust — Always

```
Every request is untrusted until verified.

1. Validate the JWT — requireAuth() in every protected Edge Function.
2. Resolve tenant from profile — never from request body.
3. Enforce RLS — Postgres is the second line of defense.
4. Log failures — every auth failure is a security event.
```

---

## Least Privilege

```
□ Edge Functions use ANON key when possible. SERVICE ROLE only when RLS bypass is explicitly justified.
□ Supabase service role key is never accessible to client code.
□ R2 credentials are only in Supabase environment secrets.
□ Mobile app never has server-side secrets.
□ Staff can only access their own uploads (RLS enforced).
□ CA can see client summaries but not raw documents (RLS enforced).
```

---

## Encryption

```
□ Document content: encrypted client-side with ChaCha20-Poly1305 before upload.
□ Encryption keys: stored in Android Keystore / iOS Keychain via FlutterSecureStorage.
□ File DEK: derived via HKDF on every access — never stored.
□ Data in transit: TLS 1.3 minimum.
□ Presigned URLs: short TTL (15 min upload, 30 sec download).
□ No symmetric keys in mobile app source code.
```

---

## Key Management

```
□ Master key: one per tenant, stored in hardware-backed keystore.
□ DEK: derived per-file, never persisted independently.
□ Rotation: master key rotation must re-encrypt all existing DEKs.
□ Deletion: when tenant deleted, master key deleted — data becomes inaccessible.
```

---

## Row-Level Security (RLS)

```
□ Every new table has RLS enabled before first data write.
□ RLS policies are tested in Audit-Test suite.
□ Cross-tenant access is provably impossible at the DB level.
□ Super admin access is tracked and audit-logged.
□ New RLS policies tested for: own tenant, wrong tenant, unauthenticated.
```

---

## Tenant Isolation

```
□ tenant_id on every tenant-scoped query.
□ Tenant resolution always from authenticated profile.
□ CA access to client data: logged, time-limited, and explicitly authorized.
□ No tenant can enumerate or detect other tenants.
```

---

## Audit Logging

```
□ All data access events logged to compliance_events.
□ All consent actions logged with hash chain.
□ All security events (auth failures, RLS denials) logged immediately.
□ Audit logs are append-only — no UPDATE or DELETE.
□ Hash chain enables tamper detection on consent records.
```

---

## Tamper Detection

```
□ File hash (SHA-256) stored at upload time.
□ Consent log hash chain is server-authoritative (Postgres trigger).
□ Evidence bundle hash stored at generation time.
□ Deletion certificate hash proves erasure occurred.
```

---

## Data Minimization (OWASP A02)

```
□ Never store document content in the database.
□ Aadhaar/PAN numbers: document type label only.
□ Phone numbers: SHA-256 hash in audit logs. Raw only where WhatsApp delivery requires it.
□ IP addresses: security audit only. Purged after 90 days.
□ Names: only where legally required (rights/grievance intake).
```

---

## Secure Upload

```
□ Presigned URL generated server-side by authenticated Edge Function.
□ Upload URL is tenant-scoped (tenant_id in the S3 key path).
□ Upload URL expires in 15 minutes.
□ Client uploads only the encrypted blob — never plaintext.
□ Upload URL is single-use where possible.
```

---

## Secure Sharing

```
□ Link token is UUID (not guessable).
□ Expiry enforced server-side on every access — not just at creation.
□ Max-view counter enforced server-side in DB — not cookie.
□ OTP required for sensitive document access.
□ OTP brute force: 3 attempts, 10-minute lockout.
□ All link accesses logged to compliance_events.
```

---

## OWASP Top 10 Considerations

| OWASP Category | Our Mitigation |
|---|---|
| A01 Broken Access Control | RLS + JWT + tenant resolution from profile |
| A02 Cryptographic Failures | ChaCha20-Poly1305 + HKDF + hardware keystore |
| A03 Injection | Parameterized queries via Supabase client |
| A04 Insecure Design | Privacy by design checklist in SECURITY_ARCHITECTURE.md |
| A05 Security Misconfiguration | Supabase environment secrets, no .env committed |
| A06 Vulnerable Components | Regular dependency updates, Supabase managed infra |
| A07 Auth Failures | requireAuth() middleware, rate limiting, lockouts |
| A08 Software Integrity | Hash chain on consent, bundle hashes |
| A09 Logging/Monitoring | Structured logs, security events, compliance_events |
| A10 SSRF | Edge Functions validate all external URL targets |

---

## DPDP Privacy Principles

1. **Data minimization:** Collect and store only what is necessary.
2. **Purpose limitation:** Do not use data for purposes beyond those consented to.
3. **Retention limitation:** Delete data after the defined retention period.
4. **Accuracy:** Provide mechanisms to correct inaccurate data.
5. **Security:** Appropriate technical and organizational measures.
6. **Accountability:** Evidence of compliance is generated automatically.
7. **Rights facilitation:** Rights requests are handled within statutory timeframes.
