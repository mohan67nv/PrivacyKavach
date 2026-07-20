# ADR-0044: Policy Completion + Discovery (S3.4)

**Status:** Accepted  
**Date:** 2026-07-13  
**Sprint:** S3.4  
**Phase:** 3 — Intelligence Layer  
**Milestone:** M3 — Phase 3 Complete

## Context

The policy engine (B7) needs to support all 8 policy families with cited evaluations, versioned provenance, and obligations that drive downstream systems (A6 retention, score, recommendations). On-device Discovery needs to scan user-selected local sources for PII with permission, cadence, battery, and pause/resume controls.

## Decision

### Policy Families (8)

All privacy-relevant rule families:

1. `retention` — how long data may be kept
2. `consent` — consent requirements per processing purpose
3. `encryption` — encryption requirements by data class
4. `sharing` — sharing restrictions and approval gates
5. `deletion` — deletion obligations and timelines
6. `storage` — storage location and residency rules
7. `audit` — audit access and logging requirements
8. `classification` — classification review and reclassification triggers

### Cited Evaluations

Every policy evaluation produces citations back to the policy rule (name, version) and optionally the regulation it implements. This is the "WHY" — users can trace any obligation back to the rule and regulation that created it.

### Conflict Resolution

When multiple policies match, resolution follows one of 4 strategies (default: `most_restrictive`): most_restrictive, most_permissive, explicit_priority, newest_wins. Most-restrictive is the default because a privacy engine that resolves permissively is a liability.

### Obligations

Evaluations produce obligations that drive downstream systems:

**Types (8):** retain_until, delete_after, encrypt, require_consent, restrict_sharing, audit_access, reclassify, notify_breach

**Targets (5):** document (A6 retention), score (B8 recompute), recommendation (insight feed), notification (inbox), deletion_request (rights workflow)

**Statuses (6):** pending → active → fulfilled/violated/overdue/waived

### Discovery (BETA)

On-device scanning of user-selected local sources for PII.

**Sources (5):** photos_gallery, downloads_folder, documents_folder, custom_folder, screenshots

**Cadences (4):** manual, daily, weekly, on_change

**Battery Modes (3):** unrestricted, charging_only, above_50_percent — discovery respects device battery state

**Pause/Resume:** Users can pause a running scan at any time with a reason. Resume continues from where it left off.

**Permission:** Discovery requires explicit user permission per source. `discovery.permission_denied` event fires if permission is revoked.

### RPC (14 endpoints)

Policy: createPolicy, updatePolicy, retirePolicy, evaluatePolicy, getEvaluations, getObligations, fulfillObligation, waiveObligation

Discovery: createDiscoveryConfig, updateDiscoveryConfig, startDiscovery, pauseDiscovery, resumeDiscovery, getDiscoveryRuns

### Schema (6 tables)

- `policy_rules` — Versioned policy rules with family/scope/obligations
- `policy_evaluations` — Evaluation results with verdict
- `evaluation_citations` — Per-evaluation citations to policy+regulation
- `obligations` — Active obligations with status lifecycle
- `discovery_configs` — Per-user discovery source configurations
- `discovery_runs` — Discovery scan run history

### Events (14)

policy.rule_created, policy.rule_updated, policy.rule_retired, policy.evaluated, policy.violation_detected, obligation.created, obligation.fulfilled, obligation.violated, obligation.waived, discovery.scan_started, discovery.scan_completed, discovery.scan_paused, discovery.pii_found, discovery.permission_denied

## Consequences

- All 8 policy families are evaluable with cited provenance and versioning
- Obligations drive A6/score/recommendations — policies create action, not just verdicts
- Most-restrictive conflict resolution by default — the engine errs on the side of privacy
- Discovery respects user permission, battery state, and cadence — never scans without consent
- Pause/resume gives users full control over device resource usage
- D15 compliance maintained — events carry workspace_id only
