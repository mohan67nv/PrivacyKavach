# PrivacyKavach Product Roadmap

Date: 2026-07-08  
Based on: PrivacyKavach Product & Architecture Refinement (2026-07-08)  
Objective: Provide a phase-by-phase roadmap with proposed owners, dependencies, and acceptance criteria.

## Roadmap Intent

This roadmap is designed for a small product and engineering team. It assumes:

1. PrivacyKavach remains a modular monolith for the next 12 months.
2. The target is a strong DPDP wedge, not a broad global GRC suite.
3. The roadmap prioritizes trust, workflow completion, and operator value before advanced AI.

## Team Assumptions

Proposed ownership model:

1. CTO: architecture, security posture, platform consistency.
2. Platform Lead: schema, edge functions, queues, evidence, integrations.
3. App Lead: Flutter workflows, discovery, vault, mobile operator experience.
4. Web Lead: dashboard, portals, public workflows, site messaging implementation.
5. Product Lead: workflow design, prioritization, compliance UX, acceptance criteria.
6. Product Marketing Lead: positioning, website, PLG surfaces, launch narrative.

## Phase 0: Stabilize the Truth

Timeline: Now to 4 weeks  
Theme: Make the platform trustworthy.

### Goals

1. Align code, schema, docs, and product claims.
2. Remove mock behavior from core workflows.
3. Fix public-facing workflows that are structurally wrong.

### Major Deliverables

1. Schema and edge function compatibility pass.
2. Fixed access request workflow.
3. Fixed compliance score workflow.
4. Real tenant and role resolution in app and dashboard.
5. Public messaging cleanup for unsupported claims.

### Proposed Owners

1. CTO: final architecture decisions.
2. Platform Lead: schema and edge function remediation.
3. App Lead: hardcoded tenant/user and mock-role removal.
4. Web Lead: site and portal alignment.
5. Product Marketing Lead: claim cleanup.

### Dependencies

1. Current schema must be treated as source of truth.
2. Function inventory must be completed before remediation.
3. Product must agree on which modules are production, beta, and concept.

### Acceptance Criteria

1. All critical edge functions compile and operate against current schema.
2. Rights requests no longer route through grievance plumbing.
3. Mobile and dashboard flows do not use hardcoded tenant/user/mock role data.
4. Product/developer pages no longer imply capabilities that are not productized.

## Phase 1: Rights, Grievance, and Consent Core

Timeline: Weeks 5-10  
Theme: Make DPDP obligations operational.

### Goals

1. Turn rights and grievance into flagship workflows.
2. Make consent capture and evidence reliable.
3. Add operator-grade SLA visibility.

### Major Deliverables

1. Rights workflow state machine.
2. Grievance workflow state machine.
3. OTP or equivalent identity verification layer.
4. Server-authoritative consent ledger hashing.
5. SLA timers, escalation states, and dashboard surfaces.
6. Branded public portal configuration.
7. Webhooks for customer-system integration.

### Proposed Owners

1. Product Lead: workflow and state-machine design.
2. Platform Lead: rights, consent, and webhook backend.
3. Web Lead: public portal and dashboard operator experience.
4. CTO: security review.

### Dependencies

1. Phase 0 schema cleanup.
2. Shared auth and tenant-resolution approach.
3. Stable event and audit model.

### Acceptance Criteria

1. Access, correction, erasure, nomination, and grievance are distinct lifecycle-managed workflows.
2. Sensitive requests require identity verification.
3. Consent artifacts are auditable and hash-chain integrity is server-enforced.
4. Operators can see overdue and at-risk requests.
5. Customer systems can receive webhook notifications.

## Phase 2: Discovery and Classification v1

Timeline: Weeks 11-16  
Theme: Make PrivacyKavach useful every day.

### Goals

1. Productize guided discovery.
2. Expand Indian data classification coverage.
3. Create a reviewable findings pipeline.

### Major Deliverables

1. Guided discovery v1 across mobile and web upload surfaces.
2. Expanded label set for key Indian IDs and business records.
3. Manual review queue for low-confidence findings.
4. Findings model with confidence, provenance, and next actions.
5. Initial connector framework contract.

### Proposed Owners

1. App Lead: mobile discovery experience.
2. Platform Lead: findings model and review queue.
3. Product Lead: classification taxonomy and workflows.

### Dependencies

1. Authenticated tenant context in discovery flows.
2. Consent and evidence primitives from Phase 1.
3. Basic observability for scan success/failure.

### Acceptance Criteria

1. Operators can run discovery against supported local sources and uploads.
2. Results show data category, confidence, and disposition.
3. Ambiguous results can be reviewed and resolved.
4. Classification accuracy is measured for top-priority labels.

## Phase 3: Evidence, Obligations, and the Daily Command Center

Timeline: Weeks 17-24  
Theme: Make the platform continuous.

### Goals

1. Build the compliance operating model.
2. Surface what changed, what is missing, and what must be fixed.
3. Tie evidence to obligations and controls.

### Major Deliverables

