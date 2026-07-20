# PrivacyKavach Architecture Decision Records (ADR)
# 2031 Vision — Engineering Decisions Log

Date: 2026-07-08  
Format: Title | Status | Context | Decision | Consequences | Revisit When

---

## ADR-001: Modular Monolith Over Microservices

**Status:** Accepted  
**Decided:** 2026-07-08  
**Review:** Revisit when team > 8 engineers or single service handles > 500k req/day

### Context

The architecture review identified that a small team building a compliance platform needs fast iteration speed and a shared data model. Multiple bounded contexts exist, but they share the same Postgres database and are deployed together.

### Decision

PrivacyKavach will be built as a modular monolith for at least the next 24 months. The code is organized by domain module (bounded context), but all modules deploy together and share one database.

### Why

1. Small team (1-4 engineers). Microservices require distributed systems expertise that adds overhead without benefit at this stage.
2. The compliance data model requires strong consistency across contexts (consent + evidence + rights all need to be in sync).
3. Shared Postgres with RLS gives tenant isolation without service mesh complexity.
4. Faster product iteration: no network contracts, no versioned APIs between services.
5. When modules need to separate, the domain boundaries we've already designed make that extraction clean.

### Alternatives Considered

1. Microservices from day one → rejected. Too much operational overhead.
2. Serverless functions only → partially used (Edge Functions) but not as complete service boundaries.

### Consequences

**Positive:** Fast iteration. Simple deployment. Low ops burden.  
**Negative:** Eventually, hot modules (consent delivery, scan jobs) may need independent scaling. Plan migration now by keeping modules cleanly separated.

---

## ADR-002: PostgreSQL as Primary Data Store (via Supabase)

**Status:** Accepted  
**Decided:** 2026-07-08  
**Review:** Revisit if compliance event volume exceeds 10M events/tenant/year

### Context

The platform needs strong consistency for audit trails, compliance evidence, and consent ledgers. It also needs full-text search, JSONB for flexible schemas, and event-sourcing patterns.

### Decision

PostgreSQL (via Supabase) is the single source of truth. No additional databases in Phase 0-3.

### Why

1. RLS gives tenant isolation at the database layer — a compliance product must trust this.
2. pgmq provides an in-database queue, removing Redis dependency.
3. pgvector enables semantic search for future copilot without adding a vector DB.
4. JSONB handles flexible schemas for consent artifacts and compliance events.
5. Triggers can maintain hash chains and audit logs server-side.
6. Supabase provides Edge Functions, Auth, and Storage on top of Postgres.

### Alternatives Considered

1. Separate graph database for knowledge graph → rejected for Phase 1-3. Postgres projections are sufficient.
2. Redis for queues → rejected. pgmq inside Postgres is simpler and consistent.
3. MongoDB → rejected. Schema flexibility at the cost of ACID guarantees is wrong for a compliance product.

### Consequences

**Positive:** Simple stack. ACID compliance. Strong RLS.  
**Negative:** Postgres partitioning strategy needed at scale. Large JSONB queries need careful indexing.

---

## ADR-003: Server-Side Consent Hash Chain Integrity

**Status:** Accepted  
**Decided:** 2026-07-08  
**Replaces:** Existing split client+server approach

### Context

The current code computes consent log hashes in the Flutter app (supabase_service.dart createConsentLog). The trigger-consent-bot Edge Function also inserts consent_log records without computing hashes. This creates integrity gaps.

### Decision

Consent log hash chain computation will be moved entirely server-side. A Postgres function (or Edge Function called from all write paths) computes the hash chain on every consent_log insert.

### Why

1. The hash chain only provides integrity guarantees if all writes go through the same hash-chain logic.
2. The mobile app can be decompiled. If it computes hashes, attackers can fake a valid-looking hash chain.
3. Server-side integrity is auditable and testable independently of any client.
4. Postgres triggers are the cleanest enforcement point.

### Implementation

```sql
CREATE OR REPLACE FUNCTION compute_consent_hash_chain()
RETURNS TRIGGER AS $$
DECLARE
  previous_hash text;
  new_hash text;
BEGIN
  -- Get the previous hash for this tenant
  SELECT log_hash_sha256 INTO previous_hash
  FROM consent_logs
  WHERE tenant_id = NEW.tenant_id
  ORDER BY created_at DESC
  LIMIT 1;
  
  IF previous_hash IS NULL THEN
    previous_hash := 'GENESIS';
  END IF;
  
  -- Compute new hash
  new_hash := encode(
    sha256((previous_hash || NEW.action || NEW.created_at::text)::bytea),
    'hex'
  );
  
  NEW.previous_log_hash := previous_hash;
  NEW.log_hash_sha256 := new_hash;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER consent_log_hash_chain
  BEFORE INSERT ON consent_logs
  FOR EACH ROW EXECUTE FUNCTION compute_consent_hash_chain();
```

