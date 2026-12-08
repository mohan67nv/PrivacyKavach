# ADR-0001: Modular Monolith Over Microservices

**Status:** Accepted  
**Decided:** 2026-07-08  
**Review:** Revisit when team > 8 engineers or single service handles > 500k req/day

## Context

The architecture review identified that a small team building a compliance platform needs fast iteration speed and a shared data model. Multiple bounded contexts exist, but they share the same Postgres database and are deployed together.

## Decision

PrivacyKavach will be built as a modular monolith for at least the next 24 months. The code is organized by domain module (bounded context), but all modules deploy together and share one database.

## Why

1. Small team (1-4 engineers). Microservices require distributed systems expertise that adds overhead without benefit at this stage.
2. The compliance data model requires strong consistency across contexts (consent + evidence + rights all need to be in sync).
3. Shared Postgres with RLS gives tenant isolation without service mesh complexity.
4. Faster product iteration: no network contracts, no versioned APIs between services.
5. When modules need to separate, the domain boundaries already designed make that extraction clean.

## Alternatives Considered

1. Microservices from day one → rejected. Too much operational overhead.
2. Serverless functions only → partially used (Edge Functions) but not as complete service boundaries.

## Consequences

**Positive:** Fast iteration. Simple deployment. Low ops burden.  
**Negative:** Eventually, hot modules (consent delivery, scan jobs) may need independent scaling. Plan migration now by keeping modules cleanly separated.
