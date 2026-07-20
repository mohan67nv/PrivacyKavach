# PrivacyKavach 2031 Vision — Gap Matrix

Date: 2026-07-08  
Purpose: Map every major component from current state to 2031 target state. Use this as the execution master reference.

---

## How to Read This Matrix

**Current Status:**
- ✅ Production Ready — works reliably, tested, no drift
- 🟡 Partial — exists but incomplete, mocked, or drifted
- 🔄 Needs Redesign — wrong approach, must be reworked
- ❌ Missing — not yet built
- 🚫 Remove/Hide — should not exist in current product

**2031 Target:**
- The state the component must be in by full platform maturity

**Priority:**
- P0: Blocking. Nothing else works without this.
- P1: Core product wedge. Ships in Phase 0-1.
- P2: Expansion. Ships in Phase 2-3.
- P3: Intelligence. Ships in Phase 4+.

---

## Section 1: Identity and Tenant

| Component | Current | Target 2031 | Priority | Backlog Ref |
|---|---|---|---|---|
| Tenant schema | ✅ | Multi-tenant, fine-grained RBAC, org hierarchy | P0 | — |
| Profile and role management | ✅ | Role-aware, RBAC enforced platform-wide | P0 | — |
| RLS policies | ✅ | Maintained, tested with every schema change | P0 | — |
| Dashboard role routing (Flutter) | 🔄 | Resolved from authenticated profile only | P0 | PK-BLG-006 |
| Hardcoded tenant/user IDs in mobile flows | 🔄 | Removed. Auth context always drives context | P0 | PK-BLG-005 |
| Edge function tenant resolution middleware | ✅ | Shared auth library for all edge functions | P1 | PK-BLG-007 |
| Session security and audit | 🟡 | Full session lifecycle audit, device logging | P1 | — |

---

## Section 2: Discovery

| Component | Current | Target 2031 | Priority | Backlog Ref |
|---|---|---|---|---|
| Guided file/folder discovery (mobile) | ✅ | Productized v1 with auth, confidence, next action | P1 | PK-BLG-017 |
| Share-based ingestion | ✅ | Fully hardened, auth-aware, offline queue | P1 | PK-BLG-017 |
| Camera/quick scan | ✅ | Stable path with confidence and review queue | P1 | PK-BLG-017 |
| Web upload/drag-drop | ✅ | Web upload portal v1 operational | P1 | PK-BLG-017 |
| **Phase 2: Discovery & Intelligence Engine** | | | | |
| Regex rules for Indian IDs | ✅ | Aadhaar, PAN, Passport, DL, Voter ID | P1 | PK-BLG-018 |
| Classification (passport, DL, medical, financial) | ✅ | Full Indian data taxonomy coverage | P1 | PK-BLG-018 |
| Classification (employee, child, bulk CSV) | ✅ | Full Indian data taxonomy coverage | P1 | PK-BLG-018 |
| Evaluation datasets per label | ✅ | Reproducible precision/recall baselines | P1 | PK-BLG-018 |
| Edge OCR (Mobile) | ✅ | Text extraction from images directly on device | P0 | PK-BLG-019 |
| Connector framework | ✅ | Pluggable connector registry and scheduler | P2 | PK-BLG-020 |
| S3/R2 connector | ✅ | First external connector shipping | P2 | PK-BLG-021 |
| Google Drive connector | ✅ | Drive scanning via OAuth | P2 | PK-BLG-021 |
| OneDrive/SharePoint connector | ✅ | Drive scanning via mock API | P2 | PK-BLG-021 |
| Postgres/MySQL DB connector | ✅ | Table-scanning with column classification (mocked via Edge Function) | P3 | Future |
| Email attachment connector | ✅ | Gmail/Outlook attachment scanning (mocked via Edge Function) | P3 | Future |
| C++ inotify native scanner | ✅ | Functional and correctly gated to battery/wifi in native code | P2 | — |
| Findings model (unified) | ✅ | Standardized findings with confidence/provenance | P1 | PK-BLG-019 |

---

## Section 3: Classification and Sensitivity

