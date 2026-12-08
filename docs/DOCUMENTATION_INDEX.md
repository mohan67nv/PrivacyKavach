# PrivacyKavach Documentation Index

Welcome to the PrivacyKavach Central Documentation Index. This document serves as the map and entrypoint to all technical, product, legal, and execution files in the repository.

> **Canonical entry point:** [`CANONICAL.md`](../CANONICAL.md). If this index or any legacy document conflicts with that file, the canonical precedence and the frozen implementation master plan win.

## Frozen authority chain

1. [`FOUNDER_DECISIONS.md`](design/IMPLEMENTATION/FOUNDER_DECISIONS.md)
2. [`PLATFORM_FOUNDATION_ARCHITECTURE.md`](design/IMPLEMENTATION/PLATFORM_FOUNDATION_ARCHITECTURE.md)
3. [`PROJECT_UNDERSTANDING.md`](design/IMPLEMENTATION/PROJECT_UNDERSTANDING.md)
4. [`00_PROJECT_OVERVIEW.md`](design/00_PROJECT_OVERVIEW.md)
5. [`01_PRODUCT_VISION.md`](design/01_PRODUCT_VISION.md)
6. [`02_PRODUCT_PRINCIPLES.md`](design/02_PRODUCT_PRINCIPLES.md)
7. Mobile design
8. Dashboard design
9. [`DESIGN_REVIEW.md`](design/DESIGN_REVIEW.md)
10. [`PRICING.md`](design/PRICING.md), for billing/entitlement matters only

The single authoritative execution guide is [`IMPLEMENTATION_MASTER_PLAN.md`](design/IMPLEMENTATION/IMPLEMENTATION_MASTER_PLAN.md) v2.0. Older roadmaps, audit reports and sprint plans are historical/subordinate and must not override it.

---

## 🗺️ Documentation Hierarchy and Relationships

The following diagram illustrates how the documentation suite is structured. Decisions flow from philosophical and high-level principles down to implementation details and developer guidelines.

```mermaid
graph TD
    %% Base Truth Nodes
    OS["PRODUCT_OS.md<br>(Product Strategy & Philosophy)"]
    Const["docs/architecture/ENGINEERING_CONSTITUTION.md<br>(High-Level Guiding Principles)"]

    %% Blueprint Nodes
    ArchBp["docs/architecture/ARCHITECTURE_BLUEPRINT.md<br>(System Component & Event Specs)"]
    EngBp["docs/architecture/ENGINEERING_BLUEPRINT.md<br>(Codebase Maps & checklists)"]
    DataMdl["docs/architecture/DATA_MODEL.md<br>(PostgreSQL schema & storage)"]

    %% Decision Records & Workflows
    ADRs["docs/adr/ADR-0001..0011<br>(Immutable Architecture Decisions)"]
    Workflows["docs/workflows/<br>(Functional State-Machine Workflows)"]
    Security["docs/security/<br>(Zero-Trust & Minimum PII Architecture)"]
    API["docs/api/<br>(REST API & Event catalogs)"]

    %% Execution & Quality Nodes
    Roadmap["docs/implementation/<br>(Sprint Plans & Roadmaps)"]
    Testing["docs/testing/<br>(Test plans & QA execution)"]
    AIRules[".ai/<br>(AI Assistant prompt configs & coding rules)"]

    %% Flow lines
    OS -->|Governs product intent| Const
    Const -->|Informs| ArchBp
    Const -->|Informs| EngBp
    Const -->|Informs| DataMdl

    ArchBp -->|Must align with| ADRs
    DataMdl -->|Must align with| ADRs

    ADRs -->|Enforces patterns in| Workflows
    ADRs -->|Enforces patterns in| Security
    ADRs -->|Enforces patterns in| API

    Workflows -->|Chronologically sequenced in| Roadmap
    Security -->|Chronologically sequenced in| Roadmap
    API -->|Chronologically sequenced in| Roadmap

    Roadmap -->|Validated by| Testing

    Const -.->|Codified into instructions for| AIRules
    ADRs -.->|Codified into constraints for| AIRules
    Workflows -.->|Codified into specifications for| AIRules
```

---

## ⚖️ Document Authority Matrix

When two documents address the same subject, use this table to determine which one is the **single source of truth** (authoritative).

