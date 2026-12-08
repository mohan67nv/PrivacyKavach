# ADR-0002: PostgreSQL as Primary Data Store (via Supabase)

**Status:** Accepted  
**Decided:** 2026-07-08  
**Review:** Revisit if compliance event volume exceeds 10M events/tenant/year

## Context

The platform needs strong consistency for audit trails, compliance evidence, and consent ledgers. It also needs full-text search, JSONB for flexible schemas, and event-sourcing patterns.

## Decision

PostgreSQL (via Supabase) is the single source of truth. No additional databases in Phase 0-3.

## Why

1. RLS gives tenant isolation at the database layer — a compliance product must trust this.
2. pgmq provides an in-database queue, removing Redis dependency.
3. pgvector enables semantic search for future copilot without adding a vector DB.
4. JSONB handles flexible schemas for consent artifacts and compliance events.
5. Triggers can maintain hash chains and audit logs server-side.
6. Supabase provides Edge Functions, Auth, and Storage on top of Postgres.

## Alternatives Considered

1. Separate graph database for knowledge graph → rejected for Phase 1-3. Postgres projections are sufficient.
2. Redis for queues → rejected. pgmq inside Postgres is simpler and consistent.
3. MongoDB → rejected. Schema flexibility at the cost of ACID guarantees is wrong for a compliance product.

## Consequences

**Positive:** Simple stack. ACID compliance. Strong RLS.  
**Negative:** Postgres partitioning strategy needed at scale. Large JSONB queries need careful indexing.
