# SOC 2 Type II Readiness Gap Assessment

Sprint 9 Story 4. Maps current controls against SOC 2 Trust Service
Criteria (TSC) and produces an owned gap list. **This is a gap
assessment, not a certification** — SOC 2 Type II requires an
independent auditor observing controls operate effectively over a
defined period (typically 6-12 months); that engagement is a separate,
longer external process this document scopes toward but does not begin.

Grounded in real, verified current state — controls marked "Real" were
directly confirmed this sprint cycle (code read, migration replayed,
policy tested against a live query) or in Sprint 7/8's work, not assumed
from the pre-existing `docs/security/PRODUCTION_SECURITY_CHECKLIST.md`
checklist alone (that document lists what's *required*, not what's
*actually done* — this assessment is the "actually done" cross-check
against it). Everything else is cross-referenced against
`docs/Audit/KNOWN_GAPS.md`, the running log of real, confirmed issues
found during implementation work — not a fresh audit re-derived from
scratch.

---

## How to read this

- **Status:** `Real` (verified working), `Partial` (exists but
  incomplete/unverified), `Missing` (doesn't exist), `Blocked` (needs
  something outside engineering, e.g. a legal decision or paid vendor).
- **Owner:** role, not a named individual — this codebase doesn't have a
  team roster to assign against. The founder should convert these to
  real names.
- Gaps already tracked in `docs/Audit/KNOWN_GAPS.md` are cross-referenced
  by title rather than re-described in full.

---

## CC1 — Control Environment

| Control | Status | Evidence / Gap | Owner |
|---|---|---|---|
| Documented security policies | Partial | `docs/security/SECURITY_ARCHITECTURE.md`, `PRODUCTION_SECURITY_CHECKLIST.md`, `ZERO_TRUST.md` exist and are substantive, but describe target-state architecture, not point-in-time-verified status. This assessment is the first document that cross-checks them against real, confirmed state. | Founder |
| Named security owner / incident response process | Missing | No `docs/security/INCIDENT_RESPONSE.md` or equivalent found. `SECRETS_ROTATION_LOG.md` exists (process for one specific control) but no general incident response runbook. | Founder |
| Background checks / access provisioning process for staff | Missing | Not an engineering artifact — a company HR/IT process. No evidence either way in this repo. | Founder/Ops |

---

## CC2 — Communication & Information

| Control | Status | Evidence / Gap | Owner |
|---|---|---|---|
| Trust Center (external communication of security posture) | Real (Sprint 9 Story 1) | `kavach-dashboard/src/app/trust/page.tsx`, wired to real data this sprint — see that story's commit for exactly which claims are now real vs. honestly labeled. | Frontend |
| Structured logging with correlation IDs | Real | `supabase/functions/_shared/logger.ts` — `StdoutLogger`, correlation ID per request, used consistently across edge functions. Confirmed by direct reading across many functions this session. | Backend |
| Security event logging | Partial | `SECURITY_ARCHITECTURE.md` lists a specific event vocabulary (`auth.login_failure`, `rls.policy_denial`, etc.) as a *should-emit* list. Not verified this sprint whether every listed event is actually emitted everywhere — the `compliance_events`/`audit_ledger` tables and hash-chain trigger machinery are real and working (verified extensively in Sprint 8), but a full audit of "is every event in that list actually fired" wasn't performed here. | Backend |

---

## CC3 — Risk Assessment

| Control | Status | Evidence / Gap | Owner |
|---|---|---|---|
| Documented risk register | Missing | `docs/Audit/KNOWN_GAPS.md` functions as a de facto engineering-risk register (27 entries as of this sprint, each with why-it-matters and suggested fix) but isn't framed as a formal SOC2 risk register (likelihood/impact scoring, review cadence). | Founder |
| Third-party/vendor risk assessment | Partial | Real subprocessors identified for the Trust Center page this sprint (Supabase, Cloudflare R2, Gupshup, Firebase/FCM) but no formal vendor security review (SOC2 reports requested from each, DPA review) on file. | Founder/Legal |

---

## CC4 — Monitoring Activities

