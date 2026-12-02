# ADR-0041: AI Gateway + Knowledge Graph (S3.1)

**Status:** Accepted  
**Date:** 2026-07-13  
**Sprint:** S3.1  
**Phase:** 3 — Intelligence Layer

## Context

The platform needs a unified AI execution layer that routes inference tasks (classification, OCR, summarization) to on-device or cloud models while enforcing privacy guardrails, cost budgets, and calibration profiles. A privacy knowledge graph projects entities and relationships from the event stream to power downstream copilot queries and federated search without storing PII.

## Decision

### Guardrails (6 types)

Every AI request passes through a guardrail pipeline before execution:

1. `injection_detection` — Prompt injection / adversarial input detection
2. `hallucination_flag` — Post-inference hallucination risk scoring
3. `pii_leak_prevention` — Blocks outputs that would leak PII beyond purpose scope
4. `content_policy` — Organization content policy enforcement
5. `purpose_scope_check` — Verifies request is within declared purpose boundaries
6. `cost_limit_check` — Pre-flight cost budget enforcement

Verdicts: `pass`, `warn`, `block`. A single `block` verdict halts execution.

### Calibration (4 dimensions)

Model confidence is calibrated per (model_key, dimension, dimension_value) triplet:

- `language` — per-language accuracy adjustment
- `document_class` — per-document-type threshold tuning
- `device_tier` — on-device model tier compensation
- `model_version` — version drift tracking

Platt scaling parameters (A, B) are re-estimated on every 500 samples.

### Cost Budget

Workspace-level budgets tracked on three metrics: `inference_count`, `token_count`, `compute_seconds`. Enforced pre-flight via `cost_limit_check` guardrail.

### Deletion Attestation

When RTBF/erasure rights are exercised, the gateway attests that model caches and KG projections derived from the deleted data have been purged. Statuses: `pending` → `attested` | `failed` | `expired`.

### Knowledge Graph

Event-sourced graph where nodes and edges are projected from platform events:

**Node types (6):** person, document, organization, consent, purpose, device  
**Edge types (8):** owns, shared_with, consented_to, classified_as, member_of, scanned_by, requested_by, related_to  
**Sensitive edges (2):** consented_to, shared_with — require elevated access and are purged on consent withdrawal

The KG is append-only from events and fully rebuildable. No PII is stored in node/edge properties — only entity IDs and structural relationships.

### Gateway RPC (12 endpoints)

`routeTask`, `checkGuardrails`, `getCalibratedConfidence`, `calibrate`, `getCostBudget`, `updateCostBudget`, `getCacheEntry`, `attestDeletion`, `queryKG`, `rebuildKG`, `getKGNode`, `getKGEdges`, `checkSensitiveEdge`

### Schema (8 tables)

- `gateway_requests` — Audit log of all AI executions
- `guardrail_results` — Per-request guardrail verdicts
- `calibration_profiles` — Per-dimension calibration parameters
- `response_cache` — Semantic/exact cache entries
- `cost_budgets` — Per-workspace cost tracking
- `deletion_attestations` — RTBF attestation records
- `kg_nodes` — Knowledge graph vertices
- `kg_edges` — Knowledge graph relationships

All tables workspace-scoped with RLS.

### Events (12)

gateway.request_routed, gateway.guardrail_triggered, gateway.calibration_updated, gateway.cache_hit, gateway.cache_miss, gateway.cost_budget_exceeded, gateway.deletion_attested, kg.node_projected, kg.edge_projected, kg.rebuild_started, kg.rebuild_completed, kg.sensitive_edge_purged

## Consequences

- AI routing is fully auditable with per-request guardrail paper trail
- Calibration improves accuracy over time per dimension without manual threshold setting
- Cost budgets prevent runaway spend at workspace level
- KG enables copilot and federated search (S3.2, S3.3) without additional PII storage
- Deletion attestation satisfies RTBF proof-of-erasure requirements
- D15 compliance maintained — events carry only workspace_id + entity_id, never content
