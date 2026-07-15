# ADR-0059: S6.4 Security + Privacy Gate Completion

**Status:** Accepted  
**Date:** 2026-07-15  
**Sprint:** S6.4  
**Phase:** 6 — GA Hardening & Launch

## Context

Phase 6 requires a comprehensive security and privacy gate before GA release. §11.2 states: "Per-capability reviews signed before exposure; external E2EE review and pen test remediated; RLS/privilege/offboarding/class-boundary/metadata-leakage/rate-limit/secret/signed-URL/upload-malware/webhook-SSRF/signature/idempotency/MFA/supply-chain tests green; India hosting/cross-border legal determination recorded; Surety-incident tabletop complete." This is a non-waivable D0 guardrail.

## Decision

We have implemented the internal tracking and assertion infrastructure for the Security + Privacy gate. While external activities (like actual manual pen tests or legal reviews) occur outside the code, the platform now explicitly tracks these requirements and blocks clearance until they are met.

### Tracking Infrastructure
- **5 Tables:** `security_reviews`, `security_findings`, `security_test_results`, `legal_determinations`, `sbom_entries`.
- **Review Types:** `capability_review`, `external_e2ee_review`, `pen_test`, `surety_tabletop`.
- **Finding Severities:** `low`, `medium`, `high`, `critical`.
- **Test Categories:** 14 specific categories corresponding to the mandated tests in §11.2 (e.g., `rls`, `privilege_escalation`, `metadata_leakage`, `supply_chain`).
- **Legal Context:** Captures jurisdiction-specific determinations (`india_hosting`, etc.).
- **SBOM:** Basic entity to track vulnerabilities in the supply chain.

## Consequences

- 14 RPC endpoints added for managing the lifecycle of security reviews, findings, and test results.
- 14 events emitted on domain, audit, and analytics lanes (e.g., `security.finding_reported`, `security.gate_passed`).
- The total system event catalog has grown by 14 events (now up to 494).
- Fully integrates the non-waivable gate into our infrastructure.