### Consequences

**Positive:** Integrity is guaranteed regardless of which client writes the record.  
**Negative:** Remove hash computation from app-side code to avoid duplication.

---

## ADR-004: Flutter for Mobile (Preserve)

**Status:** Accepted  
**Decided:** Original decision  
**Review:** Revisit if Kotlin Multiplatform proves materially better for native scanner integration

### Context

The mobile app uses Flutter with Dart. The native scanner uses C++ via NDK. The decision to use Flutter is already made and the app is partially built.

### Decision

Flutter stays. Do not rewrite in native Android/iOS or React Native.

### Why

1. Significant existing implementation. Rewriting would cost 3-4 months.
2. Flutter's cross-platform nature means iOS expansion later requires minimal work.
3. Dart is productive for UI-heavy compliance workflows.
4. C++ NDK scanner is already written and partially functional.
5. Riverpod state management is appropriate for this complexity level.

### Consequences

**Positive:** No rewrite cost. Cross-platform for future iOS.  
**Negative:** Some native integrations (Keystore, biometrics) require platform channels. These are already in place.

---

## ADR-005: Offline-First with Background Sync Queue

**Status:** Accepted  
**Decided:** 2026-07-08

### Context

Target users (CAs, diagnostic labs, small hospitals) often work in areas with intermittent connectivity. The app must remain useful when offline and sync reliably when connectivity returns.

### Decision

The mobile app will maintain a local SQLite-backed operation queue. All writes that require network are queued locally and processed by WorkManager with exponential backoff.

### Why

1. Indian mobile networks are unreliable, especially in tier 2-3 cities.
2. Document scanning and classification are local operations that should not wait for network.
3. Encryption happens locally before any upload attempt.
4. WorkManager respects battery and network constraints.

### Queue Design

```
LocalOperationQueue (SQLite)
  → upload_pending: { local_path, encrypted_blob, metadata }
  → consent_request_pending: { inventory_id, phone, language }
  → event_pending: { event_type, payload, occurred_at }

WorkManager task runs when: network available + battery not critical
  → Processes queue in order
  → Marks items complete or schedules retry with backoff
```

### Consequences

**Positive:** App works offline. No lost uploads.  
**Negative:** Local queue needs size limits and cleanup to prevent storage bloat.

---

## ADR-006: Event-Sourced Compliance Memory

**Status:** Accepted  
**Decided:** 2026-07-08

### Context

Compliance is not a point-in-time state. Regulators ask "what happened and when." Customers need to see historical compliance trends. AI needs history to reason about patterns.

### Decision

All significant compliance actions are recorded as immutable events in compliance_events. The current compliance state is derived from these events (or maintained as a materialized snapshot for performance).

### Why

1. Event history is the primary value of a compliance platform. It cannot be retroactively deleted or modified.
2. Events enable the compliance timeline UI.
3. Events are the input to compliance memory and future copilot context.
4. Append-only events protect against "cover-up" — common in compliance failures.

### Implementation Note

Start simple: compliance_events table with partition by tenant_id. Do not introduce Kafka or event streaming infrastructure in Phase 0-2. pgmq handles async fan-out.

### Consequences

**Positive:** Full audit trail. Timeline-enabled. Future AI substrate.  
**Negative:** Events table grows indefinitely. Implement archival strategy after Phase 2.

---

## ADR-007: Postgres Graph Projections Over Dedicated Graph Database

**Status:** Accepted  
**Decided:** 2026-07-08  
**Review:** Revisit if graph queries exceed 100ms at p95 for a single tenant

### Context

The DPDP knowledge graph requires entity-relationship traversal (e.g., "which systems store Aadhaar"). The architecture prompts proposed a knowledge graph.

### Decision

Use Postgres knowledge_nodes and knowledge_edges projection tables. Do not add Neo4j, Amazon Neptune, or any dedicated graph database in Phase 0-3.

### Why

1. The compliance graph is not deeply recursive. Most queries are 2-3 hops.
2. Postgres with proper indexes handles 2-3 hop traversals efficiently at SMB scale.
3. Adding a graph database adds operational complexity for a small team.
4. If scale requires it, the node/edge model can be migrated to a graph store without changing business logic.
5. Using pgvector alongside this enables vector search for semantic copilot queries.

### Migration Path if Needed

```
Phase 4+: If queries exceed 100ms for common traversals at p95, consider:
1. Materialized traversal views for the most common queries
2. Or: extract to pg_graphql or dedicated Neo4j for specific use cases only
```

### Consequences

