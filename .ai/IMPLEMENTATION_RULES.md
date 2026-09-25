# Implementation Rules

Rules for writing and modifying code in this repository.

---

## Before You Write a Single Line

1. Read the relevant workflow document in `docs/workflows/`.
2. Identify which bounded context the change belongs to.
3. Check whether the feature already exists (partially or fully) before building new.
4. Verify whether any ADR governs the pattern you are about to use.

---

## Preserve Architecture

- Do not change the database schema without a migration file.
- Do not add new tables without RLS policies.
- Do not break existing bounded context boundaries.
- Do not move business logic from Edge Functions to the client without explicit discussion.

---

## Respect Bounded Contexts

Each context owns its own tables. Cross-context reads happen through API or explicit JOIN. Cross-context writes must be explicitly justified.

| Context | Owns | Does Not Touch |
|---|---|---|
| Identity | tenants, profiles, roles | pii_inventory, consent_artifacts |
| Discovery | pii_inventory, scan_jobs | consent_logs, rights_requests |
| Consent | consent_artifacts, consent_logs | pii_inventory write operations |
| Rights | rights_requests, grievance_tickets | consent internals |
| Evidence | evidence_items, obligations | pii_inventory directly |

---

## Respect API Contracts

- Never change an existing API response shape without versioning.
- Always add fields additively (never remove without deprecation).
- Always return consistent error format: `{ error: { code, message, field? } }`.
- Always include retry_after for rate-limit responses.

---

## Respect ADR Decisions

Key ADRs every developer must know:

| ADR | Rule |
|---|---|
| ADR-0001 | Modular monolith. No microservices. |
| ADR-0002 | Postgres is the single source of truth. |
| ADR-0003 | Consent hash chain computed by server-side Postgres trigger only. |
| ADR-0006 | All significant actions emit compliance_events. |
| ADR-0008 | No LLM compliance decisions. Rules engine first. |
| ADR-0009 | Minimum PII. Never store what you do not need. |
| ADR-0010 | Edge Functions for protected operations. PostgREST for simple CRUD. |

---

## Reuse Before Building

- Check `supabase/functions/_shared/` for existing utilities (auth, logger, queue, cors).
- Check existing Edge Functions before creating a new one for a similar purpose.
- Check Flutter service files before creating a new service.
- Check UI components before creating new ones.

---

## Avoid Duplicate Implementations

If two places compute the same thing, unify them. Never have two implementations of the same logic — especially for hashing, encryption, or tenant resolution.

---

## Evidence First

Every new workflow that creates or modifies a compliance artifact must:

1. Emit a `compliance_event`.
2. Create or update an `evidence_item` where applicable.
3. Update `compliance_snapshots` via the scheduled score computation (do not update score inline in the same transaction).

---

## Privacy by Design (Mandatory Checks)

Before implementing any feature that touches data:

```
□ Is the data absolutely necessary?
□ Can it be hashed or tokenized instead of stored raw?
□ Does it have a defined retention period?
□ Will it be included in erasure requests?
□ Is it encrypted at rest?
□ Is it encrypted in transit?
```

---

## Security by Default

```
Edge Functions:
  □ requireAuth() called on every protected function
  □ tenant_id resolved from profile, not request body
  □ All auth failures return 401 with logged security event

Flutter app:
  □ No hardcoded tenant or user IDs
  □ All sensitive operations go through VaultService
  □ Decryption only in RAM — never saved to disk

Database:
  □ New tables have RLS before any data is written
  □ Audit events logged for sensitive operations
```

---

## Mobile First

Every workflow should be completable on the mobile app. If a compliance task requires desktop-only, question whether it is the right design.

---

## Offline First

Scan, OCR, classify, encrypt, and queue locally. Upload and sync when connected. Never block the user on network availability.

---

## If Implementation Conflicts with Architecture

Stop. Do not proceed. Write a comment explaining the conflict. Bring it to the team before writing the implementation.

Shipping the wrong architecture is harder to fix than delaying by one conversation.
