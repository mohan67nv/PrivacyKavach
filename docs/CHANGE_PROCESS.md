# CHANGE_PROCESS.md

# PrivacyKavach Feature Change Process

## Purpose

This document defines the mandatory process for introducing any new feature, architectural change, integration, AI capability, workflow, or product expansion.

The objective is to ensure PrivacyKavach evolves without losing architectural consistency, product focus, security, maintainability, or long-term vision.

This document applies to all future development after Architecture Freeze v1.0.

---

# Guiding Principles

Every proposed change must preserve:

* PRODUCT_OS.md
* Engineering Constitution
* Architecture Blueprint
* ADRs
* Security Architecture
* AI Architecture
* Existing Workflows

Do **not** redesign the architecture unless absolutely necessary.

Prefer incremental evolution over rewrites.

---

# Change Lifecycle

```
New Idea
    ↓
Business Evaluation
    ↓
Product Decision
    ↓
Architecture Impact Analysis
    ↓
ADR Required?
    ↓
Workflow Changes?
    ↓
API Changes?
    ↓
Database Changes?
    ↓
Sprint Planning
    ↓
Implementation
    ↓
Testing
    ↓
Documentation Updates
    ↓
Code Review
    ↓
Merge
```

---

# Phase 1 — Business Evaluation

Before writing code answer:

* What customer problem does this solve?
* Which customer persona needs it?
* Why now?
* Would customers pay for it?
* Does it improve adoption?
* Does it improve retention?
* Does it improve trust?
* Does it improve automation?
* Does it improve compliance?

If the answer is mostly "No"

Reject the feature.

---

# Phase 2 — Product Decision Framework

Score every feature.

| Criterion          | Weight |
| ------------------ | -----: |
| Customer Pain      |    25% |
| Revenue Impact     |    20% |
| Customer Trust     |    15% |
| Customer Retention |    15% |
| Automation         |    10% |
| Engineering Effort |     5% |
| Maintenance Cost   |     5% |
| Strategic Moat     |     5% |

If the total score is below the agreed threshold, postpone or reject the feature.

---

# Phase 3 — Architecture Impact

Determine whether the feature affects:

* Product Vision
* Architecture
* Bounded Contexts
* Workflows
* Database
* APIs
* AI
* Security
* Integrations
* Infrastructure

If there is no architectural impact:

Proceed with implementation.

If architecture changes are required:

Create a new ADR before implementation.

---

# Phase 4 — ADR Decision

Create a new Architecture Decision Record if the feature introduces:

* new architectural pattern
* new bounded context
* new infrastructure
* new database strategy
* new deployment strategy
* new integration pattern
* new messaging pattern
* new AI architecture
* new security model

Never silently change architecture.

---

# Phase 5 — Workflow Review

Determine whether existing workflows change.

Examples:

* Discovery
* Consent
* Evidence
* Secure Sharing
* Secure Upload
* Rights Requests
* Compliance
* Notifications

Update only the affected workflow documents.

---

# Phase 6 — API Review

If public APIs change:

Update:

* REST_API.md
* EVENTS.md
* SDK documentation
* OpenAPI specification (if applicable)

Maintain backward compatibility whenever possible.

---

# Phase 7 — Data Model Review

If the database changes:

Update:

* DATA_MODEL.md
* Migrations
* ERD diagrams (if maintained)

Verify:

* tenant isolation
* row-level security
* indexing
* rollback strategy

---

# Phase 8 — AI Review

Determine whether the feature affects:

* AI Copilot
* Knowledge Engine
* Rules Engine
* Compliance Memory
* Federated Learning

Rules remain authoritative.

AI explains, recommends, summarizes, and assists.

AI must never replace deterministic compliance rules.

---

# Phase 9 — Security Review

Every feature must be reviewed for:

* Privacy by Design
* Zero Trust
* Least Privilege
* Encryption
* Audit Logging
* Evidence Generation
* Secure Defaults
* Data Minimization
* OWASP considerations
* DPDP compliance

---

# Phase 10 — Sprint Planning

Add the approved feature to the implementation roadmap.

Define:

* Epic
* Milestones
* Tasks
* Dependencies
* Acceptance Criteria

Do not begin coding without a defined implementation plan.

---

# Phase 11 — Implementation

Implementation must follow:

* PRODUCT_OS.md
* Engineering Constitution
* Architecture Blueprint
* Relevant ADRs
* Relevant Workflow documents
* API specifications
* Security Architecture

Prefer extending existing modules instead of creating parallel implementations.

---

# Phase 12 — Testing

Every feature requires:

* Unit Tests
* Integration Tests
* Security Validation
* Workflow Validation
* Regression Testing

Critical workflows require end-to-end tests.

---

# Phase 13 — Documentation Updates

Only update documents affected by the feature.

Examples:

| Change                     | Update                       |
| -------------------------- | ---------------------------- |
| Product philosophy changes | PRODUCT_OS.md                |
| New architecture           | ADR + Architecture Blueprint |
| Database changes           | DATA_MODEL.md                |
| API changes                | API documentation            |
| Workflow changes           | Workflow documents           |
| Security changes           | Security documentation       |
| Sprint changes             | Sprint Plans                 |

Do not rewrite unrelated documentation.

---

# Phase 14 — Code Review

Review in the following order:

1. Security
2. Privacy
3. Correctness
4. Architecture
5. Multi-tenancy
6. Performance
7. Maintainability
8. Readability
9. Style

Reject insecure implementations before discussing formatting.

---

# Phase 15 — Merge Checklist

Before merging verify:

* Tests pass
* Documentation updated
* ADR created (if required)
* APIs documented
* Workflows updated
* Security reviewed
* PRODUCT_OS principles preserved

---

# Long-Term Rule

Architecture should evolve.

It should never be repeatedly redesigned.

New features should extend the platform rather than replace existing foundations.

Every architectural decision should make PrivacyKavach stronger over the next decade while preserving simplicity for today's customers.

---

# AI Instructions

Whenever using AI to implement a new feature, attach this document together with:

* PRODUCT_OS.md
* Engineering Constitution
* Relevant ADRs
* Relevant Workflow document
* Relevant Sprint Plan

Ask the AI to:

1. Evaluate the feature using this process.
2. Identify which documents are affected.
3. Explain any architectural implications.
4. Wait for approval before making architectural changes.
5. Implement incrementally while preserving the approved architecture.