| Domain / Topic | Authoritative Document | Secondary References |
|---|---|---|
| **Product/business decisions** | [FOUNDER_DECISIONS.md](design/IMPLEMENTATION/FOUNDER_DECISIONS.md) | `PRODUCT_OS.md` and product documents where non-conflicting |
| **Frozen platform architecture** | [PLATFORM_FOUNDATION_ARCHITECTURE.md](design/IMPLEMENTATION/PLATFORM_FOUNDATION_ARCHITECTURE.md) | Architecture-only ADRs |
| **Engineering execution sequence and gates** | [IMPLEMENTATION_MASTER_PLAN.md](design/IMPLEMENTATION/IMPLEMENTATION_MASTER_PLAN.md) | §21 Execution Ledger |
| **Product strategy, personas, and feature admission filters** | [PRODUCT_OS.md](../PRODUCT_OS.md) | None |
| **High-level engineering vision, anti-goals, and core principles** | [ENGINEERING_CONSTITUTION.md](architecture/ENGINEERING_CONSTITUTION.md) | [ARCHITECTURE_BLUEPRINT.md](architecture/ARCHITECTURE_BLUEPRINT.md) |
| **System component modularity, event schema, and pgmq queues** | [ARCHITECTURE_BLUEPRINT.md](architecture/ARCHITECTURE_BLUEPRINT.md) | [DATA_MODEL.md](architecture/DATA_MODEL.md) |
| **Database schemas, trigger logic, partition keys, and indexes** | [DATA_MODEL.md](architecture/DATA_MODEL.md) | [ARCHITECTURE_BLUEPRINT.md](architecture/ARCHITECTURE_BLUEPRINT.md) |
| **Codebase maps, review checklists, and standard coding metrics** | [ENGINEERING_BLUEPRINT.md](architecture/ENGINEERING_BLUEPRINT.md) | [.ai/CODING_STANDARDS.md](../.ai/CODING_STANDARDS.md) |
| **Specific design trade-offs and pattern selections** | [ADR Directory](adr/) (ADR-0001 to ADR-0011) | [ARCHITECTURE_BLUEPRINT.md](architecture/ARCHITECTURE_BLUEPRINT.md) |
| **End-to-end product workflow states and transitions** | [Workflows Directory](workflows/) | [REST_API.md](api/REST_API.md) |
| **Zero-trust networking, cryptographic storage, and minimal PII** | [Security Directory](security/) | [ADR-0009](adr/ADR-0009-minimum-pii-architecture.md) |
| **REST endpoints, response formats, and event codes** | [API Directory](api/) | [DATA_MODEL.md](architecture/DATA_MODEL.md) |
| **Sprint backlogs, phase timelines, and feature prioritizations** | [Implementation Directory](implementation/) | [GAP_MATRIX.md](implementation/GAP_MATRIX.md) |

---

## 📂 Complete Documentation Catalog

### 1. Philosophy and Strategic Vision

These documents govern **why** we are building the product and the target outcomes.

| Document | Purpose | When to Read It |
|---|---|---|
| [PRODUCT_OS.md](../PRODUCT_OS.md) | Philosophical source of truth that governs every product decision, customer persona, roadmap priority, and feature filter. | **Before writing any code** or proposing any feature changes. |
| [2031_VISION.md](vision/2031_VISION.md) | Vision statement mapping out what PrivacyKavach will look like 5 years from now as a major player. | When planning major feature tracks or scaling changes. |
| [EXECUTIVE_AUDIT.md](vision/EXECUTIVE_AUDIT.md) | High-level audit of regulatory fit and market positioning relative to the DPDP Act. | When aligning business models to regulations. |
| [PRIORITY_REGISTER.md](product/PRIORITY_REGISTER.md) | Chronological table of feature targets and prioritized capabilities. | When assessing short-term milestone outcomes. |
| [MESSAGING_STRATEGY.md](product/MESSAGING_STRATEGY.md) | Key marketing claims, legal safety boundaries, and customer trust definitions. | When updating marketing copy or public website pages. |

---

### 2. Architecture and Data Design

These documents define **how** the system is constructed and structured for the future.

