# ADR-0053: Connected Systems Management

## Status
Accepted

## Context
Organizations connect external cloud services (Google Drive, Gmail, OneDrive, Dropbox, SharePoint, Outlook) to PrivacyKavach for data discovery, compliance monitoring, and backup. A unified management surface is needed to handle permissions, credentials, vendor DPA/residency information, processing activities, data flows, health monitoring, sync history, and recovery actions. Labs gating controls preview-maturity connectors.

## Decision
- **Providers**: 6 connectors — Google Drive (READY), Gmail (BETA), OneDrive/Dropbox/SharePoint/Outlook (PREVIEW)
- **Maturity levels**: 4 (ready, beta, preview, early_access) — Labs gate for preview/early_access
- **Connector statuses**: 6 (connected, disconnected, error, syncing, paused, removing)
- **Credential types**: 3 (oauth2, api_key, service_account)
- **Sync frequencies**: 5 (realtime, hourly, daily, weekly, manual)
- **Health statuses**: 4 (healthy, degraded, unhealthy, unknown) with uptime tracking
- **Data flow directions**: 3 (inbound, outbound, bidirectional) with purpose tagging
- **Processing purposes**: 5 (compliance, backup, analysis, sharing, archival)
- **Residency regions**: 5 (india, eu, us, ap_southeast, global)
- **Recovery actions**: 4 (reconnect, reauthorize, reset_credentials, remove_and_readd)
- **Management page**: covers permission, credentials, vendor/DPA/residency, processing activities/data flows, health, sync history/frequency, items/errors/logs, reconnect/remove and recovery
- **Preferences**: 4 (default_frequency, auto_reconnect, max_errors_before_pause, labs_preview_enabled)

## Consequences
- 6 new tables in `platform` schema, all with RLS and workspace_id FK
- 14 domain/audit events for connector lifecycle
- 14 RPC endpoints for full CRUD and management operations
- Vendor registry seeded with DPA/privacy/certification data for all 6 providers
- Labs gating ensures preview connectors are opt-in only
- Foundation for S5.3+ advanced data governance features