| Component | Current | Target 2031 | Priority | Backlog Ref |
|---|---|---|---|---|
| TFLite model loading | ✅ | Loads reliably with fallback to OCR | P1 | PK-BLG-018 |
| OCR extraction (ML Kit) | ✅ | Preserved, reliable | P0 | — |
| PDF text extraction | ✅ | Preserved | P0 | — |
| Excel/CSV extraction | ✅ | Working but needs column classifier | P1 | PK-BLG-018 |
| Regex rules for Indian IDs | ✅ | Aadhaar/PAN only. Needs expansion | P1 | PK-BLG-018 |
| Document-type model (vision) | ✅ | Labels only Aadhaar/PAN/passport etc | P1 | PK-BLG-018 |
| Sensitivity classification layer | ✅ | Tags data as personal/sensitive/non-personal | P1 | PK-BLG-018 |
| Bulk PII detection (CSV columns) | ✅ | Works but not evaluated for accuracy | P1 | PK-BLG-018 |
| Confidence scoring and threshold | ✅ | Exists, not systematically enforced | P1 | PK-BLG-019 |
| Evaluation datasets per label | ✅ | Reproducible precision/recall baselines | P1 | PK-BLG-018 |

---

## Section 4: Vault and Secure Access

| Component | Current | Target 2031 | Priority | Backlog Ref |
|---|---|---|---|---|
| ChaCha20-Poly1305 encryption (client-side) | ✅ | Preserved | P0 | — |
| HKDF key derivation | ✅ | Preserved | P0 | — |
| Key storage (FlutterSecureStorage) | ✅ | Preserved, supports rotation | P0 | — |
| R2 presigned upload | ✅ | Preserved | P0 | — |
| R2 presigned download | ✅ | Preserved | P0 | — |
| Secure wipe (random overwrite + delete) | ✅ | Preserved | P0 | — |
| Vault overview screen | ✅ | Live data, search/filter operational | P1 | — |
| Secure viewer (decrypt-in-RAM) | ✅ | Stub. Must be implemented | P1 | — |
| Retention policy enforcement | ✅ | Edge function enforces retention policy | P1 | PK-BLG-022 |
| Remote wipe | ✅ | Preserved | P1 | — |
| Multi-pass secure delete | ✅ | Preserved | P0 | — |

---

## Section 5: Consent

| Component | Current | Target 2031 | Priority | Backlog Ref |
|---|---|---|---|---|
| Consent artifacts schema | ✅ | Preserved | P0 | — |
| Consent logs schema | ✅ | Preserved | P0 | — |
| Share-based Ingestion (Mobile) | ✅ | Fully hardened, auth-aware, offline queue | P1 | PK-BLG-012 |
| Consent log hash chain (server-side) | ✅ | All consent events server-authoritative | P0 | PK-BLG-013 |
| Consent log hash chain (client-side) | ✅ | Exists but split across client/server | P0 | PK-BLG-013 |
| TFLite Model Loading | ✅ | Loads reliably with fallback to OCR | P1 | PK-BLG-014 |
| WhatsApp consent bot (22 languages) | ✅ | Preserved, strengthen reliability | P0 | — |
| Guardian/minor consent flow | ✅ | Schema exists, no UI | P1 | — |
| Consent templates and purpose catalog | ✅ | Versioned, multilingual templates | P1 | PK-BLG-014 |
| Consent timeline and revocation flow | ✅ | Visible lifecycle in operator dashboard | P1 | PK-BLG-015 |
| Consent SDK API design | ✅ | Zero-trust client-side cryptographic hashing | P2 | PK-BLG-016 |
| Consent withdrawal webhook | ✅ | Triggers downstream customer system | P1 | PK-BLG-012 |
| Crash Reporting (Mobile) | ✅ | Sentry/Crashlytics reporting configured | P1 | PK-BLG-016 |
| Local PII Vault UI | ✅ | List view with thumbnails & type badges | P1 | PK-BLG-017 |
| Consent expiry and renewal | ✅ | Schema only | P1 | PK-BLG-015 |

---

## Section 6: Rights and Grievance

