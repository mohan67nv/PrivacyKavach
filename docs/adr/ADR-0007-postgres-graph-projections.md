# ADR-0007: Postgres Graph Projections Over Dedicated Graph Database

**Status:** Accepted  
**Decided:** 2026-07-08  
**Review:** Revisit if graph queries exceed 100ms at p95 for a single tenant

## Context

The DPDP knowledge graph requires entity-relationship traversal (e.g., "which systems store Aadhaar"). The architecture proposed a knowledge graph.

## Decision

Use Postgres `knowledge_nodes` and `knowledge_edges` projection tables. Do not add Neo4j, Amazon Neptune, or any dedicated graph database in Phase 0-3.

## Why

1. The compliance graph is not deeply recursive. Most queries are 2-3 hops.
2. Postgres with proper indexes handles 2-3 hop traversals efficiently at SMB scale.
3. Adding a graph database adds operational complexity for a small team.
4. If scale requires it, the node/edge model can be migrated to a graph store without changing business logic.
5. Using pgvector alongside this enables vector search for semantic copilot queries.

## Migration Path if Needed

```
Phase 4+: If queries exceed 100ms for common traversals at p95, consider:
1. Materialized traversal views for the most common queries
2. Or: extract to dedicated Neo4j for specific use cases only
```

## Consequences

**Positive:** Simple stack. Low operational burden. Easy to start.  
**Negative:** Deep graph traversals (5+ hops) will be slow. Not expected in current use cases.
