# ADR-0036: Privacy Score + Privacy Center (B8)

**Status:** Accepted  
**Date:** 2026-07-13  
**Sprint:** S2.4  
**Bounded Context:** B8 Privacy Score  

## Context

Users need a quantitative, explainable view of their privacy posture — not just a number but attribution for what drives it and actionable recommendations to improve it. The platform already emits domain events from consent (A5), document lifecycle (A6), scanner (A3), and retention/sharing subsystems. B8 consumes those events to recompute a privacy score.

## Decision

### Signal-based scoring

12 signals across 7 categories evaluate distinct privacy dimensions. Each signal produces a subscore (0–100), weight, and attribution string. The weighted sum yields a total score and letter grade (A–F).

| Signal | Category | Default Weight |
|---|---|---|
| consent_coverage | consent | 15 |
| consent_expiry | consent | 10 |
| retention_compliance | retention | 12 |
| sharing_exposure | sharing | 10 |
| encryption_coverage | encryption | 12 |
| system_exposure | sharing | 8 |
| document_classification | classification | 8 |
| pii_protection | classification | 10 |
| access_control | access | 5 |
| audit_completeness | compliance | 3 |
| policy_compliance | compliance | 5 |
| data_minimization | compliance | 2 |

Weights sum to 100 and are adjustable per workspace via `signal_weights`.

### Three scopes

- **Personal** — individual user's privacy health
- **Workspace** — aggregate over workspace documents/consents
- **Organization** — roll-up across workspaces

### Event-driven recompute

Scores recompute when triggering domain events arrive (score.recompute_triggered). A recompute log provides the audit trail: trigger event, before/after score, duration.

### Privacy Center

9 sections: score_overview, signal_breakdown, trend_history, recommendations, risks, consent_status, retention_status, sharing_status, methodology. The methodology section documents how each signal is computed (score_methodology table).

### Schema (8 tables)

1. `score_snapshots` — scored state with total, grade, trend, previous
2. `score_signals` — per-signal breakdown for a snapshot
3. `signal_weights` — per-workspace weight overrides
4. `privacy_recommendations` — actionable suggestions with priority/impact
5. `score_methodology` — versioned methodology documentation
6. `privacy_risks` — identified risks with level/mitigation status
7. `score_analytics` — period aggregates (daily/weekly/monthly/quarterly)
8. `score_recompute_log` — audit trail of recomputation triggers

### Privacy (D15)

Score events carry workspace_id and scope only. Signal names and grades are structural metadata, not PII. Recommendation/risk content describes categories, never document contents.

## Consequences

- Score attribution makes privacy posture actionable, not just informational
- Event-driven recompute means scores stay current without polling
- Workspace-adjustable weights let organizations prioritize their compliance focus
- Methodology documentation enables audit/regulatory transparency
