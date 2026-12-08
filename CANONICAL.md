# Surety Canonical Documentation Map

**Status:** FROZEN GOVERNANCE MAP
**Owner:** Founder / CTO
**Version:** 1.0
**Approved:** 2026-07-11

This file is the required starting point for product, architecture, implementation, and AI-assisted engineering work.

## Precedence

When documents conflict, resolve them in this exact order:

1. `docs/design/IMPLEMENTATION/FOUNDER_DECISIONS.md`
2. `docs/design/IMPLEMENTATION/PLATFORM_FOUNDATION_ARCHITECTURE.md`
3. `docs/design/IMPLEMENTATION/PROJECT_UNDERSTANDING.md`
4. `docs/design/00_PROJECT_OVERVIEW.md`
5. `docs/design/01_PRODUCT_VISION.md`
6. `docs/design/02_PRODUCT_PRINCIPLES.md`
7. `docs/design/Mobile/*`
8. `docs/design/Dashboard/*`
9. `docs/design/DESIGN_REVIEW.md`
10. `docs/design/PRICING.md` — billing, plans, entitlements and gating only

The single engineering execution authority is:

- `docs/design/IMPLEMENTATION/IMPLEMENTATION_MASTER_PLAN.md` v2.0

## Architecture governance

The architecture is frozen by `PLATFORM_FOUNDATION_ARCHITECTURE.md`. ADRs record architectural decisions only where genuine alternatives existed. Founder Decisions remain product and business governance and are not duplicated mechanically as ADRs.

## Canonical machine contracts

- Governance registries: `packages/platform/governance/`
- Event catalog and topology: `packages/platform/events/`
- OpenAPI/contracts: `packages/contracts/` as each sprint supplies them
- Database evolution: `supabase/migrations/`
- Execution status: §21 of `IMPLEMENTATION_MASTER_PLAN.md`

## Retired documents

These files are historical review evidence and MUST NOT be used as implementation sources:

- `docs/design/IMPLEMENTATION/ARCHITECTURE_REVIEW.md`
- `docs/design/IMPLEMENTATION/ARCHITECTURE_COMPLETION_REVIEW.md`
- `docs/design/IMPLEMENTATION/ARCHITECTURE_FREEZE_REVIEW.md`
- Files under `docs/archive/`

Other legacy roadmap, audit, architecture, and sprint documents are subordinate historical context. They cannot override the precedence chain or the frozen master plan.

## Change rule

During normal implementation only §21 of the master plan changes. A founder-governance amendment may update product/business decisions. An implementation-revealed architectural issue requires an ADR and a versioned plan amendment. No parallel master plan is permitted.
