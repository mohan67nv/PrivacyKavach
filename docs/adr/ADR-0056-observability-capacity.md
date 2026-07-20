# ADR-0056: S6.1 Observability + Capacity

**Status:** Accepted  
**Date:** 2026-07-15  
**Sprint:** S6.1  
**Phase:** 6 — GA Hardening & Launch

## Context

Phase 6 requires proving the system is healthy and can be reasoned about under projected load. §11.2 mandates: "SLOs/tracing/crash reporting live; mobile and web budgets, event/job lag, search, hydration, RLS and projected load profiles pass; AI-cost-per-DAU observable."

## Decision

### SLO Framework
- 5 SLO types: availability, latency_p50, latency_p99, error_rate, throughput
- Configurable per workspace with evaluation windows (default 24h)
- Breach detection with audit events

### Performance Budget System
- 7 domains: mobile_cold_start, mobile_frame, web_fcp, web_lcp, web_ttfb, bundle_size, ai_inference
- 4 statuses: within → warning → breached (+ exempted for acknowledged exceptions)
- Warning threshold configurable (default 80%)

### Crash Reporting
- 4 severity levels: low, medium, high, fatal
- Resolution tracking with timestamps
- Device info for mobile crash correlation

### Lag Monitoring
- 5 sources: event_backbone, job_queue, search_index, hydration, rls_check
- Per-source threshold with breach detection
- Configurable alert threshold (default 5000ms)

### Load Profiling
- 5 tiers: idle, normal, peak, stress, overload
- CPU/memory/concurrent users/RPS tracking
- Capacity alerting

### AI Cost Observability
- Per-DAU cost tracking with model attribution
- Period-based aggregation

## Consequences

- 5 new tables (all RLS-enabled): slo_definitions, budget_entries, crash_reports, lag_metrics, load_profiles
- 14 RPC endpoints covering all observability dimensions
- 14 events on domain/audit/analytics lanes
- 4 preferences for configuration