| Document | Purpose | When to Read It |
|---|---|---|
| [ENGINEERING_CONSTITUTION.md](architecture/ENGINEERING_CONSTITUTION.md) | Authoritative source of engineering principles, modular context bounds, and engineering success criteria. | When onboarding a developer or reviewing architectural layout. |
| [ARCHITECTURE_BLUEPRINT.md](architecture/ARCHITECTURE_BLUEPRINT.md) | Low-level design of system boundaries, deployment topologies, event shapes, and pgmq layouts. | When implementing async workers, new endpoints, or messaging flows. |
| [DATA_MODEL.md](architecture/DATA_MODEL.md) | Authoritative Postgres schema map including table structures, RLS policies, indexing, and partitions. | Before writing database migrations or updating model classes. |
| [ENGINEERING_BLUEPRINT.md](architecture/ENGINEERING_BLUEPRINT.md) | CTO checklist blueprint that maps active directories, performance metrics, and PR standards. | Before creating a PR, merging code, or conducting review. |
| [INFRASTRUCTURE.md](architecture/INFRASTRUCTURE.md) | Concrete configuration guide for Supavisor connection pooling and connection limits. | When troubleshooting connection issues or deploying to production. |
| [ARCHITECTURE_AUDIT.md](architecture/ARCHITECTURE_AUDIT.md) | Detailed analysis of current repository status, identifies technical debt, and prioritizes fixes. | When reviewing current technical debt list. |

---

### 3. Architecture Decision Records (ADRs)

Authoritative, immutable logs of specific engineering choices. Read these to understand **why a particular technology or pattern was chosen**.

*   [ADR-0001: Modular Monolith Over Microservices](adr/ADR-0001-modular-monolith.md) — Why we defer server segmentation.
*   [ADR-0002: PostgreSQL as Primary Data Store](adr/ADR-0002-postgresql-primary-store.md) — Why we leverage Supabase features.
*   [ADR-0003: Server-Side Consent Hash Chain Integrity](adr/ADR-0003-server-side-consent-hash-chain.md) — Cryptographic transparency details.
*   [ADR-0004: Flutter for Mobile](adr/ADR-0004-flutter-mobile.md) — Preservation of the mobile app ecosystem.
*   [ADR-0005: Offline-First with Background Sync Queue](adr/ADR-0005-offline-first-sync.md) — Local persistence strategy.
*   [ADR-0006: Event-Sourced Compliance Memory](adr/ADR-0006-event-sourced-compliance-memory.md) — Audit trails backing scoring models.
*   [ADR-0007: Postgres Graph Projections Over Dedicated Graph Database](adr/ADR-0007-postgres-graph-projections.md) — Staging knowledge networks without extra infra.
*   [ADR-0008: Rules Engine Before LLM Copilot](adr/ADR-0008-rules-engine-before-copilot.md) — Enforcing deterministic regulations.
*   [ADR-0009: Minimum-PII Architecture](adr/ADR-0009-minimum-pii-architecture.md) — Strictly reducing PII storage bounds.
*   [ADR-0010: Supabase Edge Functions as API Layer](adr/ADR-0010-supabase-edge-functions.md) — Serverless API routing.
*   [ADR-0011: Compliance Event Partitioning](adr/ADR-0011-compliance-event-partitioning.md) — Database physical layout for performance.

---

### 4. Core Workflows

These documents specify **what the product does** at a functional level. Each document acts as a state machine specification.

| Document | Purpose | When to Read It |
|---|---|---|
| [INGESTION.md](workflows/INGESTION.md) | Capture, OCR/classify, client encrypt, vault, and trigger consent flows. | Before editing scan, upload, or vault code. |
| [CONSENT.md](workflows/CONSENT.md) | Template resolution, multilingual capture, hash chain commits, and expiration. | When writing consent webhooks or WhatsApp template handlers. |
| [RIGHTS.md](workflows/RIGHTS.md) | Right to access, correction, erasure, nomination (DSAR verification and fulfillment). | When editing the public portal or backend fulfillment triggers. |
| [ERASURE.md](workflows/ERASURE.md) | Soft and hard deletion cascades, deletion receipt stamp, and timeline logging. | When modifying deletion hooks or database trigger sequences. |
| [SECURE_SHARING.md](workflows/SECURE_SHARING.md) | Ephemeral signed link sharing, decryption in memory, and view metrics tracking. | When updating secure share triggers or token views. |
| [COMPLIANCE_CHECK.md](workflows/COMPLIANCE_CHECK.md) | Automatic periodic rules matching, score updates, and snapshots writes. | Before adding compliance rules or score triggers. |

---

### 5. Security, APIs, and Execution Plans

