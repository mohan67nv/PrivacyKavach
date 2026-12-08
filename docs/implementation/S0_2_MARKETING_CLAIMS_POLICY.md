# S0.2 Marketing Claim Evidence Policy

**Status:** BINDING · **Owner:** Product + Compliance & Trust · **Date:** 2026-07-12

Every public claim must record: exact text, surface, capability ID, maturity, evidence owner, supporting test/review, review date and expiry date.

## Prohibited before evidence exists

- “DPDP compliant”, “100% compliant”, or certification claims
- “military-grade” or “bank-grade”
- categorical “zero knowledge” or “we cannot decrypt” statements beyond the reviewed D7 class contract
- “100% India-hosted” until provider/residency evidence and legal review exist
- unsupported uptime, customer-count, testimonial, security-review or penetration-test claims
- READY language for BETA/PREVIEW/EA software

## Approved style

Use evidence-qualified language such as “supports DPDP readiness and workflows”, name the maturity label, describe the exact encryption/data class, and link to the Trust Center. PREVIEW is Labs-only; EARLY ACCESS is contact/waitlist; Family is coming-soon and not selectable.

## Merge gate

The claim lint test blocks newly introduced prohibited phrases in public dashboard/mobile surfaces. Existing findings are a remediation backlog and must be removed before the corresponding surface is exposed.
