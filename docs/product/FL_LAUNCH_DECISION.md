# Federated Learning — Launch Gate

**Decision (2026-07-10):** Federated Learning (`fl-server/`) is fully built
(Sprint 11 — real device auth, differential privacy, model validation/
rollback, monitoring) but deliberately **not deployed** for the v1 release.
FL only makes sense with a meaningful number of participating devices, and
v1 doesn't have that yet.

## What's gating it

`.github/workflows/fl-server-deploy.yml` only builds and deploys the FL
server container when the GitHub Actions repository variable `FL_ENABLED`
is `true`. It's currently set to `false`. While it's `false`:

- The `test` job still runs on every push (FL code stays covered by its
  55 pytest tests, so it doesn't silently rot).
- The `build` and `deploy` jobs are skipped — no container is ever built
  or pushed to the registry, and nothing is deployed to the FL server host.

FL code can be merged normally through `Dev → Kavach-v1 → Main` without
any risk of accidentally going live — the gate is on the deploy workflow,
not on which branch the code sits in.

## How to launch it later

1. Go to the repo on GitHub → **Settings → Secrets and variables →
   Actions → Variables**.
2. Edit `FL_ENABLED`, change the value from `false` to `true`. Save.
3. That's it for enabling the gate — no code change, no PR needed.
4. To actually trigger the first deploy: either push any change to
   `fl-server/**` on `main`, or go to **Actions → FL Server Deploy →
   Run workflow** and trigger it manually right away.

## Suggested trigger to revisit this

No hard number is committed here — the working guideline discussed was
roughly **~100 active users/customers**, enough that federated
aggregation across devices is actually meaningful rather than training
against a handful of clients. Revisit this doc when approaching that
range and decide for real at that point, rather than treating 100 as a
strict automatic trigger.

Note: even after `FL_ENABLED=true` and the server is deployed, it isn't
automatically *used* — `kavach_app`'s FL client is still a disconnected
mock (see `docs/Audit/KNOWN_GAPS.md`, Sprint 11 entry). Wiring the real
mobile client to actually participate in training is a separate, later
piece of work.
