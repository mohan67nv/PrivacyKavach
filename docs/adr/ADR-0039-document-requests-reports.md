# ADR-0039: Document Requests + Minimal Reports (S2.7)

**Status:** Accepted  
**Date:** 2026-07-13  
**Sprint:** S2.7  
**Bounded Context:** B5 (request workflow) + C2 (reports)

## Context

The flagship CA→client workflow requires a structured document request mechanism. A CA creates a request with purpose and due date, listing specific document types needed. The client receives the request (via inbox/notifications), fulfills each item by uploading documents, and the CA reviews submissions. This completes the core value loop dependency chain for M2.

Additionally, minimal permission-scoped report generation extends the C2 internal-BETA path established in S0.7 with Privacy and Client report types that complete asynchronously and are downloadable.

## Decision

### Document Request Workflow

4 request types: document_collection, document_update, information_request, verification_request. 7 statuses: draft → sent → received → in_progress → fulfilled / expired / cancelled. 3 priority levels: normal, high, urgent.

Each request contains items — individual document types needed. Items have their own 4-status lifecycle: pending → submitted → accepted / rejected. The CA reviews each submission; rejected items can be resubmitted.

Request templates allow CAs to save and reuse common request patterns per workspace.

### Minimal Reports (C2 Extension)

3 new report templates extending the S0.7 C2 internal-BETA:
- `client_summary` — per-client document/consent/activity summary
- `document_inventory` — complete document inventory with classification
- `consent_audit` — consent coverage and compliance audit trail

Reports use the existing `request_report` → job queue → `render_report` → `seal_report` pipeline. Report downloads are tracked for audit.

### Schema (6 tables)

1. `document_requests` — main request with purpose/due date/priority
2. `request_items` — individual document types per request
3. `request_responses` — communication within a request
4. `request_notifications` — delivery tracking for request notifications
5. `request_templates` — reusable request templates per workspace
6. `report_downloads` — tracks report download history

### Privacy (D15)

Request events carry workspace_id + request_id only. Report download events carry report_id + format, never content.

## Consequences

- Complete CA→client document request workflow enables the flagship journey
- Permission-scoped reports use existing C2 sealed pipeline — no new security surface
- Request templates reduce repetitive work for CAs
- Report downloads provide audit trail for compliance