| Control | Status | Evidence / Gap | Owner |
|---|---|---|---|
| Error monitoring | Real | Sentry integration confirmed in `_shared/logger.ts` (`SENTRY_DSN`-gated envelope forwarding on every `logger.error()` call) and dashboard error boundaries (Sprint 7). | Backend/Frontend |
| Uptime/availability monitoring | Partial | Trust Center's uptime history (Sprint 9 Story 1) is sourced from whatever real monitoring exists — see that story's own findings on whether a real external status-page/uptime-monitor integration exists or whether this had to be honestly labeled as not-yet-tracked. | DevOps |
| CI/CD pipeline with automated checks | Real | `.github/workflows/`: `dashboard-ci.yml`, `flutter-ci.yml`, `secret-scan.yml`, `supabase-deploy.yml`, `supabase-migration-tests.yml` (Sprint 8) all exist and were verified to have real logic, not stubs. | DevOps |
| Migration testing in CI | Real (Sprint 8) | Verifies migrations *apply* cleanly. **Known limitation, logged in KNOWN_GAPS.md:** does not verify resulting RLS policies actually work for a real authenticated query — three severe RLS bugs (infinite recursion x2, a permission-denied policy) passed this CI cleanly and were only caught by manually running real queries. | Backend |
| Tenant-isolation fuzz testing | Real (Sprint 9 Story 2) | See that story's commit — property-based cross-tenant query testing added to CI. | Backend |

---

## CC5 — Control Activities (Access Control)

| Control | Status | Evidence / Gap | Owner |
|---|---|---|---|
| Row-Level Security on tenant data | Real, with confirmed prior gaps now fixed | Extensively verified across Sprint 1 and Sprint 8: found and fixed 11+8+3 = 22 real RLS bugs total across this session's work (wide-open `USING(true)` policies missing `TO service_role`, policies referencing a nonexistent `public.users` table, two classes of infinite-recursion policy bugs, one `auth.users`-permission bug). All fixed at source plus production-remediation migrations. Fuzz testing (Sprint 9 Story 2) now provides ongoing regression coverage for this exact class of bug. | Backend |
| Role-based access control (dashboard) | Partial | Role gating exists in `kavach-dashboard/src/middleware.ts` (verified in Sprint 8: `roleProtectedRoutes`, `authRequiredRoutes`). **Known gap:** `docs/Audit/KNOWN_GAPS.md` "Dashboard layout runs on a fake role switcher, not the real authenticated user" — the *routing* gate is real, but at least one dashboard surface doesn't consistently read the real authenticated role. | Frontend |
| API key security (Consent SDK) | Real | `tenant_api_keys` table: SHA-256 hashed at rest, capability-scoped, environment-separated (live/test). Verified in Sprint 8's Consent SDK versioning work. | Backend |
| Rate limiting | Real, broad coverage | `PostgresRateLimiter` (fails closed, confirmed by reading its own code) applied to: OTP, rights requests, SDK consent endpoints, push-login, bulk consent send. Not verified as applied to literally every public endpoint — a full inventory wasn't performed. | Backend |
| Secrets management | Partial | `SECRETS_ROTATION_LOG.md` exists and documents a real rotation process. **Known gap:** `supabase/config.toml` missing `[db]`/`[api]`/`project_id` sections means local reproducibility of the exact deployed configuration isn't guaranteed from this repo alone. | DevOps |

---

## CC6 — Logical & Physical Access Controls

| Control | Status | Evidence / Gap | Owner |
|---|---|---|---|
| Encryption in transit | Real (platform-level) | Supabase/Cloudflare R2 enforce TLS by default; no evidence of any endpoint intentionally allowing plaintext HTTP in production config. | DevOps |
| Encryption at rest | Real, documented | `SECURITY_ARCHITECTURE.md`'s "Minimum-PII Storage Rules" table + "Encryption Key Architecture" section describe a real, specific design (per-tenant phone salting, mobile-side key derivation via `FlutterSecureStorage`, R2 for document blobs never stored in Postgres). Verified this session: `hashPhone()` implementation in `_shared/phone_hash.ts` matches the documented HMAC-SHA256 per-tenant-salt design exactly. | Backend |
| Physical/infrastructure access controls | Blocked | Delegated entirely to Supabase Cloud + Cloudflare's own SOC2/ISO27001 compliance (subprocessor reliance) — appropriate for a company this size, but means PrivacyKavach's own SOC2 report will need to reference/attach subprocessor attestations rather than independently prove physical security. | Founder/Legal |

---

## CC7 — System Operations