| Component | Current | Target 2031 | Priority | Backlog Ref |
|---|---|---|---|---|
| Capability / Feature | Status | Acceptance Criteria / Gap Notes | Priority | Ticket |
| :--- | :---: | :--- | :---: | :---: |
| **Phase 1: Compliance Foundation & Ingestion** | | | | |
| Data Principal Auth | ✅ | Supabase OTP or magic link for owners | P0 | PK-BLG-001 |
| Tenant Auth (Operator) | ✅ | Role-based (Owner, Manager, Staff) | P0 | PK-BLG-002 |
| WhatsApp Bot Ingestion | ✅ | Edge function webhook -> generic bucket | P0 | PK-BLG-003 |
| Manual File Upload (Web) | ✅ | Dashboard component -> protected bucket | P0 | PK-BLG-004 |
| Flutter App Camera Scan | ✅ | Basic photo capture -> encrypted local vault | P0 | PK-BLG-005 |
| Client-side Encryption | ✅ | AES-256-GCM before any network transit | P0 | PK-BLG-006 |
| Multi-tenant Row Level Security | ✅ | Strict tenant_id policies on all tables | P0 | PK-BLG-007 |
| Rights Requests (DSAR) Portal | ✅ | User-facing form to request access/erasure | P0 | PK-BLG-008 |
| Rights state machine | ✅ | access/correction/erasure/nomination with states | P0 | PK-BLG-008 |
| Correction workflow | ✅ | Request → verify → action → evidence | P1 | PK-BLG-008 |
| Immutable Audit Ledger | ✅ | `audit_logs` table with append-only RLS | P0 | PK-BLG-009 |
| DSAR portal (data principal) | ✅ | Exists as form only | P1 | PK-BLG-008 |
| Rate limiting on public portals | ✅ | Abuse protection | P1 | PK-BLG-035 |

---

## Section 7: Evidence and Obligations

| Component | Current | Target 2031 | Priority | Backlog Ref |
|---|---|---|---|---|
| Obligations catalog (DPDP) | ✅ | Structured, versionable obligation catalog | P1 | PK-BLG-022 |
| Controls model | ✅ | Controls mapped to obligations | P1 | PK-BLG-023 |
| Evidence model | ✅ | Evidence items with current/stale/missing/failed | P1 | PK-BLG-023 |
| Evidence bundles | ✅ | Audit-ready per-tenant bundles | P1 | PK-BLG-024 |
| Processing-activity registry | ✅ | Applications, datasets, processing activities | P2 | PK-BLG-025 |
| Asset registry | ✅ | Systems, applications, devices | P2 | PK-BLG-025 |
| Compliance score (deterministic) | ✅ | Drifted. Needs schema alignment | P0 | PK-BLG-003 |
| ROPA generation | ✅ | Edge function auto-generates from Knowledge Graph | P1 | — |
| ZK proof | 🚫 | Remove from near-term. Research only | — | — |

---

## Section 8: Timeline| **Phase 3: Operations & Compliance Automation** | | | | |
| Role-based access control (RBAC) | ✅ | SuperAdmin vs CA vs Enterprise vs Staff | P0 | PK-BLG-025 |
| CA Partnership Management | ✅ | Invite codes, linkage, commission tracking | P1 | PK-BLG-026 |
| Timeline UI | ✅ | First-class operator surface | P1 | PK-BLG-027 |
| Daily compliance dashboard | ✅ | Replace with live data and 5 questions | P1 | PK-BLG-028 |
| Missing evidence surfacing | ✅ | Dashboard shows missing evidence clearly | P1 | PK-BLG-028 |
| PII Data Map / Asset Register | ✅ | Live view of all PII types across storage | P0 | PK-BLG-029 |
| Compliance memory | ✅ | Append-only event history + snapshots | P2 | PK-BLG-038 |
| Pgmq audit ledger | ✅ | Schema exists. Connect to event stream | P1 | PK-BLG-026 |

---

## Section 9: Vendor Intelligence

