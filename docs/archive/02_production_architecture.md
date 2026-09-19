# PrivacyKavach Production Architecture
# 2031 Vision — Engineering Blueprint

Date: 2026-07-08  
Perspective: Design for where we need to be in 2031. Build incrementally toward it today.

---

## Guiding Architecture Principles (from Constitution)

```
✅ Privacy by Design          ✅ Security by Default
✅ Mobile First               ✅ Offline First
✅ API First                  ✅ Event Driven (where useful)
✅ AI Assisted, Not Dependent ✅ Human Explainability
✅ Zero Trust                 ✅ Data Minimization
✅ Solo Founder Maintainable  ✅ Domain Driven Design
```

---

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       CLIENT LAYER                                       │
│  ┌────────────────┐  ┌────────────────┐  ┌──────────────────────────┐  │
│  │  Flutter App   │  │  Next.js Web   │  │  Public Portals          │  │
│  │  (Operators)   │  │  (Dashboard)   │  │  (Rights / Grievance)    │  │
│  │  Mobile-First  │  │  Control Center│  │  White-labeled per tenant│  │
│  └───────┬────────┘  └───────┬────────┘  └────────────┬─────────────┘  │
└──────────┼────────────────────┼───────────────────────┼────────────────┘
           │                    │                        │
┌──────────▼────────────────────▼───────────────────────▼────────────────┐
│                     API GATEWAY LAYER                                    │
│              (Supabase Auth + Edge Functions + RLS)                      │
│  All requests authenticated. All tenant context resolved from JWT.       │
└──────────────────────────┬──────────────────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────────────────┐
│                    PLATFORM CORE (Modular Monolith)                      │
│                                                                          │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐        │
│  │ Identity   │  │ Discovery  │  │ Consent &  │  │ Rights &   │        │
│  │ Context    │  │ Context    │  │ Vault      │  │ Grievance  │        │
│  └────────────┘  └────────────┘  └────────────┘  └────────────┘        │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐        │
│  │ Evidence & │  │ Compliance │  │ Vendor &   │  │ AI &       │        │
│  │ Obligations│  │ Timeline   │  │ Integration│  │ Knowledge  │        │
│  └────────────┘  └────────────┘  └────────────┘  └────────────┘        │
└──────────────────────────┬──────────────────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────────────────┐
│                    DATA AND STORAGE LAYER                                │
│                                                                          │
│  ┌─────────────────────┐  ┌───────────────┐  ┌──────────────────────┐  │
│  │  PostgreSQL          │  │  Cloudflare   │  │  pgmq Queue          │  │
│  │  (Supabase)          │  │  R2 (Blobs)   │  │  (Async Jobs)        │  │
│  │  Primary truth store │  │  Encrypted    │  │  Retry / DLQ         │  │
│  └─────────────────────┘  └───────────────┘  └──────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Bounded Contexts (Domain Driven Design)

Each context owns its data. No context directly reads another's internal tables.
Cross-context interaction happens through events or explicit API calls.

### Context 1: Identity

Owns: tenants, profiles, roles, permissions, authenticator_sessions, departments.

Responsibilities:
1. Tenant provisioning and billing state.
2. User authentication and session management.
3. RBAC: super_admin, ca_partner, enterprise_owner, manager, staff, solo_owner.
4. CA-to-tenant relationship management.

2031 target: Organization hierarchy with sub-tenants, fine-grained permissions per workflow.

### Context 2: Discovery

Owns: pii_inventory (findings), scan_jobs, connectors, connector_credentials.

Responsibilities:
1. Scan execution (local, share-received, upload, external connector).
2. OCR, classification, confidence scoring.
3. Findings lifecycle: detected → reviewed → vaulted/rejected.
4. Connector registry and job scheduling.

2031 target: Continuous background scanning with adaptive scheduling, 20+ connector types.

### Context 3: Vault and Classification

Owns: encrypted blobs (R2), nonce/key metadata, vault_entries, secure_links.

Responsibilities:
1. Encrypt-before-upload discipline.
2. Per-tenant HKDF key derivation.
3. Secure viewer (decrypt-in-RAM only).
4. Secure link generation and enforcement.
5. Retention policy and deletion.

2031 target: Hardware-backed key management, time-locked encryption for retention.

### Context 4: Consent

Owns: consent_artifacts, consent_logs (hash chain), consent_templates, purpose_catalog.

Responsibilities:
1. Consent request initiation (WhatsApp, web, SDK).
2. Immutable consent ledger with server-authoritative hash chain.
3. Consent withdrawal and expiry.
4. Purpose-limitation enforcement.
5. Multilingual template rendering.

2031 target: Embedded consent SDK for web/mobile. Verifiable consent receipts via cryptographic proof.

### Context 5: Rights and Grievance

Owns: rights_requests, grievance_tickets, verification_sessions, sla_rules, notification_queue.

Responsibilities:
1. Rights request lifecycle (access, correction, erasure, nomination).
2. Identity verification before sensitive operations.
3. SLA tracking and escalation.
4. Operator workflow and webhook delivery.
5. Grievance intake and resolution.

