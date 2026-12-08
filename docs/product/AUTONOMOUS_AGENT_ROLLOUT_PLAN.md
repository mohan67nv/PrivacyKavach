# Autonomous Compliance Agent — Supervised Rollout Plan

Sprint 12 (`docs/Audit/SPRINT_PLAN_V4.md` §14) rebuilt `autonomous-compliance-agent`
and closed a real, previously-existing auto-execution gap (see the Sprint 12
commit message and `docs/Audit/KNOWN_GAPS.md` for the full account). This
document is the "supervised rollout" acceptance criterion: launch to a small
tenant subset first, track the human-override rate before wider rollout.

## Mechanism

`tenants.agent_enabled` (migration `20260810000000_sprint_12_agent_human_approval_gate.sql`,
default `false`) gates the WhatsApp agent per tenant. `autonomous-compliance-agent`
checks this before processing any message; a tenant that hasn't opted in gets a
polite decline directing the data principal to the web portal instead. This is
a real, enforced flag, not a documented convention — flip it in the `tenants`
table (directly, or once a staff-facing settings UI exists) to enroll a tenant.

No general-purpose feature-flag table exists in this codebase yet (checked —
only `copilot_query_cache` came close in a search for anything flag-shaped).
`agent_enabled` is a plain boolean column rather than standing up new
feature-flag infrastructure for a single flag; if a second agent-adjacent flag
is needed later, that's the point to build real feature-flag infra instead of
adding more one-off booleans to `tenants`.

## Phase 1 — Pilot (target: 3-5 tenants)

- Select tenants with: an active WhatsApp/Gupshup integration already
  configured, moderate rights-request volume (enough signal, not so much that
  a misclassification is costly at scale), and a responsive internal compliance
  reviewer (someone who will actually work the `/dashboard/rights` queue
  promptly — the statutory SLA is 72 hours end-to-end, and this agent adds a
  review step inside that window, not outside it).
- Enable via `UPDATE tenants SET agent_enabled = true WHERE id = ...` for each
  pilot tenant.
- Duration: minimum 2 weeks or 20 completed rights-request reviews, whichever
  is longer — enough volume for the override-rate signal below to mean
  something.

## Phase 2 — Quality signal: human-override rate

The primary metric is **how often a staff reviewer rejects a request the agent
routed to the approval queue**, computed from `rights_requests`:

```sql
SELECT
  source_channel,
  count(*) FILTER (WHERE status = 'rejected') AS rejected,
  count(*) FILTER (WHERE status IN ('completed', 'rejected')) AS reviewed,
  round(
    100.0 * count(*) FILTER (WHERE status = 'rejected')
    / NULLIF(count(*) FILTER (WHERE status IN ('completed', 'rejected')), 0),
    1
  ) AS override_rate_pct
FROM rights_requests
WHERE source_channel IN ('whatsapp_agent', 'whatsapp_consent_reply')
  AND reviewed_at IS NOT NULL
GROUP BY source_channel;
```

Also worth tracking separately, since it's a distinct signal from
staff-rejection: the rate at which `classifyIntent` itself returns `unknown`
(logged as `WHATSAPP_AGENT_INTENT_CLASSIFIED` events in `compliance_events`,
with `fallback_reason` populated whenever it's a genuine model failure rather
than a real ambiguous message) — a high `unknown` rate means the classifier is
failing on real traffic, not that users are being unclear.

**Interpretation:**

- **`whatsapp_consent_reply` override rate** is expected to run higher than
  `whatsapp_agent` — this channel was never OTP-verified (see
  `docs/Audit/KNOWN_GAPS.md`), so reviewers should reject more of these
  pending stronger identity confirmation. A near-zero override rate here is
  itself a signal worth investigating (reviewers may be rubber-stamping
  without actually checking source_channel).
- **`whatsapp_agent` override rate** is the more direct read on intent-
  classification quality. No hard target is set here deliberately — this is
  Phase 1, the point is to *establish* a baseline, not hit a pre-committed
  number. A rough guide: an override rate holding above ~15% after the first
  20 reviews suggests the classifier or the confidence threshold
  (`CONFIDENCE_THRESHOLD` in `_shared/intent_classifier.ts`, currently `0.6`)
  needs tuning before wider rollout.

## Phase 3 — Expansion criteria

Move past the pilot subset only once, for at least one full review cycle:

1. `whatsapp_agent` override rate has stabilized (not still trending down) and
   reviewers report the queue items are workable (right_type, phone, source,
   and confidence shown on `/dashboard/rights` are enough to make a decision
   without needing to go dig through raw compliance_events).
2. No `WHATSAPP_AGENT_PROMPT_INJECTION_BLOCKED` events correspond to a real,
   legitimate user message that was wrongly blocked (spot-check a sample).
3. Rate limiting (`autonomous-compliance-agent`, 15 messages/10 min per phone;
   `whatsapp-webhook`, 20/10 min per phone) hasn't produced complaints from
   legitimate users — if it has, the limits need raising, not removing.

Expansion itself is just enabling `agent_enabled` for more tenants in batches,
watching the same override-rate query per newly-added batch.

## What this plan deliberately does not cover

- A/B testing intent-classification prompt variants — out of scope until
  there's a baseline to compare against.
- Automated alerting on override-rate thresholds — the query above is meant
  to be run manually by whoever owns this rollout until there's a real case
  for wiring it into the alerting stack built in Sprint 2.