| Document | Purpose | When to Read It |
|---|---|---|
| [SECURITY_ARCHITECTURE.md](security/SECURITY_ARCHITECTURE.md) | Zero-trust model, minimum PII rules, key layouts, chain of custody rules. | Before writing any code that processes PII or secrets. |
| [ZERO_TRUST.md](security/ZERO_TRUST.md) | Hardening session lock, strict network whitelist plans, and mobile safeguards. | When building network checks, biometric auth, or session hooks. |
| [REST_API.md](api/REST_API.md) | Endpoint specifications, params, headers, and response formats. | Before adding/updating edge functions or UI data fetching. |
| [EVENTS.md](api/EVENTS.md) | Comprehensive dictionary of compliance event codes and payloads. | When adding audit trail logging to a feature. |
| [IMPLEMENTATION_ROADMAP.md](implementation/IMPLEMENTATION_ROADMAP.md) | Execution sequence, sprint matrix, and team assumptions. | At the beginning of a sprint planning session. |
| [GAP_MATRIX.md](implementation/GAP_MATRIX.md) | Exact comparison of current state code vs. target production state. | When locating incomplete hooks or missing features. |
| [PRODUCTION_READINESS.md](implementation/PRODUCTION_READINESS.md) | Tracks technical debt and features that require a production-scale upgrade before General Availability. | Before scaling up infrastructure or planning launch readiness. |
| [SPRINT_PLAN_PHASE0_1.md](implementation/SPRINT_PLAN_PHASE0_1.md) | Sprints 1-8 execution sequence for platform base and core workflows. | Before beginning tasks in early phases. |
| [SPRINT_PLAN_PHASE2_3.md](implementation/SPRINT_PLAN_PHASE2_3.md) | Sprints 9-16 execution sequence for timeline, scoring, rules, and vendors. | Before beginning tasks in middle phases. |
| [EPICS.md](implementation/EPICS.md) | Detailed lists of user stories and functional breakdown by context. | When translating backlog items into developer tasks. |

---

### 6. Verification and Legal

| Document | Purpose | When to Read It |
|---|---|---|
| [V2_TEST_PLAN.md](testing/V2_TEST_PLAN.md) | Integration test scenarios, mock services strategy, and automated verification targets. | Before writing tests or validating a release candidate. |
| [ALPHA_TESTING_PLAN.md](testing/ALPHA_TESTING_PLAN.md) | Manual user testing guide, scenarios for Suresh (CA), Dr. Priya, and Ravi. | When validating release candidates in staging manually. |
| [privacy_policy.md](legal/privacy_policy.md) | DPDP compliance statement for PrivacyKavach itself. | When verifying data handling rules. |
| [terms_of_service.md](legal/terms_of_service.md) | Terms of service governing customers using the platform. | Before updating billing rules or usage agreements. |
| [dpdp_notice.md](legal/dpdp_notice.md) | Formal Section 5 DPDP notice shown to users upon signup. | When verifying legal notice templates. |
| [play_store_and_dlt_templates.md](release/play_store_and_dlt_templates.md) | Play Store listing descriptions, DLT SMS templates, and submission guides. | Prior to submitting app updates for review. |
| [blog_whatsapp_risk.md](marketing/blog_whatsapp_risk.md) | Risk analysis post detailing regulatory hazards of raw customer sharing. | When updating sales copy or onboarding warnings. |

---

### 7. AI Prompts and Rules

Located in `/.ai/` at the root directory, these documents govern the behavior of AI coding assistants to ensure development consistency.

*   [.ai/SYSTEM_PROMPT.md](../.ai/SYSTEM_PROMPT.md) — Base instruction set for context boundaries.
*   [.ai/IMPLEMENTATION_RULES.md](../.ai/IMPLEMENTATION_RULES.md) — Code constraints, DDD boundaries, and RLS requirements.
*   [.ai/SECURITY_RULES.md](../.ai/SECURITY_RULES.md) — RLS policies, token handling, and cryptographic safety constraints.
*   [.ai/REVIEW_RULES.md](../.ai/REVIEW_RULES.md) — PR inspection checklists.
*   [.ai/CODING_STANDARDS.md](../.ai/CODING_STANDARDS.md) — Framework patterns (Next.js, Flutter) and naming standards.
*   [.ai/PROMPTS/](https://github.com/privacykavach/kavach/tree/main/.ai/PROMPTS/) — Helper templates for `implement.md`, `migrate.md`, `refactor.md`, `review.md`, and `test.md`.
