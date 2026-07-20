# S0.2 Public Claim Inventory

**Status:** REVIEWED BASELINE
**Owner:** Product + Compliance & Trust
**Reviewed:** 2026-07-12
**Review expires:** 2026-10-12

| Claim family | Capability | Maturity | Approved wording | Evidence | Disposition |
|---|---|---|---|---|---|
| DPDP outcomes | compliance-center | READY | “Supports DPDP readiness and operational workflows” | Governance catalog; workflow contracts | Categorical “DPDP compliant” removed |
| Document encryption | vault | READY | “ChaCha20-Poly1305 client-side encryption in supported document workflows” | Mobile encryption implementation/tests | “Military-grade” and “bank-grade” removed |
| Hosting/residency | security-center | BETA | “Hosting and residency details are documented in the Trust Center” | Provider/legal evidence pending | “100% India-hosted” removed |
| Key/data access | vault | READY | “Access and key handling depend on the documented data class and recovery mode” | D7 remains a later formal specification | Categorical zero-knowledge claim removed |
| Certifications | security-center | BETA | “Security program status is available in the Trust Center” | Trust Center currently says ISO 27001 not started | Certification claim removed |
| Consent artifacts | consent-center | READY | “Versioned, auditable consent artifacts” | Consent ledger and hash-chain contracts | Compliance guarantee removed |
| Secure sharing | vault | READY | “Audited secure-sharing workflow; access is logged” | Secure-link workflow and event logging | Compliance certification language removed |
| Website scanner | scanner | READY | “Public DPDP readiness signals” | Deterministic public-signal checks | Compliance-verdict question removed |
| Proof verification concept | audit | READY / concept hidden in Labs | “Proof Verification Concept (Labs)” | Feature flag defaults off; no production ZK proof claim | Zero-knowledge title removed |

## Merge gate

`platform_s0_2_static_contract.test.ts` scans public dashboard/mobile source for prohibited categorical phrases. New claims require an inventory row, evidence owner, maturity, review date, and expiry.
