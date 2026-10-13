# ADR-0052: Billing + Entitlements (S5.1)

## Status
Accepted

## Context
The platform needs billing lifecycle management: Razorpay/e-mandates/web checkout/GST, 14-day no-card Pro trial, org trial requests, monthly/annual periods, upgrade/downgrade/proration/cancel/reactivate/refund/dunning/grace/suspension. D13 meters AI analyses, connectors, and reports — NEVER documents.

## Decision

### State Machine
- 7 subscription statuses: trialing -> active -> past_due -> cancelled/suspended/paused/expired
- 5 dunning stages: grace_period -> first_reminder -> second_reminder -> final_notice -> suspended
- 6 payment statuses: pending -> authorized -> captured | failed | refunded | partially_refunded
- 3 checkout modes: web, e_mandate, upi_autopay (Razorpay)
- 4 GST categories: cgst, sgst, igst, exempt

### Architecture
- Billing is a PRODUCER of `plan.changed` events; the Entitlements projection CONSUMES them asynchronously (PFA §A1 cycle-break).
- 14 RPC endpoints cover the full subscription lifecycle.
- 14 domain events track all state transitions.
- Meter warnings enforce D13 (ai_analysis, reports, connectors) without document metering.
- 14-day no-card Pro trial: no payment method required; trial_ends_at tracks deadline.
- Org trial: requires explicit request and approval workflow.

### Tables (platform schema, RLS-enabled)
1. subscriptions — workspace plan, period, status, checkout mode
2. payments — Razorpay integration, amount in paise
3. invoices — GST-compliant invoicing
4. dunning_states — automated retry/escalation
5. meter_warnings — D13 fair-use enforcement
6. org_trial_requests — enterprise trial approval workflow

### Preferences
- billing_currency, billing_auto_retry, billing_dunning_grace_days, billing_meter_warning_threshold

## Consequences
- No synchronous coupling between billing and capability engine
- Dunning is automated with configurable grace periods
- GST compliance built-in from day one (Indian tax law)
- Fair-use warnings give users time to react before hard enforcement
- Proration ensures no surprise charges on plan changes
