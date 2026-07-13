# ADR-0025 — Invitations + Private-Vault Linking

**Status:** Accepted  
**Sprint:** S1.3  
**Engine:** §B2 Organization Lifecycle + §B5 Channel Adapter  
**Date:** 2026-07-12  

## Context

S1.1 established verified identities with contact hashing. S1.2 gave us workspace administration (roles, memberships, groups). Neither sprint provided a way for admins to invite external users into a workspace, or for new users to receive a personal vault on joining.

The frozen exit criteria demand:
> "Email/SMS/WhatsApp/QR/link/CSV invitations track lifecycle; existing/new identities link without cross-workspace disclosure; client receives or links a private personal workspace/vault; resend/cancel/expiry pass"

The core invariant is INV-3: membership existence is NEVER revealed across workspaces.

## Decision

### 1. B5 Channel Adapter Contract

Six delivery channels are registered in `platform.invitation_channels`: email, sms, whatsapp, qr, link, csv. Each has constraints (requires_contact, max_resends). The table is data, not code — new channels are added by INSERT.

### 2. Invitation State Machine

`sent → viewed → accepted | cancelled | expired | revoked`

- Only `sent` and `viewed` are valid for accept/cancel.
- Only `sent` is valid for resend.
- Revocation (post-accept) is a future capability (admin removes membership).
- The token is single-use, 32 bytes, hashed at rest (sha256).

### 3. Isolation-Preserving Identity Linking (INV-3)

When an invitation targets a contact (email/sms/whatsapp/csv), the system stores the contact_hash. On accept:
- The acceptor's verified contacts are checked against the stored hash.
- If no match: "this invitation was sent to a different contact" (deliberately vague).
- The system NEVER reveals whether the contact belongs to another identity or another workspace.

For link/QR invitations, contact_hash is NULL — anyone with the token can accept.

### 4. Private Vault Provisioning

On first invitation acceptance, if the user has no personal vault workspace, one is created:
- Named "Personal Vault", owned solely by the user.
- Under the same organization as the workspace being joined.
- The vault.personal_created event is emitted.

Subsequent invitations to other workspaces skip vault creation (user already has one).

### 5. Security Invariants

- **Self-promote block**: Admin cannot invite as owner (only owner can).
- **Token single-use**: Accepted tokens cannot be replayed.
- **Expired token rejection**: accept_invitation refuses if expires_at < now().
- **Contact mismatch block**: Prevents token hijacking (intercepted invite → wrong account).
- **Member cannot invite**: Only owner/admin can create invitations.
- **Resend limit enforcement**: Per-channel max_resends is enforced in the DB.
- **Batch expiry**: `expire_stale_invitations()` marks stale invitations (for scheduled job).

### 6. Event Emissions

7 new event types (110 total, lockstep verified):
- invitation.sent, invitation.viewed, invitation.accepted
- invitation.cancelled, invitation.expired, invitation.revoked
- vault.personal_created

All events scoped to workspace_id. No cross-workspace data in payloads.

## Consequences

- The token is returned to the caller for delivery via the job runtime (S0.7). Actual delivery (email/SMS send) is a downstream concern, not part of this sprint.
- The batch expiry function is designed for a cron job (pg_cron or the S0.7 durable job scheduler).
- Personal vault provisioning ties the user's private data space to their first workspace join. Future sprints may allow vault management (rename, additional vaults).
- The revoked status exists in the state machine but revocation logic (post-accept membership removal → invitation.revoked event) is deferred to when admin_remove_member is enhanced to track invitation provenance.
