# PrivacyKavach Engineering Backlog

Date: 2026-07-08  
Based on: PrivacyKavach Product & Architecture Refinement (2026-07-08)  
Objective: Convert the refinement report into a concrete execution backlog with epics, tickets, priorities, dependencies, and acceptance criteria.

## Backlog Principles

1. Preserve the current stack and architecture where it is sound.
2. Prioritize continuous DPDP compliance workflows over speculative AI features.
3. Build a modular monolith with queue-backed workers, not microservices.
4. Ship operator truth before shipping copilot or autonomy.
5. Treat rights, grievance, consent, evidence, and timeline as core platform workflows.

## Priority Model

1. P0: Trust and execution blockers.
2. P1: Core product completion and platform wedge.
3. P2: Expansion and defensibility.
4. P3: Advanced intelligence and differentiation.

## Epic 1: Platform Truth and Schema Alignment

Goal: Eliminate drift between schema, edge functions, UI, and documentation.

Suggested owner: CTO / Platform Lead

### Tickets

PK-BLG-001  
Priority: P0  
Title: Audit all edge functions against current schema  
Dependencies: None  
Description: Build a function-to-schema compatibility matrix and identify broken references, stale fields, mismatched status values, and missing tables.

Acceptance criteria:

1. Every deployed edge function maps to current schema fields only.
2. A compatibility sheet exists for all functions.
3. Broken references are removed or explicitly deprecated.

PK-BLG-002  
Priority: P0  
Title: Fix access request workflow schema drift  
Dependencies: PK-BLG-001  
Description: Rewrite the access-request flow so it uses the current tenant/profile/PII schema and a valid audit trail.

Acceptance criteria:

1. Access request function works against the live schema.
2. Audit events are logged to the current audit model.
3. An end-to-end test covers valid and invalid requests.

PK-BLG-003  
Priority: P0  
Title: Fix compliance score workflow drift  
Dependencies: PK-BLG-001  
Description: Align the compliance scoring function to current field names, lifecycle states, and consent artifact statuses.

Acceptance criteria:

1. Score calculation uses current schema only.
2. Score output includes deterministic breakdowns.
3. Tests cover empty, partial, and strong-compliance tenants.

PK-BLG-004  
Priority: P1  
Title: Publish canonical architecture truth document  
Dependencies: PK-BLG-001  
Description: Create one authoritative architecture and domain reference to replace stale audit assumptions.

Acceptance criteria:

1. Current domain model is documented.
2. Production, beta, and concept modules are clearly labeled.
3. The canonical document is referenced from relevant docs.

## Epic 2: Identity, Tenant Context, and Role Truth

Goal: Remove hardcoded and mock behavior from core workflows.

Suggested owner: App Lead + Web Lead

### Tickets

PK-BLG-005  
Priority: P0  
Title: Remove hardcoded tenant and user IDs from guided discovery  
Dependencies: None  
Description: Resolve tenant and user context from authenticated state in the mobile app.

Acceptance criteria:

1. Guided discovery never uses static tenant/user IDs.
2. All discovery-created records are tied to the authenticated profile.
3. Failures without auth are handled gracefully.

PK-BLG-006  
Priority: P0  
Title: Replace dashboard mock role routing in mobile app  
Dependencies: None  
Description: Remove mock role provider usage and drive dashboard routing from real profile data.

Acceptance criteria:

1. Role routing uses authenticated profile state.
2. Auditor-only concept flows are hidden unless explicitly enabled.
3. Tests cover CA, owner, staff, and solo routing.

PK-BLG-007  
Priority: P1  
Title: Centralize tenant-resolution middleware for edge functions  
Dependencies: PK-BLG-001  
Description: Add a shared auth-and-tenant resolution layer for all edge functions.

Acceptance criteria:

1. Edge functions do not accept unsafe tenant context from arbitrary request bodies where auth context should decide it.
2. Shared middleware is used across protected functions.
3. Tenant resolution failures are explicitly logged.

## Epic 3: Rights and Grievance Platform v1

Goal: Turn public forms into real DPDP workflows.

Suggested owner: Product Lead + Platform Lead

### Tickets

PK-BLG-008  
Priority: P0  
Title: Split rights workflow from grievance workflow  
Dependencies: PK-BLG-001  
Description: Replace the current pattern where rights requests use grievance submission plumbing.

Acceptance criteria:

1. Access, correction, erasure, and nomination use a dedicated rights workflow.
2. Grievances remain a separate workflow.
3. Each request type has its own status machine.

PK-BLG-009  
Priority: P0  
Title: Add request identity verification layer  
Dependencies: PK-BLG-008  
Description: Add OTP or equivalent identity verification before processing sensitive rights requests.

