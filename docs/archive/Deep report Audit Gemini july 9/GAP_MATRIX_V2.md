# PrivacyKavach 2031 Vision — Gap Matrix V2

Date: 2026-07-09
Purpose: Version 2 of the Gap Matrix, strictly measuring the current implementation against the final 2031 vision (Zero-Trust, Zero-Debt, Decentralized, and Cryptographically secure).

---

## How to Read This Matrix

**Current Status:**
- ✅ Production Ready — works reliably, zero technical debt.
- 🟡 Partial — exists but mocked, thin, or incomplete.
- 🔄 Needs Redesign — wrong approach (violates principles), must be reworked.
- ❌ Missing — not yet built.
- 🚫 Banned — explicitly forbidden by architecture.

---

## 1. Zero-Trust & Identity

| Component | Current | Target 2031 | Priority | Sprint Ref |
|---|---|---|---|---|
| Tenant schema (Multi-tenant, RBAC) | ✅ | Fine-grained RBAC enforced across DB | P0 | Sprint 10 |
| Edge function Auth Middleware | ✅ | Shared auth library validating JWTs | P1 | Sprint 11 |
| Client-Side Tenant IDs | ✅ | Removed. Server infers from JWT strictly. | P0 | Sprint 14 |
| Third-Party Telemetry SDKs | 🔄 | `firebase_core`, `sentry_flutter` must be removed to guarantee Zero-Trust. | P0 | Sprint 15 (New) |
| Kavach Telemetry Service | ❌ | In-house crash reporting to Supabase | P1 | Sprint 15 (New) |

---

## 2. Discovery & Connectors

| Component | Current | Target 2031 | Priority | Sprint Ref |
|---|---|---|---|---|
| C++ inotify native scanner | ✅ | Operational, battery & wifi gated | P1 | Sprint 11 |
| Cloud Object Connectors (S3, Drive) | ✅ | OAuth and Presigned URL based | P2 | Sprint 12 |
| Enterprise DB Connector (Postgres) | 🟡 | Edge function mocked. Needs real JDBC or On-Prem relay. | P3 | Sprint 14 |
| Email Inbox Connector (IMAP) | 🟡 | Edge function mocked. Needs real IMAP integration. | P3 | Sprint 14 |
| Kavach On-Premise Relay Agent | ❌ | Dockerized local scanner for Enterprise Intranets | P2 | Sprint 16 (New) |

---

## 3. Cryptography & Vault

| Component | Current | Target 2031 | Priority | Sprint Ref |
|---|---|---|---|---|
| Client-Side Encryption (AES-GCM) | ✅ | Encryption runs before network transit | P0 | Sprint 10 |
| Secure Memory Viewer | 🟡 | Decrypt-in-RAM exists but needs native-level hardening | P1 | Sprint 12 |
| Right to be Forgotten (Automated) | ❌ | Autonomous cross-connector deletion upon consent revocation | P2 | Sprint 16 (New) |

---

## 4. Consent & Audit Ledger

| Component | Current | Target 2031 | Priority | Sprint Ref |
|---|---|---|---|---|
| WhatsApp Consent Bot | ✅ | Multilingual, OTP backed | P0 | Sprint 12 |
| Immutable Audit Ledger | ✅ | `audit_logs` append-only RLS | P0 | Sprint 11 |
| W3C Verifiable Credentials (DID) | ❌ | Consent artifacts issued as DIDs to principals | P3 | Sprint 17 (New) |

---

## 5. Intelligence (AI)

| Component | Current | Target 2031 | Priority | Sprint Ref |
|---|---|---|---|---|
| Deterministic Rules Engine | ✅ | DPDP logic in Postgres | P2 | Sprint 13 |
| Surety AI (Explainability) | ✅ | LLM grounded in rules, no hallucinations | P3 | Sprint 14 |
| On-Device Classification (TFLite) | ✅ | Offline ML scanning on Mobile | P1 | Sprint 11 |
| Cloud Generic LLMs (ChatGPT) | 🚫 | Forbidden for compliance judgements | — | — |

---

## Summary of V2 Deficits

The primary hurdles to reaching the 2031 state are **Zero-Trust Violations** (Firebase/Sentry inclusion) and **Mocked Enterprise Integrations**. The next sprints must prioritize ripping out third-party SDKs and building the On-Premise Relay for deep enterprise integration.