**Positive:** Simple stack. Low operational burden. Easy to start.  
**Negative:** Deep graph traversals (5+ hops) will be slow. Not expected in current use cases.

---

## ADR-008: Rules Engine Before LLM Copilot

**Status:** Accepted  
**Decided:** 2026-07-08

### Context

The temptation is to ship an LLM-powered compliance assistant early because it looks impressive. However, without a reliable rules engine and compliance graph, the LLM will hallucinate compliance verdicts.

### Decision

No LLM-facing compliance copilot will be shipped until:

1. The DPDP obligation catalog is complete and active.
2. The rules engine produces reliable, tested violation outputs.
3. The knowledge graph projection is in place.
4. Compliance score calculation is deterministic and tested.

### Why

1. A compliance product that gives incorrect compliance verdicts creates legal liability.
2. LLMs cannot reliably interpret DPDP regulations without grounding in structured data.
3. Rules + graph together provide the context the LLM needs to give accurate answers.
4. Customer trust is more important than impressive demos.

### What This Means

```
AI classification (Phase 1): ALLOWED — classifying document types is not legal advice
Plain-language risk explanation (Phase 2): ALLOWED if grounded in rules output
Copilot Q&A (Phase 4): ALLOWED after graph and rules are production-ready
```

### Consequences

**Positive:** Copilot will be trustworthy when it ships.  
**Negative:** Delayed by approximately 6-9 months compared to shipping LLM immediately.

---

## ADR-009: Minimum-PII Architecture (Not Absolute Zero-PII)

**Status:** Accepted  
**Decided:** 2026-07-08

### Context

The absolute Zero-PII architecture (store only hashes, never anything reversible) would make rights fulfillment, legal compliance, and customer support impossible. However, storing maximum PII is also wrong.

### Decision

Store the minimum PII necessary for each workflow. Use hashing for identifiers wherever reversal is not required. Keep reversible PII in the narrowest possible scope with strict access controls.

### Rules

```
Phone numbers: Hash for audit logs. Store raw only in consent_artifacts (needed for WhatsApp delivery). Masked in dashboard views.
Email: Store in rights_requests and grievances (required for legal workflow). Hashed in audit logs.
Document content: Never in DB. Only encrypted blob in R2.
Names: Not required. Only in rights/grievance intake where legally required.
IP addresses: Store for security audit. Purge after 90 days.
Aadhaar/PAN numbers: Document type label only. Number itself never stored.
```

### Consequences

**Positive:** Lower breach exposure. Better trust posture. Easier DPDP compliance.  
**Negative:** Some customer support scenarios become harder. Mitigated by verification workflows.

---

## ADR-010: Supabase Edge Functions as API Layer

**Status:** Accepted  
**Decided:** Original decision  
**Review:** Revisit if cold-start latency becomes a customer-visible problem

### Context

The backend logic runs in Supabase Edge Functions (Deno TypeScript). This is the existing approach and partially implemented.

### Decision

Continue using Edge Functions for all server-side business logic that requires:
1. External API calls (WhatsApp, SMS, R2, webhooks).
2. Operations needing service-role access (bypass RLS for system operations).
3. Complex multi-step transactions.

Use Supabase PostgREST directly (via Supabase client) for simple CRUD with RLS.

### Why

1. Edge Functions colocate with Supabase. Low latency for DB operations.
2. Deno is secure by default and familiar enough.
3. Avoids running a separate Node.js API server.
4. Supabase handles auth, PostgREST, and function deployment as one system.

### Migration Path

If Edge Function limitations become blocking (e.g., long-running jobs, memory limits), extract those specific functions to a separate Node.js/Bun service. Do not replace the whole layer.

### Consequences

**Positive:** Simple deployment. Single platform.  
**Negative:** Cold starts. Deno ecosystem is narrower than Node. Limited to 50MB memory.

---

## ADR-011: Compliance Event Partitioning

**Status:** Accepted (design decision, implement when table exceeds 1M events)  
**Decided:** 2026-07-08

### Context

compliance_events is append-only and grows indefinitely. Without partitioning, queries will degrade.

### Decision

Partition compliance_events by tenant_id (list partitioning). Add date-range partitioning per tenant when any single tenant exceeds 100k events.

### Implementation

```sql
-- Partition by tenant_id
CREATE TABLE compliance_events (...)
  PARTITION BY LIST (tenant_id);

-- For each tenant:
CREATE TABLE compliance_events_tenant_{id}
  PARTITION OF compliance_events
  FOR VALUES IN ('{tenant_id}');
```

For large tenants with years of data, add date range sub-partitioning.

### Consequences

**Positive:** Queries against a single tenant's events are fast.  
**Negative:** Dynamic partition creation needed as new tenants join. Use a function to auto-create.
