# Alerting Rules (Spec)

**Status: not wired to a live channel yet.** This is a specification to
implement against once an alert channel is chosen (Slack, email,
PagerDuty, etc. — deliberately deferred, see
`docs/security/SECRETS_ROTATION_LOG.md`, Sprint 2 section). Nothing here
currently fires a real notification anywhere. Written now so the
thresholds are decided and the moment a channel exists, wiring them up
is configuration, not a design exercise.

## Rules

| Rule | Threshold | Window | Source |
|---|---|---|---|
| API error rate | > 5% of requests | 5 min rolling | Sentry (once dashboard/edge Sentry projects exist — see below) |
| P95 latency | > 2s | 5 min rolling | Sentry performance monitoring (`tracesSampleRate: 0.1`, already configured in `instrumentation.ts` / `instrumentation-client.ts`) |
| Edge function error rate | > 1% of invocations | 5 min rolling | Sentry (via `_shared/logger.ts`'s `StdoutLogger.error()` envelope forwarding) or Supabase's native Edge Function error metrics |
| Backup failure | Any failure | Per backup run | Supabase project alerts (native, once on a plan with PITR — see `KNOWN_GAPS.md`) |

## Why these four

Matches `docs/Audit/SPRINT_PLAN_V4.md` Sprint 2 ("Reliability &
Observability"): these are the four blind spots that matter most before
scale makes them expensive to discover after the fact — broad API
health, user-facing slowness, silent backend failures, and disaster
recovery readiness.

## Implementation path once a channel is chosen

1. **Error rate + edge function error rate** — once `SENTRY_DSN` is set
   (dashboard) and edge function Sentry forwarding is live (both already
   built, see `SECRETS_ROTATION_LOG.md` outstanding actions #11–12),
   configure Sentry Alert Rules in the Sentry project UI: issue frequency
   condition, threshold as above, action = the chosen channel's Sentry
   integration (native Slack/email/PagerDuty integrations exist — no
   custom code needed).
2. **P95 latency** — Sentry Performance alert rule on the same project,
   once `tracesSampleRate` is producing enough transaction volume to be
   statistically meaningful.
3. **Backup failure** — Supabase project → Settings → Alerts (native,
   dashboard-configured, not code) once PITR is enabled.

None of this requires new application code — it's Sentry/Supabase
dashboard configuration once the prerequisites above (DSN, plan
upgrade, chosen channel) exist.