2031 target: Fully automated rights processing pipeline with human-in-loop for edge cases.

### Context 6: Evidence and Obligations

Owns: obligations_catalog, controls, evidence_items, evidence_bundles, compliance_reports.

Responsibilities:
1. DPDP obligation catalog with applicability rules.
2. Controls mapped to obligations.
3. Evidence items: current/stale/missing/failed.
4. Evidence bundle generation for auditors.
5. Compliance score computation from evidence state.

2031 target: Real-time evidence monitoring, automated evidence collection from workflow events.

### Context 7: Compliance Timeline and Memory

Owns: compliance_events, compliance_snapshots, event_metadata.

Responsibilities:
1. Append-only event stream from all contexts.
2. Timeline query APIs.
3. Compliance memory (historical state per tenant).
4. Current-state snapshots for performance.

2031 target: Full organizational memory, predictive compliance alerts, trend analysis.

### Context 8: Vendor and Integration

Owns: vendors, vendor_reviews, processing_activities, assets, applications, connectors_config.

Responsibilities:
1. Vendor master registry.
2. Processing-activity and asset mapping.
3. DPA and certification tracking.
4. Third-party risk posture.
5. Integration connectors for external systems.

2031 target: Automated vendor risk scoring, continuous DPA monitoring, breach monitoring.

### Context 9: AI and Knowledge

Owns: knowledge_nodes, knowledge_edges, compliance_rules, copilot_sessions, recommendations.

Responsibilities:
1. Graph-ready entity projections.
2. Deterministic rules engine for compliance decisions.
3. LLM explanation layer over rule outputs.
4. Recommendations and next-best-action.

2031 target: Full DPDP knowledge graph, conversational copilot with cited evidence, autonomous remediation tasks.

---

## Service Boundaries and Communication

### Within Monolith

1. Same-process function calls with domain events for side effects.
2. Events published to pgmq for async fan-out (notification, evidence update, timeline entry).
3. No raw cross-context table access.

### Cross-Surface (App → Platform)

1. App → Supabase PostgREST (authenticated, RLS enforced).
2. App → Edge Functions (for operations that need server-side logic or external calls).

### External Systems

1. Edge Functions → Cloudflare R2 (presigned URLs, no direct client access to R2 credentials).
2. Edge Functions → WhatsApp (Gupshup/Meta API via server side only).
3. Edge Functions → Webhook endpoints (tenant-configured).
4. Edge Functions → SMS/OTP providers.

---

## Deployment Architecture

### Current (Supabase-hosted)

```
Vercel/Cloudflare Pages  ←→  Supabase Auth + PostgREST
                         ←→  Supabase Edge Functions (Deno)
                         ←→  Supabase PostgreSQL
                         ←→  Cloudflare R2
```

### 2031 Target (same core, hardened)

```
Cloudflare Pages  ←→  Supabase (self-hosted option for enterprise)
                  ←→  Edge Functions (multi-region)
                  ←→  PostgreSQL (Supavisor connection pooling)
                  ←→  R2 (India region)
                  ←→  pgmq (background jobs)
                  ←→  Observability: Axiom/Datadog
```

### Mobile

```
Flutter App  →  Supabase Auth
             →  PostgREST (tenant-scoped)
             →  Edge Functions (for secure operations)
             →  R2 (presigned via edge function only)
             →  Local SQLite (offline queue + cache)
```

---

## Event Model (Compliance Event Backbone)

Every important action in the system publishes a compliance event.

```typescript
interface ComplianceEvent {
  id: string;               // UUID
  tenant_id: string;        // Always tenant-scoped
  event_type: EventType;    // Enum (see below)
  actor_id: string;         // User who triggered this
  actor_role: string;       // Role at time of action
  subject_type: string;     // 'document' | 'consent' | 'request' | 'vendor'
  subject_id: string;       // ID of affected entity
  payload: Record<string, unknown>; // Context-specific data
  occurred_at: string;      // ISO timestamp
  ip_address?: string;
  device_id?: string;
  immutable: boolean;       // If true, logged to append-only ledger
}
```

### Core Event Types

```
Discovery:
  document.detected
  document.classified
  document.vaulted
  document.deleted
  document.accessed
  document.shared

Consent:
  consent.requested
  consent.granted
  consent.denied
  consent.withdrawn
  consent.expired
  consent.renewed

Rights:
  rights.request_created
  rights.verified
  rights.fulfilled
  rights.rejected
  rights.overdue
  rights.escalated

Grievance:
  grievance.submitted
  grievance.acknowledged
  grievance.resolved
  grievance.closed

Evidence:
  evidence.created
  evidence.updated
  evidence.expired
  evidence.bundle_generated

Vendor:
  vendor.added
  vendor.reviewed
  vendor.risk_changed
  vendor.dpa_updated

Compliance:
  compliance.score_updated
  compliance.obligation_violated
  compliance.obligation_resolved
  compliance.risk_detected

System:
  policy.updated
  regulation.updated
  user.added
  user.removed
  key.rotated
```

---

## Queue Architecture (pgmq)

