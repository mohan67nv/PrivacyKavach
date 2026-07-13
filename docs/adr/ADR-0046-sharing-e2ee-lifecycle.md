# ADR-0046: Sharing + E2EE Lifecycle

## Status
Accepted

## Context
Documents must be shareable across workspaces with full accountability. Every share needs a stated purpose, expiry, download limitations, and an immutable access audit trail. Cross-workspace sharing requires explicit re-encryption grants so the recipient workspace holds its own key — the source workspace never exposes its private key material. Key lifecycle operations (rotation, recovery, escrow, member removal) must be auditable and affect only the correct subset of members.

## Decision
- **Share directions**: 3 views (incoming/outgoing/requested) for complete visibility
- **Purposes**: 6 mandatory purposes (compliance/collaboration/audit/legal_request/export/advisory)
- **Download limitations**: 5 levels (none/view_only/watermarked/time_limited/device_locked) — default view_only
- **Re-encryption grants**: explicit cross-workspace grants with approval workflow (pending_approval → approved → active → expired/revoked)
- **Key lifecycle**: 7 actions tracked immutably (rotation/recovery/escrow_deposit/escrow_release/member_removal/grant_cross_workspace/revoke_cross_workspace)
- **Access audit**: every access attempt logged with verdict (permitted/denied/expired/revoked_after_access), IP hash, and device fingerprint
- **RLS**: share_records scoped to workspace; reencryption_grants visible to both source and target workspace; access_audit visible through share ownership

## Consequences
- 4 new tables, 16 events, 4 preferences, 16 RPC endpoints
- Cross-workspace RLS on reencryption_grants allows both parties to track grant status
- Access audit provides non-repudiation for external review vectors
- Escrow deposit/release enables recovery without compromising the primary key
- Member removal triggers re-wrapping of all affected document keys
