# ADR-0050: Security Center (S4.7)

**Status:** Accepted  
**Date:** 2026-07-14  
**Sprint:** S4.7  
**Deciders:** Platform team

## Context

Users need a unified view of their security posture: which devices are enrolled and trusted, what sessions are active, what encryption protects their documents, who can read what, and what they should do to improve their security. This must work across workspaces and in offline scenarios.

## Decision

We introduce a Security Center module that provides:

1. **Device management** — list, trust, revoke, and remote-wipe devices. Trust levels: trusted, verified, unverified, revoked, wiped.
2. **Session management** — view active sessions with device/IP/user-agent, revoke individual sessions.
3. **Key/encryption indicators** — per-document encryption class (Class 1 server, Class 2 E2EE, Class 3 zero-knowledge, unencrypted) and key recovery status (recoverable, escrowed, unrecoverable, pending_escrow).
4. **Who-can-read** — visibility into which principals (user, group, service) can access each document, with grant/expiry tracking.
5. **Security history timeline** — chronological log of security-relevant events within a workspace.
6. **Security recommendations** — actionable suggestions with severity levels to improve security posture.
7. **Cross-workspace state** — aggregated security view spanning multiple workspaces.
8. **Offline state indicators** — security posture awareness even when disconnected.

### Tables (platform schema)

- `sc_devices` — enrolled devices with trust levels
- `sc_sessions` — active/historical sessions
- `sc_encryption_indicators` — per-document encryption metadata
- `sc_who_can_read` — document access grants
- `sc_security_history` — security event timeline
- `sc_recommendations` — security recommendations
- `sc_remote_wipes` — remote wipe orders and acknowledgements

### RPC (14 endpoints)

listDevices, trustDevice, revokeDevice, orderWipe, listSessions, revokeSession, getEncryptionIndicators, getWhoCanRead, getSecurityHistory, getRecommendations, dismissRecommendation, getCrossWorkspaceState, getOfflineState, acknowledgeWipe.

### Events (14, prefix `security.`)

device_trusted, device_revoked, wipe_ordered, wipe_acknowledged, session_revoked, encryption_class_changed, key_rotated, access_granted, access_revoked, recommendation_issued, recommendation_dismissed, recommendation_actioned, history_exported, cross_workspace_synced.

## Consequences

- All security-critical actions produce audit-lane events for tamper-evident logging.
- RLS ensures workspace isolation; cross-workspace aggregation happens client-side.
- Remote wipe is ordered server-side but acknowledged client-side (eventual consistency).
- Offline mode caches last-known security state; recommendations degrade gracefully.
- Who-can-read is derived from sharing grants and key wrapping — it is a read projection, not a source of truth.