Use pgmq as the internal message queue. It lives inside Postgres, so no additional infrastructure.

### Queue Names

| Queue | Purpose | Consumers |
|---|---|---|
| consent_delivery | Deliver consent requests via WhatsApp/SMS | trigger-consent-bot |
| webhook_delivery | Deliver webhook events to tenant endpoints | webhook-dispatcher |
| evidence_compute | Trigger evidence updates after compliance events | evidence-engine |
| timeline_write | Write events to compliance timeline | timeline-writer |
| notification_send | Send operator notifications | notification-service |
| retention_check | Scheduled retention policy enforcement | retention-enforcer |
| scan_job | Discovery connector scan jobs | connector-worker |

### Message Shape

```typescript
interface QueueMessage<T> {
  message_id: string;
  queue_name: string;
  created_at: string;
  visible_at: string;     // For delayed processing
  attempt: number;        // Retry count
  max_attempts: number;   // Default 5
  payload: T;
}
```

---

## Workflow Engine Design

Workflows are explicit state machines, not implicit code paths.

Every workflow has:
1. States (pending, in_progress, fulfilled, rejected, overdue, escalated).
2. Transitions with guards (what triggers the transition).
3. Actions (what happens on each transition).
4. SLA timers (when is it overdue).
5. Evidence (what proof is created).

Example: Rights Request Workflow

```
created
  → [identity verified] → verified
  → [verification failed] → unverifiable

verified
  → [operator starts processing] → in_progress
  → [SLA exceeded] → overdue

in_progress
  → [fulfilled] → completed
  → [rejected with reason] → rejected
  → [SLA exceeded] → overdue

overdue
  → [operator resolves] → completed
  → [escalated] → escalated

completed → [archived after 90 days] → archived
```

---

## Rules Engine Architecture

Compliance decisions are deterministic. AI explains; rules decide.

```
Rule Definition:
  id: string
  obligation_id: string        // References DPDP obligation
  condition: Expression        // Evaluated against evidence state
  severity: 'critical' | 'high' | 'medium' | 'low'
  violation_message: string
  remediation_hint: string
  evidence_required: string[]  // What evidence satisfies this rule

Evaluation:
  Input: Tenant evidence state
  Output: [RuleViolation | RulePassed][]

Example Rule:
  id: "DPDP-006-01"
  obligation: "Section 6 - Consent required before processing"
  condition: "pii_inventory.consent_status = 'pending' AND age > 24h"
  severity: "critical"
  message: "Processing personal data without valid consent"
  remediation: "Collect consent via WhatsApp bot or secure web link"
```

---

## Privacy Engine Design

Every data storage decision is governed by privacy defaults.

### Zero-PII-by-Default

| Data | Storage approach |
|---|---|
| Phone numbers | SHA-256 hash with per-tenant salt |
| Document content | Never stored. Only encrypted blob in R2. |
| Names | Only when strictly required. Hashed in audit logs. |
| Aadhaar/PAN | Never extracted to DB. Only document type + hash. |
| IP addresses | Stored for audit only. Rotated after retention window. |
| Device IDs | Anonymous token, not real device ID. |

### Key Architecture

```
Tenant Master Key → Stored in FlutterSecureStorage (mobile)
                  → Stored in Supabase Vault (server-side for edge function access)

File DEK → HKDF(master_key, file_nonce, 'kavach-file-encryption')
         → Never stored. Derived on demand.

Consent signing key → Ed25519 per tenant
                    → Used to sign consent artifact hashes
```

---

## Observability Architecture (Minimum Viable)

Phase 1 target: Every critical workflow has observable signals.

### Log Structure

```typescript
interface StructuredLog {
  correlation_id: string;  // Flows across app → edge → DB
  tenant_id: string;
  user_id: string;
  service: string;         // 'flutter_app' | 'dashboard' | 'edge_fn_name'
  level: 'info' | 'warn' | 'error' | 'security';
  event: string;           // Machine-readable event name
  message: string;
  duration_ms?: number;
  error?: string;
  metadata?: Record<string, unknown>;
  timestamp: string;
}
```

### Critical Flows to Instrument (Phase 1)

1. Document upload start → success/failure.
2. Consent request sent → delivered/failed.
3. Rights request created → verified → fulfilled.
4. Secure link accessed → viewed/expired/blocked.
5. Webhook delivery → success/retry/dead-letter.
6. Auth failures.
7. RLS policy denials (security events).

---

## Scalability Notes

### Near-term bottlenecks (0-12 months)

Not scale. Reliability.

1. Synchronous hash-chain computation on every consent insert — offload to queue.
2. Long-running scans blocking mobile UI — run on WorkManager background tasks.
3. R2 presigned URL generation — cache per-session to reduce edge function calls.

### Medium-term (12-24 months)

1. Add materialized compliance score views (update via trigger or scheduled job).
2. Partition compliance_events table by tenant_id + month.
3. Supavisor already provides connection pooling.

### Long-term (2031)

1. Read replicas for analytics queries.
2. Event archival strategy for compliance_events older than retention window.
3. Optional: dedicated graph store if Postgres projection performance degrades at scale.