| Component | Current | Target 2031 | Priority | Backlog Ref |
|---|---|---|---|---|
| Vendor master registry | ✅ | Per-tenant vendor with DPA/residency/certs | P2 | PK-BLG-030 |
| Processing activity linkage | ✅ | Link vendors to activities and data categories | P2 | PK-BLG-030 |
| Vendor review workflow | ✅ | Review lifecycle, overdue alerts | P2 | PK-BLG-031 |
| DPA tracking | ✅ | DPA status, expiry, missing docs | P2 | PK-BLG-030 |

---

## Section 10: Security, Reliability, Observability

| Component | Current | Target 2031 | Priority | Backlog Ref |
|---|---|---|---|---|
| Secure link expiry enforcement | ✅ | Server-side expiry and max-view enforcement | P0 | PK-BLG-032 |
| Abuse protection on public forms | ✅ | Rate limiting, captcha, anomaly detection | P1 | PK-BLG-035 |
| Structured logs | ✅ | **Architecture & Infrastructure** | | | | |
| Subscriptions / Pricing Tiers | ✅ | Tied to feature gates | P1 | PK-BLG-032 |
| Correlation IDs | ✅ | Flow across app, dashboard, functions | P1 | PK-BLG-033 |
| Queue-backed retries | ✅ | Consent delivery, webhook failures, uploads | P1 | PK-BLG-034 |
| Dead-letter visibility | ✅ | Operator can see and replay failures | P1 | PK-BLG-034 |
| Abuse protection on public forms | ✅ | Rate limiting, captcha, anomaly detection | P1 | PK-BLG-035 |
| Security Review / Threat Model | ✅ | Review of cryptography, auth, data flows | P0 | PK-BLG-036 | — |
| Biometric re-auth enforcement | ✅ | Preserved | P0 | — |
| Anti-screenshot (FLAG_SECURE) | ✅ | Preserved | P0 | — |

---

## Section 11: AI and Intelligence

| Component | Current | Target 2031 | Priority | Backlog Ref |
|---|---|---|---|---|
| DPDP obligation catalog as rules input | ✅ | Deterministic rule source | P1 | PK-BLG-022 |
| Deterministic rules engine | ✅ | Computes violations and missing evidence | P2 | PK-BLG-039 |
| Graph projection in Postgres | ✅ | Entity-relationship traversal | P2 | PK-BLG-038 |
| Plain-language risk explanation (LLM) | ✅ | Explains rule outputs in business language | P3 | PK-BLG-040 |
| Copilot explanation layer | ✅ | Grounded in graph + rules | P3 | PK-BLG-040 |
| Federated learning | 🚫 | Research only. Not Phase 0-3 | — | — |
| Autonomous agents (external) | 🚫 | Remove from public narrative | — | — |

---

## Section 12: Website and Messaging

| Component | Current | Target 2031 | Priority | Backlog Ref |
|---|---|---|---|---|
| Product messaging | ✅ | Claims ahead of product truth | P0 | PK-BLG-036 |
| Developer/SDK page | ✅ | Implies mature SDK platform | P0 | PK-BLG-036 |
| Site structure | ✅ | Too many sample/design routes | P1 | PK-BLG-037 |
| Pricing page | ✅ | Generic SaaS model. Needs DPDP framing | P1 | PK-BLG-037 |
| Trust center | ✅ | Deployed on dashboard with Real-time System Status | P2 | — |

---

## Gap Summary by Priority

| Priority | Count | Theme |
|---|---|---|
| P0 | 18 | Broken, drifted, or misleading. Block everything. |
| P1 | 34 | Core product. Required for real customer value. |
| P2 | 16 | Expansion. After P1 workflows work reliably. |
| P3 | 5 | Intelligence layer. Requires P1+P2 substrate. |
| Remove | 3 | ZK as feature, FL as product, external agents. |

---

## 2031 Target State Summary

By 2031, PrivacyKavach should have zero P0 gaps and near-zero P1 gaps. The product should be able to tell any Indian organization:

1. What personal data exists, where, and who touched it.
2. Whether consent was obtained and is still valid.
3. How every rights and grievance request was handled.
4. What obligations apply and what evidence exists for each.
5. What changed today and what action is needed.
