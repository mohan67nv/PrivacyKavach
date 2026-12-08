# ADR-0011: Compliance Event Partitioning

**Status:** Accepted (design decision, implement when table exceeds 1M events)  
**Decided:** 2026-07-08

## Context

`compliance_events` is append-only and grows indefinitely. Without partitioning, queries will degrade over time.

## Decision

Partition `compliance_events` by `tenant_id` (list partitioning). Add date-range partitioning per tenant when any single tenant exceeds 100k events.

## Implementation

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

## Consequences

**Positive:** Queries against a single tenant's events are fast.  
**Negative:** Dynamic partition creation needed as new tenants join. Use a function to auto-create.
