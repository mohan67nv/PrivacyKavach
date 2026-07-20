# ADR-0055 — EA Surfaces

| Field | Value |
|-------|-------|
| Status | Accepted |
| Sprint | S5.4 |
| Deciders | Platform team |
| Date | 2026-07-14 |

## Context

The platform needs to surface ambitious features honestly — as waitlists, coming-soon cards, and limited-access programs rather than hollow implementations. Advanced automation must be policy-gated with human approval to prevent unsupervised destructive actions.

## Decision

- **EA Feature Registry** (`ea_features`) tracks 5 features through a lifecycle: announced → waitlist_open → limited_access → general_access → sunset.
- **Waitlist** (`waitlist_entries`) manages position-tracked enrollment per workspace/user/feature.
- **Advanced Automation** (`automation_rules` + `automation_executions`) implements policy-gated automation with 4 trigger types and 5 action types, each requiring configurable approval (none/single/multi/admin-only).
- **Approval Requests** (`approval_requests`) enforce human-in-the-loop for destructive automations.
- **EA Cards** are display-mode variants (teaser/waitlist_form/coming_soon/learn_more) that surface honestly in the UI.
- 14 `ea.*` events track the full lifecycle.

## Consequences

- Features are visible before they're buildable — users see the roadmap without encountering broken functionality.
- Automation is safe by default: `auto_remediate` requires explicit approval unless configured to `none`.
- The EA program infrastructure is reusable for any future feature rollout.
- M5 demo: a customer can see waitlist cards, join, and the automation approval flow works end-to-end.