1. DPDP obligation catalog.
2. Controls and evidence model.
3. Compliance event stream.
4. Timeline UI.
5. Daily compliance dashboard.
6. Evidence bundles for audit and review.
7. Remediation tasks for missing evidence and violations.

### Proposed Owners

1. Platform Lead: obligation, control, evidence, and event models.
2. Web Lead: dashboard and timeline UI.
3. Product Lead: operator flows and success metrics.

### Dependencies

1. Reliable rights, consent, and discovery events.
2. Phase 2 findings model.
3. Queue/backfill mechanism for event generation where needed.

### Acceptance Criteria

1. Dashboard answers the five core questions: compliance today, changes, new risks, missing evidence, next fixes.
2. Timeline shows meaningful cross-domain events.
3. Audit bundles can be generated without manual cross-referencing.
4. Missing evidence and expired states create actionable tasks.

## Phase 4: Vendor and Data Flow Intelligence

Timeline: Months 7-9  
Theme: Make the platform enterprise-relevant without becoming enterprise-bloated.

### Goals

1. Add vendor-processing visibility.
2. Start mapping where data moves.
3. Prepare the substrate for compliance graph reasoning.

### Major Deliverables

1. Vendor registry and review workflow.
2. Data residency and DPA tracking.
3. Processing activity and application registry.
4. Data flow model v1.
5. Initial non-local connectors for one or two priority sources.

### Proposed Owners

1. Product Lead: vendor and processing workflow definition.
2. Platform Lead: registry models and connectors.
3. Web Lead: vendor and data flow visualization.

### Dependencies

1. Asset/application/dataset entities.
2. Event and evidence foundation.
3. Connector contract from Phase 2.

### Acceptance Criteria

1. Operators can register vendors and tie them to data processing.
2. Data flow relationships are visible for priority systems.
3. Missing vendor evidence and overdue reviews are surfaced.

## Phase 5: Public DPDP Readiness Wedge

Timeline: Months 8-10  
Theme: Create a low-friction acquisition surface.

### Goals

1. Generate fast public value.
2. Create a product-led entry point.
3. Support GTM without broadening into generic scanning promises.

### Major Deliverables

1. Public DPDP Readiness Check.
2. Observable website/app-policy scanner.
3. Plain-language report with remediation hints.
4. Lead-to-product conversion path.

### Proposed Owners

1. Product Marketing Lead: report framing and funnel.
2. Web Lead: public scanner experience.
3. Platform Lead: scan orchestration and report generation.

### Dependencies

1. Finalized public messaging.
2. Basic rule set for public signals.
3. Analytics and lead capture instrumentation.

### Acceptance Criteria

1. Users can get a report in minutes.
2. The report does not overclaim legal certainty.
3. Each issue maps to a paid-product next step where appropriate.

## Phase 6: Graph and Copilot Prerequisites

Timeline: Months 10-12  
Theme: Build explainable intelligence, not demo intelligence.

### Goals

1. Model relationships between obligations, evidence, data, vendors, and risks.
2. Build deterministic reasoning before LLM explanations.

### Major Deliverables

1. Graph projection layer in Postgres.
2. Deterministic rules engine.
3. Rule-backed violation explanations.
4. Copilot v1 design package.

### Proposed Owners

1. Product Architect: graph and reasoning design.
2. Platform Lead: graph projection and rules engine.
3. CTO: guardrails and scope control.

### Dependencies

1. Obligations, controls, evidence, and event model.
2. Asset/vendor/processing entities.
3. Stable acceptance tests for compliance results.

### Acceptance Criteria

1. The system can deterministically explain why a tenant is non-compliant.
2. Queries such as systems storing Aadhaar or vendors processing personal data are answerable from structured relationships.
3. Copilot is designed on top of rules and graph data, not free-form retrieval alone.

## What This Roadmap Explicitly Defers

1. Broad autonomous agent marketing.
2. Customer-facing ZK proof differentiation.
3. Full federated learning claims.
4. Massive connector breadth across every cloud and endpoint system.
5. Microservices decomposition.

## Operating Metrics by Phase

### Phase 0

1. Number of schema-function mismatches closed.
2. Number of mocked/hardcoded core flows removed.

### Phase 1

1. Rights request completion rate.
2. Median verification completion time.
3. Grievance and rights SLA breach rate.

### Phase 2

1. Discovery job completion rate.
2. Classification precision/recall for top labels.
3. Review-queue resolution time.

### Phase 3

1. Percentage of obligations with mapped controls.
2. Percentage of controls with current evidence.
3. Number of actionable daily remediation tasks generated.

### Phase 4

1. Vendors onboarded with complete profiles.
2. Processing activities linked to vendors and datasets.

### Phase 5

1. Readiness-check completion rate.
2. Visitor-to-lead conversion.
3. Lead-to-product activation.

### Phase 6

1. Deterministic rule coverage across key obligations.
2. Percentage of copilot questions answerable from structured data.

## Roadmap Success Condition

At the end of this roadmap, PrivacyKavach should be able to do three things convincingly:

1. Operate core DPDP workflows continuously.
2. Give customers a daily compliance command center instead of static reports.
3. Explain compliance posture using structured evidence rather than aspirational AI narratives.