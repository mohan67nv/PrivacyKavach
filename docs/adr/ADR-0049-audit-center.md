# ADR-0049: Audit Center

## Status
Accepted

## Context
The platform requires a comprehensive audit trail for administration, compliance, and forensic analysis. Regulatory requirements (DPDP Act, ISO 27001) mandate immutable, tamper-evident logs with full actor attribution (actor/role/device/IP/time/workspace/action/result/reason/evidence). Administrators need timeline views, powerful filtering, export capabilities, and the ability to replay audit trails to reconstruct historical state.

## Decision
- **Audit entries**: Hash-chained entries with fields: actor, role, device, IP, time, workspace, action (12 types), result (5 types), reason, evidence, resource type/id, prev_hash, entry_hash
- **Timeline view**: Chronological audit trail with composite index on (workspace_id, time DESC) for efficient range queries
- **Query/filter**: 8 filter operators (eq, neq, contains, starts_with, in, between, gt, lt) supporting field-level filtering
- **Export**: 3 formats (CSV, JSON, PDF) with async generation and expiry
- **Replay administration**: Reconstruct state from audit trail within a time range; 5 statuses (pending/running/completed/failed/cancelled)
- **Tamper detection**: SHA-256 hash chain on entries; automated tamper checks with 4 statuses (intact/tampered/unverified/repairing)
- **Role-scoped views**: 5 role scopes (owner/admin/auditor/member/viewer) with per-role action and field visibility restrictions

## Consequences
- 5 new tables, 14 events, 4 preferences, 14 RPC endpoints
- Hash chain provides cryptographic tamper evidence without external notarization
- Role-scoped views enable least-privilege access to sensitive audit data
- Composite indexes on workspace_id + time/actor/action enable efficient filtered queries
- Export async pattern avoids blocking on large result sets
- Replay enables forensic state reconstruction for incident response
