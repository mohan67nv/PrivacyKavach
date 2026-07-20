# ADR-0042: Copilot + Insights (S3.2)

**Status:** Accepted  
**Date:** 2026-07-13  
**Sprint:** S3.2  
**Phase:** 3 — Intelligence Layer

## Context

Users need to understand WHY the platform made decisions (classifications, scores, recommendations). A conversational copilot with mandatory citations provides explainability. An insight feed surfaces proactive recommendations with actionable Fix/Ignore/Learn-more responses. An eval harness gates model promotion in CI, preventing regressions.

## Decision

### Copilot (BETA)

Scoped conversational AI that answers questions about workspace data with citations and confidence scores.

**Scopes (6):** workspace, document, consent, score, policy, activity — each scope constrains the context window to prevent information leakage across concerns.

**Citations:** Every answer must cite its sources. 6 citation types: document, event, policy, consent_record, score_signal, kg_node. Citations include entity ID, snippet, and confidence.

**Abstention:** The copilot NEVER fabricates. When it cannot cite with sufficient confidence, it abstains. 6 abstention reasons: insufficient_context, out_of_scope, low_confidence, purpose_denied, cost_exceeded, guardrail_blocked.

**Response Statuses (4):** answered, abstained, partial, error.

**Cost Metering:** Every query records cost_units and latency_ms. Workspace-level cost budgets (from S3.1) apply.

### Insight Feed

Proactive insights surfaced from analysis with actionable responses.

**Insight Types (8):** risk_detected, recommendation, compliance_gap, score_change, consent_expiry, retention_due, anomaly, trend_alert.

**Actions (3):** fix, ignore, learn_more — users must take one of these actions on each insight. No silent dismissal.

**Priorities (4):** critical, high, medium, low.

**Statuses (5):** active → acknowledged → fixed/ignored/expired.

### Eval Harness

CI-gating mechanism that prevents model promotion without passing eval.

**Metrics (6):** accuracy, citation_recall, abstention_rate, hallucination_rate, latency_p95, cost_per_query.

**Verdicts (3):** pass, fail, degraded. A `fail` blocks promotion. A `degraded` requires manual override.

**Thresholds:** Per-metric min/max values. Updated via RPC. Stored in eval_thresholds table with unique constraint per metric.

### RPC (12 endpoints)

`copilot_query`, `copilot_get_conversation`, `copilot_list_conversations`, `copilot_delete_conversation`, `get_insights`, `acknowledge_insight`, `act_on_insight`, `dismiss_insight`, `run_eval`, `get_eval_results`, `get_eval_thresholds`, `update_eval_thresholds`

### Schema (7 tables)

- `copilot_conversations` — Conversation metadata with scope
- `copilot_messages` — Message history with role/status/confidence
- `copilot_citations` — Per-message citations with type/entity/snippet
- `insights` — Insight feed entries with priority/status/action
- `insight_citations` — Per-insight citations
- `eval_runs` — Eval harness run results with metrics/verdict
- `eval_thresholds` — Per-metric promotion gate thresholds

All tables workspace-scoped with RLS.

### Events (14)

copilot.query_submitted, copilot.response_generated, copilot.abstained, copilot.conversation_deleted, copilot.cost_metered, insight.generated, insight.acknowledged, insight.action_taken, insight.dismissed, insight.expired, eval.run_started, eval.run_completed, eval.threshold_breached, eval.model_blocked

## Consequences

- Every AI answer is traceable to source data via citations
- Abstention prevents hallucination — the copilot says "I don't know" rather than fabricating
- Insight feed provides proactive guidance with clear user agency (Fix/Ignore/Learn-more)
- Eval harness prevents model regression — no promotion without passing thresholds
- Cost metering integrates with S3.1 workspace budgets
- D15 compliance maintained — events carry workspace_id + entity_id only
