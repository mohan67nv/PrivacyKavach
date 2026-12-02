# ADR-0006: Event-Sourced Compliance Memory

**Status:** Accepted  
**Decided:** 2026-07-08

## Context

Compliance is not a point-in-time state. Regulators ask "what happened and when." Customers need to see historical compliance trends. AI needs history to reason about patterns.

## Decision

All significant compliance actions are recorded as immutable events in `compliance_events`. The current compliance state is derived from these events (or maintained as a materialized snapshot for performance).

## Why

1. Event history is the primary value of a compliance platform. It cannot be retroactively deleted or modified.
2. Events enable the compliance timeline UI.
3. Events are the input to compliance memory and future copilot context.
4. Append-only events protect against "cover-up" — common in compliance failures.

## Implementation Note

Start simple: `compliance_events` table with partition by `tenant_id`. Do not introduce Kafka or event streaming infrastructure in Phase 0-2. pgmq handles async fan-out.

## Consequences

**Positive:** Full audit trail. Timeline-enabled. Future AI substrate.  
**Negative:** Events table grows indefinitely. Implement archival strategy after Phase 2.