Acceptance criteria:

1. Access, correction, erasure, and nomination require verification.
2. Verification results are audit logged.
3. Expired and failed verification states are handled explicitly.

PK-BLG-010  
Priority: P1  
Title: Add SLA timers and escalation rules for rights and grievances  
Dependencies: PK-BLG-008  
Description: Add due dates, escalation signals, overdue states, and operator visibility.

Acceptance criteria:

1. Every request has created, due, overdue, and completed lifecycle states.
2. Dashboard shows SLA risk.
3. Notifications trigger when thresholds are crossed.

PK-BLG-011  
Priority: P1  
Title: Add tenant branding and public portal configuration  
Dependencies: PK-BLG-008  
Description: Support branded rights and grievance portals per customer.

Acceptance criteria:

1. Tenants can configure logo, display name, and contact metadata.
2. Public flows render branded context.
3. Default white-label fallback works.

PK-BLG-012  
Priority: P1  
Title: Add webhook callbacks for downstream customer systems  
Dependencies: PK-BLG-008  
Description: Notify customer systems on request creation, approval, completion, and failure.

Acceptance criteria:

1. Webhooks exist for major request lifecycle events.
2. Retries and delivery status are tracked.
3. Failed deliveries are visible to operators.

## Epic 4: Consent Infrastructure and Ledger Integrity

Goal: Make consent collection, evidence, and audit integrity reliable and reusable.

Suggested owner: Platform Lead

### Tickets

PK-BLG-013  
Priority: P0  
Title: Move consent hash-chain generation server-side  
Dependencies: PK-BLG-001  
Description: Make consent log integrity authoritative in backend logic rather than split between clients and functions.

Acceptance criteria:

1. Consent hashes are generated server-side for all sources.
2. All consent events maintain valid previous-hash links.
3. Tamper tests fail when chain integrity is broken.

PK-BLG-014  
Priority: P1  
Title: Add consent request templates and purpose catalog  
Dependencies: PK-BLG-013  
Description: Introduce reusable purpose codes, consent text versions, and channel-specific templates.

Acceptance criteria:

1. Every consent artifact references a purpose code and template version.
2. Templates support multilingual rendering.
3. Purpose catalog is manageable by admins.

PK-BLG-015  
Priority: P1  
Title: Build consent timeline and revocation flows  
Dependencies: PK-BLG-013  
Description: Add operator visibility into grant, revoke, expire, and renewal events.

Acceptance criteria:

1. Consent lifecycle appears in tenant timeline.
2. Revocations trigger downstream compliance actions.
3. Expired consents are clearly surfaced.

PK-BLG-016  
Priority: P2  
Title: Build consent SDK/API design package  
Dependencies: PK-BLG-014  
Description: Define reusable embedded consent interfaces for future web/mobile SDKs without shipping premature packages.

Acceptance criteria:

1. API contract is defined.
2. Event model is consistent with artifact storage.
3. Scope is limited to v1 supported channels.

## Epic 5: Discovery and Classification v1

Goal: Build a practical discovery wedge without overcommitting to impossible connector breadth.

Suggested owner: App Lead + Platform Lead

### Tickets

PK-BLG-017  
Priority: P1  
Title: Productize guided discovery for files, folders, and uploads  
Dependencies: PK-BLG-005  
Description: Make guided discovery the reliable discovery v1 path across mobile and web uploads.

Acceptance criteria:

1. Supported file types are clear.
2. Scan results show document type, confidence, and next action.
3. Operator can move findings to vault or review queue.

PK-BLG-018  
Priority: P1  
Title: Expand classification coverage for Indian document and data types  
Dependencies: None  
Description: Add layered detection for passport, driving licence, medical, financial, employee, and child-related records.

Acceptance criteria:

1. New label taxonomy is implemented.
2. OCR plus rules plus document-model layers are in place.
3. Evaluation set exists for each major label family.

PK-BLG-019  
Priority: P1  
Title: Add manual review queue for uncertain detections  
Dependencies: PK-BLG-017, PK-BLG-018  
Description: Route low-confidence or ambiguous detections for human review.

Acceptance criteria:

1. Low-confidence findings are queued.
2. Review outcomes are stored and feed model/rule improvement.
3. Review actions are auditable.

PK-BLG-020  
Priority: P2  
Title: Build connector framework v1  
Dependencies: PK-BLG-017  
Description: Create a connector architecture for external discovery sources.

Acceptance criteria:

1. Connector interface is defined.
2. Scheduler/job model exists.
3. At least one non-local connector can plug into the same findings pipeline.