| Control | Status | Evidence / Gap | Owner |
|---|---|---|---|
| Backup & restore testing | **Missing — highest-priority gap** | `docs/Audit/KNOWN_GAPS.md`: "No point-in-time recovery (PITR) / proven backup restore." This is a hard blocker for SOC2's Availability criterion regardless of everything else on this list. | DevOps |
| Down-migrations / rollback capability | Partial (Sprint 8) | Down-migration scripts exist for Sprint 8's own migrations, verified via a real up→down→up round-trip. **Not yet extended to the full migration history** (58+ older files) — scoped decision made explicitly in Sprint 8, logged there. | Backend |
| Deployment can actually succeed | **Missing — hard blocker** | `docs/Audit/KNOWN_GAPS.md`: "`npm run build` fails outright -- dashboard cannot currently be deployed to production." Any SOC2 conversation is moot if the product can't currently ship a production build. This is the single most urgent item on this entire gap list. | Frontend |
| Incident response runbook | Missing | See CC1. | Founder |

---

## CC8 — Change Management

| Control | Status | Evidence / Gap | Owner |
|---|---|---|---|
| Code review before merge | Blocked/Unverified | Cross-cutting Definition of Done (`SPRINT_PLAN_V4.md` §15) requires "code reviewed by at least one other engineer" — not verifiable from this repo alone (this entire sprint sequence has been executed by one engineer + AI pairing, per the session's own operating pattern; a real second-reviewer process needs to exist before SOC2 audit fieldwork). | Founder |
| Migration testing gate before deploy | Real (Sprint 8) | `supabase-deploy.yml`'s `deploy-migrations` job now `needs: test-migrations`, verified working. | DevOps |
| Version control discipline | Partial, actively improving | **Known gap, found and partially fixed this sprint:** 23 migration files and multiple edge function directories (including `webhook-dispatcher`, relied on as "the established pattern" throughout Sprint 8) were never committed to git at all — meaning CI never saw them and there's no guarantee deployed state matches repo state. Fixed for the files touched this sprint; a full audit of the remaining untracked files is still open. | Backend |

---

## CC9 — Risk Mitigation (Vendor Management)

| Control | Status | Evidence / Gap | Owner |
|---|---|---|---|
| Subprocessor list maintained | Real (Sprint 9 Story 1) | Now published on the Trust Center page, sourced from actually-integrated services (grep-verified, not asserted). | Frontend/Founder |
| DPA (Data Processing Agreements) with subprocessors | Blocked | Legal/contractual work, not an engineering artifact. No evidence in this repo. | Founder/Legal |
| External penetration test | Blocked, scoped this sprint | See Sprint 9 Story 3's scoping document (`docs/security/PEN_TEST_SCOPE.md`) — engagement itself requires a paid external vendor, not engineering time. | Founder |

---

## Privacy-specific criteria (relevant given DPDP Act scope, beyond core SOC2 TSC)

| Control | Status | Evidence / Gap | Owner |
|---|---|---|---|
| Consent lifecycle audit trail | Real, hardened this sprint | `consent_logs` hash chain (Sprint 8: fixed a real multi-row-insert hash-collision bug; fixed a silently-failing audit trigger that had made every insert fail invisibly). | Backend |
| Right-to-erasure implementation | Partial | `process_erasure_request` RPC exists (found via PostgREST schema introspection in Sprint 8) — not independently re-verified end-to-end this sprint. | Backend |
| Data minimization | Real, documented | `SECURITY_ARCHITECTURE.md`'s storage rules table is specific and, per the phone-hashing spot-check above, actually matches implementation. | Backend |
| Consent Manager (DPDP §6(7)) readiness | Scoped, not implemented | See Sprint 9 Story 5's scoping note (`docs/security/CONSENT_MANAGER_SCOPING.md`) — this is a distinct, larger registration/architecture decision, not something this gap assessment resolves. | Founder |

---

## Prioritized punch list (highest-impact first)

1. **Fix the production build failure.** Nothing else on this list matters if the product can't ship. (`docs/Audit/KNOWN_GAPS.md`)
2. **Prove backup restore works.** No PITR/restore test currently exists — an availability-criterion blocker with no engineering workaround, only doing the test.
3. **Resolve the code-review gap.** SOC2 fieldwork will ask for evidence of a second-reviewer process; decide and start now so there's a track record by the time an auditor asks.
4. **Finish the untracked-files audit.** Multiple real, load-bearing files (migrations, edge functions) were outside version control until found by accident this sprint — a full sweep is needed, not just the files this sprint happened to touch.
5. **Everything else on this list** is either already real, already scoped (pen test, CM registration), or blocked on non-engineering decisions (DPAs, named incident-response owner) that the founder should action directly.

---

*This assessment reflects verified state as of Sprint 9. It should be
re-run (not just re-read) after each subsequent sprint — several of the
"Real" statuses above depend on fixes that shipped in Sprint 8 and 9;
future sprints could regress them without a fresh check.*
