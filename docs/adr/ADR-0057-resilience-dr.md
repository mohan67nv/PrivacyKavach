# ADR-0057: S6.2 Resilience & Disaster Recovery

**Status:** Accepted  
**Date:** 2026-07-15  
**Sprint:** S6.2  
**Phase:** 6 — GA Hardening & Launch

## Context

As part of Phase 6, we must prove the platform can withstand degradation of critical and non-critical components. §11.2 mandates: "AI/R2/realtime/connector/job degradation drills pass; backup verification and RPO/RTO projections align."

## Decision

### Degradation State Management
- Targets: ai_gateway, r2_storage, realtime_ws, connector_sync, job_queue.
- Modes: healthy, degraded, circuit_open, failover, manual_bypass.
- Tracks when degradations are detected, acknowledged, and resolved.

### Resilience Drills
- Types: failover, degradation, restore, projection_rebuild, chaos.
- Status tracking ensures drills are scheduled, run, and formally passed/failed.

### Backup Policies & Records
- Targets: postgres, r2_objects, event_log, key_boundary, vault_metadata.
- RPO/RTO Classes: critical_1h, standard_4h, relaxed_24h, archival_72h.
- Records backup executions with size, status, and verification timestamps.

### Restore Process Tracking
- Stages: initiated, validating, restoring, verifying, completed, failed.
- Ties back to a specific backup record for full auditability.

## Consequences

- 5 new tables: `degradation_states`, `drill_executions`, `backup_policies`, `backup_records`, `restore_processes` (all RLS-enabled).
- 14 RPC endpoints for managing resilience states, drills, backups, and restores.
- 14 events emitted on domain and audit lanes.
- Flutter domain model created to mirror the contract.