PK-BLG-021  
Priority: P2  
Title: Ship first external connectors  
Dependencies: PK-BLG-020  
Description: Implement the first small set of high-value connectors.

Acceptance criteria:

1. Web upload, S3-compatible storage, and one drive-style source are supported.
2. Findings land in the same discovery model.
3. Connector failures are observable.

## Epic 6: Evidence, Obligations, and Controls Backbone

Goal: Build the missing compliance data model that makes continuous compliance possible.

Suggested owner: Platform Lead + Product Architect

### Tickets

PK-BLG-022  
Priority: P1  
Title: Create DPDP obligation catalog  
Dependencies: None  
Description: Define obligations, interpretation notes, severity, and applicability rules.

Acceptance criteria:

1. Obligation catalog exists in schema.
2. Each obligation has applicability metadata.
3. Catalog is versionable.

PK-BLG-023  
Priority: P1  
Title: Create controls and evidence model  
Dependencies: PK-BLG-022  
Description: Introduce control definitions and evidence objects tied to obligations.

Acceptance criteria:

1. Controls map to obligations.
2. Evidence items map to controls.
3. Evidence can be current, stale, missing, or failed.

PK-BLG-024  
Priority: P1  
Title: Build evidence bundle generation  
Dependencies: PK-BLG-023  
Description: Generate audit-ready evidence bundles for a tenant, period, and scope.

Acceptance criteria:

1. Evidence bundle can be generated per tenant.
2. Bundle references live artifacts and audit logs.
3. Missing evidence is explicitly listed.

PK-BLG-025  
Priority: P2  
Title: Create processing-activity and asset registry  
Dependencies: PK-BLG-022  
Description: Model applications, assets, datasets, and processing activities.

Acceptance criteria:

1. Assets, applications, datasets, and processing activities are first-class entities.
2. They can be linked to vendors and data categories.
3. They can be used by the later graph layer.

## Epic 7: Timeline and Daily Compliance Command Center

Goal: Give operators a daily system of action.

Suggested owner: Product Lead + Web Lead

### Tickets

PK-BLG-026  
Priority: P1  
Title: Create compliance event stream  
Dependencies: PK-BLG-023  
Description: Standardize events across discovery, consent, rights, evidence, risk, and vendor workflows.

Acceptance criteria:

1. Core compliance events are stored in one event model.
2. Events include tenant, type, actor, subject, time, and provenance.
3. Timeline queries are supported.

PK-BLG-027  
Priority: P1  
Title: Build compliance timeline UI  
Dependencies: PK-BLG-026  
Description: Create a first-class timeline view for daily changes and actions.

Acceptance criteria:

1. Timeline shows policy, consent, discovery, rights, incident, evidence, and vendor changes.
2. Users can filter by event type and severity.
3. Timeline links into detailed workflows.

PK-BLG-028  
Priority: P1  
Title: Build daily compliance summary dashboard  
Dependencies: PK-BLG-023, PK-BLG-026  
Description: Create the operator dashboard that answers: Are we compliant today? What changed? What risks appeared? What evidence is missing? What should we fix?

Acceptance criteria:

1. Dashboard renders the five core questions clearly.
2. Each summary card links to actionable lists.
3. Dashboard uses live platform data, not mock data.

PK-BLG-029  
Priority: P2  
Title: Add remediation task engine  
Dependencies: PK-BLG-028  
Description: Generate assignable remediation tasks from missing evidence, expired consent, retention violations, and risks.

Acceptance criteria:

1. Tasks are generated from rules.
2. Tasks have owners, due dates, and statuses.
3. Task completion updates compliance posture.

## Epic 8: Vendor Intelligence v1

Goal: Add a practical third-party risk foundation.

Suggested owner: Product Lead

### Tickets

PK-BLG-030  
Priority: P2  
Title: Create vendor master registry  
Dependencies: PK-BLG-025  
Description: Add a tenant-scoped vendor registry with processing, DPA, residency, and certification fields.

Acceptance criteria:

1. Vendors can be created and categorized.
2. Data categories and processing activities can be linked.
3. DPA and residency fields are first-class.

PK-BLG-031  
Priority: P2  
Title: Add vendor review workflow  
Dependencies: PK-BLG-030  
Description: Track vendor review dates, status, and missing documentation.

Acceptance criteria:

1. Review lifecycle exists.
2. Missing vendor evidence is surfaced.
3. Overdue reviews trigger alerts.

## Epic 9: Security, Reliability, and Observability Hardening

Goal: Make the platform production-trustworthy.

Suggested owner: CTO / Platform Lead

### Tickets

PK-BLG-032  
Priority: P0  
Title: Review secure-link enforcement end to end  
Dependencies: None  
Description: Validate expiry, OTP, max-view behavior, and abuse protections for secure links.

Acceptance criteria:

1. Link expiry is enforced server-side.
2. Max-view logic is enforced server-side.
3. Tests cover abuse and replay attempts.

PK-BLG-033  
Priority: P1  
Title: Add structured logs and correlation IDs  
Dependencies: PK-BLG-007  
Description: Standardize observability across app, dashboard, and edge functions.

Acceptance criteria:

1. Critical flows emit structured logs.
2. Correlation IDs flow across request boundaries.
3. Error categories are queryable.

PK-BLG-034  
Priority: P1  
Title: Add queue-backed retries and dead-letter handling  
Dependencies: PK-BLG-026  
Description: Add asynchronous handling for retriable workflows and external delivery failures.

Acceptance criteria:

1. Consent delivery and webhook failures retry safely.
2. Dead-letter state is visible to operators.
3. Retry behavior is idempotent.

PK-BLG-035  
Priority: P1  
Title: Add tenant-aware rate limits for public request surfaces  
Dependencies: PK-BLG-009  
Description: Protect grievance and rights portals from abuse.

Acceptance criteria:

1. Public forms are rate-limited.
2. Suspicious spikes are observable.
3. Legitimate traffic still succeeds under normal load.

## Epic 10: Website and Surface Cleanup

Goal: Align public positioning with real product wedge and maturity.

Suggested owner: Product Marketing Lead + Web Lead

### Tickets

PK-BLG-036  
Priority: P0  
Title: Remove unsupported claims from product and developer pages  
Dependencies: None  
Description: Eliminate messaging that implies mature SDK platform, generic privacy infrastructure breadth, or advanced AI delivery not yet supported.

Acceptance criteria:

1. Public messaging matches implemented and near-term capabilities.
2. Unsupported SDK/platform claims are removed or reframed as roadmap.
3. Pages align to DPDP-first outcome messaging.

PK-BLG-037  
Priority: P1  
Title: Simplify site architecture around outcome pillars  
Dependencies: PK-BLG-036  
Description: Reframe the site around Discover, Protect, Govern, Monitor, Prove.

Acceptance criteria:

1. Core navigation supports outcome-based storytelling.
2. Duplicate or sample design routes are deprioritized or hidden.
3. Product CTA paths align to target buyer journeys.

## Epic 11: Copilot Prerequisites

Goal: Build the substrate required for a trustworthy DPDP copilot.

Suggested owner: Product Architect + Platform Lead

### Tickets

PK-BLG-038  
Priority: P2  
Title: Build graph projection model in Postgres  
Dependencies: PK-BLG-025, PK-BLG-026  
Description: Implement graph-ready node and edge projections over tenant compliance entities.

Acceptance criteria:

1. Core compliance entities can be traversed by relationship.
2. Graph projections are tenant-scoped and time-aware.
3. Provenance and confidence are stored.

PK-BLG-039  
Priority: P2  
Title: Build deterministic compliance rules engine  
Dependencies: PK-BLG-022, PK-BLG-023, PK-BLG-038  
Description: Compute violations, missing evidence, and next actions without LLM dependency.

Acceptance criteria:

1. Rules produce explainable violations.
2. Each output references obligations and evidence.
3. Rules are testable and versioned.

PK-BLG-040  
Priority: P3  
Title: Design copilot v1 explanation layer  
Dependencies: PK-BLG-039  
Description: Add natural-language explanations over deterministic compliance results.

Acceptance criteria:

1. Copilot answers are grounded in graph and rules outputs.
2. Each answer cites supporting entities and evidence objects.
3. Copilot does not act outside explicit permissions.

## Recommended Execution Sequence

### First 30 days

1. Epic 1
2. Epic 2
3. Epic 3 kickoff
4. Epic 4 kickoff
5. Epic 9 kickoff
6. Epic 10 kickoff

### Days 31-90

1. Finish Epic 3
2. Finish Epic 4
3. Build Epics 5, 6, and 7
4. Continue Epic 9

### Days 91-180

1. Build Epic 8
2. Build Epic 11 prerequisites
3. Expand connector and rule coverage

## Success Definition

This backlog succeeds when PrivacyKavach can do the following reliably:

1. Accept and verify rights and grievance requests.
2. Capture and prove consent with strong audit integrity.
3. Discover and classify priority personal-data sources.
4. Show daily compliance posture and missing evidence.
5. Produce audit-ready evidence without manual spreadsheet stitching.
6. Speak clearly as India's Continuous DPDP Compliance Platform.