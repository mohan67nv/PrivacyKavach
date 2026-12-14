# FR-0 Evidence-Backed Execution Tracker

**As of:** 2026-07-15  
**Scope version:** `IMPLEMENTATION_MASTER_PLAN.md` v2.0 + approved frontend recovery plan  
**Baseline commit:** `557457aa5d2e1d507be6c7cf22132ecb70670ad8` (`dev`)  
**Working tree:** Dirty before FR-0; pre-existing mobile changes and untracked design/audit files are not represented by the baseline Git tag.

## Tracking method

The prior percentages remain the historical audit baseline, but they are not reproducible current measurements. This tracker does not replace them with invented precision.

- Backend denominator: 47 authoritative sprint units (`S0.1–S6.5`), each requiring contract/runtime/evidence review.
- Client/integration denominator: 19 canonical capabilities plus separately enumerated mandatory workflows.
- Report binary states: `PASS`, `FAIL`, `BLOCKED`, `NOT ASSESSED`.
- Percentages may be reported only as `PASS / applicable binary checks` after the acceptance matrix is instantiated.
- Model-only, migration-only, route-shell-only, and future-audit schema records receive no UI/integration/promotion credit.

## Historical audit baseline

| Phase | Backend | Mobile UI | Dashboard UI | Integrated |
|---|---:|---:|---:|---:|
| 0 | 95% | N/A | N/A | 90% |
| 1 | 95% | 18% | 10% | 12% |
| 2 | 65% | 10% | 6% | 5% |
| 3 | 46% | 0% | 3% | 0% |
| 4 | 30% | 0% | 8% | 0% |
| 5 | 20% | 0% | 3% | 0% |
| 6 | 13% | 0% | 0% | 0% |
| Overall | ~52% | ~5% | ~4% | ~15% |

## FR-0 rebaseline finding

The old backend percentages are obsolete: repository artifacts and §21 entries now cover M0–M5, and S6 artifacts exist, but this does not prove client realization or M6 promotion. Exact replacement percentages are withheld until all binary acceptance rows are evaluated.

| Dimension | Current evidence-backed status | State |
|---|---|---|
| Backend/domain | Extensive migrations/contracts/tests through all phases; §21 closes M0–M5; M6 is not independently closed | PARTIAL / revalidation required |
| Mobile UI | `surety_app` absent; active `kavach_app` is legacy and does not implement canonical shell/surfaces | FAIL against Surety scope |
| Dashboard UI | Substantial legacy Next.js application with 71 built routes; Surety parity, mock removal, workspace migration, and new surfaces incomplete | PARTIAL |
| Integrated | Backend thin slices and legacy integrations exist; full two-client flagship is unproved; mobile demo bypasses are blockers | FAIL against full scope |
| Promotion/quality | Tracking schemas/contracts exist; independent audit, crypto, pen-test, restore, provider sandbox, release-wave and M6 evidence is absent/incomplete | BLOCKED |

## FR-0 client verification

### Dashboard

| Check | Result | Evidence |
|---|---|---|
| Git checkpoint | PASS | Tag `fr0-dashboard-baseline-20260715` → baseline commit |
| Local filtered backup | PASS | `kavach-dashboard.old`, ignored, 7.0 MB; `rsync -ani` no differences for included scope |
| Essential manifest hashes | PASS | `package.json`, lockfile, Next config match source |
| Jest | PASS | 1 suite, 4 tests |
| TypeScript | PASS | `npx tsc --noEmit` in chained validation |
| Production build | PASS with warnings | Next 14.2.35, 71/71 static pages generated; route table emitted |
| Build warnings | OPEN | 21 hook/font warnings; Node 18 deprecation from Supabase; stale Browserslist data |
| E2E | NOT ASSESSED | Requires appropriate local/runtime backend and fixtures |

### Legacy mobile

| Check | Result | Evidence |
|---|---|---|
| Toolchain | PASS | Flutter 3.38.6 stable, Dart/engine from 2026-01 build |
| Analyze | FAIL | 583 issues, including missing `package:test` imports/dependency and undefined test functions |
| Tests | FAIL | 697 passed, 10 failed; compile failures in contract tests and widget test requiring initialized Supabase |
| Production signing | BLOCKED | Android release currently uses debug signing |
| iOS baseline | BLOCKED | No iOS project/configuration exists |
| Auth/deep link/purpose/switch integration | BLOCKED | Preservation ledger documents current gaps |

Legacy mobile failures are preservation evidence; they do not block creating a clean client after user approval, but required compatibility behavior must be implemented and tested in `surety_app`.

## Canonical capability tracker seed

All rows begin unassessed for the recovery client until their sprint exit criteria run.

| # | Capability | Backend | Mobile UI | Dashboard UI | Integrated | Promotion |
|---:|---|---|---|---|---|---|
| 1 | Dashboard / Mission Control | PARTIAL | FAIL | FAIL | FAIL | NOT ASSESSED |
| 2 | Vault | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| 3 | Scanner | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| 4 | Discovery | PARTIAL | FAIL | FAIL | FAIL | NOT ASSESSED |
| 5 | Privacy Center | PARTIAL | FAIL | FAIL | FAIL | NOT ASSESSED |
| 6 | Security Center | PARTIAL | FAIL | FAIL | FAIL | NOT ASSESSED |
| 7 | Consent Center | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| 8 | Compliance Center | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| 9 | Reports | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| 10 | AI Copilot | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| 11 | Organizations / Workspaces / RBAC | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| 12 | Integrations / Connected Systems | PARTIAL | FAIL | FAIL | FAIL | NOT ASSESSED |
| 13 | Policies | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| 14 | Audit | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| 15 | Evidence | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| 16 | Notifications / Inbox / Messaging | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| 17 | Search | PARTIAL | FAIL | FAIL | FAIL | NOT ASSESSED |
| 18 | Settings / Labs / Profile | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| 19 | First-party Widget Gallery | PARTIAL | FAIL | FAIL | FAIL | NOT ASSESSED |

`PARTIAL` means repository artifacts or legacy behavior exist but the complete current acceptance contract has not been proven. `FAIL` means the required Surety surface/journey is absent or fails its baseline—not that no related code exists.

## Mandatory workflow tracker seed

| Workflow | Backend | Mobile | Dashboard | Integrated | Promotion |
|---|---|---|---|---|---|
| Identity/passkey/biometric/session/device | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| Onboarding and workspace switching | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| Invitations/private-vault linking | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| Document page and requests | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| Sharing | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| Rights/DSAR/public portal | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| CA Firm Console | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| Billing/trials/entitlements | PARTIAL | FAIL | PARTIAL | FAIL | BLOCKED by provider validation |
| Trust Center | PARTIAL | FAIL | PARTIAL | FAIL | NOT ASSESSED |
| Flagship CA→client journey | PARTIAL | FAIL | FAIL | FAIL | NOT ASSESSED |

## External/deployment blockers

- Authorized human rotation/configuration of production credentials where required.
- Real WhatsApp callback/sandbox verification.
- Real Razorpay sandbox and webhook/idempotency verification.
- Production Android signing and store identity decision.
- iOS bundle/signing/Firebase/entitlements setup.
- External E2EE review, penetration test, restore/DR drills, independent WCAG audit, and M6 sign-off.

Secrets must be entered directly through approved secret-management channels, never chat or source files.

## Evidence files

- `FR0_MOBILE_PRESERVATION_LEDGER.md`
- `FR0_DASHBOARD_BASELINE.md`
- `implementation_plan_frontendui.md`
- `privacykavach_full_audit.md`
- `IMPLEMENTATION_MASTER_PLAN.md` §21
- `supabase/migrations/`, `supabase/tests/`, `supabase/functions/`, `packages/platform/`

## FR-0 exit status

| Requirement | Status |
|---|---|
| Plan approved | PASS |
| Mobile preservation ledger | PASS |
| Dashboard Git checkpoint | PASS |
| Dashboard ignored local backup | PASS |
| Dashboard clean build | PASS with recorded warnings |
| Evidence-backed rebaseline | PASS; exact percentages intentionally withheld |
| User review of FR-0 evidence before mobile deletion | PASS — approved before FR-1 |

FR-0 is closed. Mobile deletion and `surety_app` creation were authorized and completed in FR-1.

## FR-1 execution status — 2026-07-16

| Dimension | Status | Evidence |
|---|---|---|
| Backend/domain | PASS for FR-1 scope | Canonical design-token source expanded additively; Flutter generator added; token contract **14/14** |
| Mobile UI | PASS for FR-1 foundation | Fresh `surety_app`; Surety branding; shell; 7 official + 4 compatibility theme IDs; component/state primitives; native identity/config scaffold |
| Dashboard UI | PASS for FR-1 compatibility scope | Existing dashboard preserved; shared token import, additive theme switcher, legacy preferences retained |
| Integrated | **BLOCKED** | Safe local Supabase bootstrap and typed capability/workspace adapters pass; real authenticated session + workspace capability-manifest fetch not yet proven |
| Promotion/quality | PASS for engineering scope | Flutter analyzer fatal-warnings clean; Flutter **13/13**; dashboard TypeScript/Jest **4/4**/production build; Android debug APK built |

### FR-1 completed deliverables

- Replaced deleted legacy mobile tree with clean Flutter `surety_app` while preserving Android package compatibility.
- Added production-fail-closed environment parsing and startup failure UI with no secret disclosure.
- Added Riverpod/GoRouter/Supabase bootstrap, auth/session providers, generic platform function client, workspace context store, capability manifest adapter, failure model, and secure value store.
- Added canonical mobile shell and five quick actions: Scan, Upload, Consent, Share, Request.
- Expanded canonical tokens to Executive Paper, Cyber Midnight, High Contrast, Terracotta, Forest, Ocean, Royal Purple plus Light/Dark/Wise Green/Obsidian compatibility IDs.
- Added TypeScript→Flutter token generation; Flutter themes consume generated colors/radii.
- Added reusable primary/secondary/tertiary/destructive button, card, chip, input, skeleton, state, and bottom-sheet primitives.
- Added Android/iOS/web Surety identity, minimum permission declarations, and typed `surety://auth-callback` scaffold.
- Dashboard consumes the shared token source with additive theme options; existing route design was not changed.

### FR-1 verification

- `deno test supabase/tests/platform_s1_5_design_tokens.test.ts`: **14/14**.
- `flutter analyze --fatal-warnings`: **0 issues**.
- `flutter test`: **13/13**.
- Android test-config debug APK: built successfully.
- Dashboard `npx tsc --noEmit`: pass.
- Dashboard Jest: **4/4**.
- Dashboard `npm run build`: pass, 71/71 pages; pre-existing hook/font/Node/Browserslist warnings remain recorded.

### Active blocker

`FR1-INTEGRATION-001`: A real authenticated Supabase session, selected workspace, and `capability-manifest` response have not been exercised on the new client. Do not mark FR-1 Integrated complete or begin user-visible identity flows against production until a safe development/test account and backend environment are available. No credentials should be entered through chat or committed to source.

### Demo authentication readiness — 2026-07-16

- Root cause of unexpected phone call identified: dashboard phone login used custom `send-otp`, which called 2Factor `AUTOGEN`; this is not Supabase native SMS transport and can inherit provider account routing.
- Replaced AUTOGEN with an explicit custom-OTP `/SMS/{phone}/{otp}/{template}` request. The implementation cannot select a voice endpoint.
- Added mandatory `TWOFACTOR_SMS_TEMPLATE`; function fails closed when absent.
- Mobile `surety_app` now has phone/SMS-code UI, secure Edge Function verification, real Supabase token redemption, and a session-aware router guard.
- Local verification: OTP transport **4/4**, shared token **14/14**, Flutter analyzer clean, Flutter **14/14**, APK build pass, dashboard TypeScript pass, Jest **4/4**.

`DEMO-AUTH-PROVIDER-001` — **deployment/live-validation action required before live demo**:

1. Confirmed by user: `TWOFACTOR_API_KEY` and `TWOFACTOR_SMS_TEMPLATE` already exist in Supabase secrets; approved template name is `PrivacyKavach`.
2. Deploy the changed `send-otp` function and its shared module.
3. Test one approved demo phone end-to-end on dashboard and mobile: SMS received (not call) → OTP accepted → Supabase session created → dashboard/mobile protected route opens.

Until these four actions pass, authentication is engineering-complete locally but **not live-demo certified**.

`PUBLIC-ONBOARD-DEPLOYMENT-001` — **production deployment/security blocker**:

- `https://www.privacykavach.com/onboard/text-token` currently renders the public upload/signature portal without login. Public access itself is intentional: the unguessable, scoped, expiring token is the credential.
- `text-token` is not a known development token and should render an invalid/expired state unless it is a real active database token.
- The current `dev` branch no longer contains `/onboard/[token]`; it was deleted in commit `92600e7`. The final historical implementation before deletion did call `/api/upload-link/{token}` and rejected invalid tokens.
- Therefore production is serving a stale/different revision or different validation behavior. Do not claim this route fixed from current source.

Required authorized deployment actions:

1. Identify the exact Vercel/production commit serving `privacykavach.com`.
2. Check whether `text-token` is an active `upload_links.link_code`; revoke it immediately if it is unintended.
3. Confirm production `/api/upload-link/text-token` returns 404/410 for an invalid/expired token.
4. Redeploy the approved current dashboard revision or explicitly restore a hardened onboarding route that performs server-side token validation before rendering uploader content.
5. Verify invalid, expired, exhausted, revoked, and valid token cases; no client/firm/purpose data may render before validation.

## FR-2 tranche 1 execution status — 2026-07-16

**Scope:** `implementation_plan_frontendui.md` FR-2 maps to master-plan sprints S1.1–S1.4 (identity/biometric, org/workspace/RBAC admin, invitations/private-vault, onboarding). This tranche covers only the S1.1 mobile slice.

**Finding:** The S1.1 backend migration (`20260827000000_platform_s1_1_identity.sql`) was fully real, but FR-1's phone login never reached it — `send-otp`/`verify-otp` only produce a bridged Supabase Auth session against the legacy `public.profiles` path. No `platform.identities`/`platform.sessions` row existed for any mobile user, so the capability tracker's "Identity/passkey/biometric/session/device" Mobile column (row below) was accurately `FAIL`, not merely unassessed.

| Dimension | Status | Evidence |
|---|---|---|
| Backend/domain | PASS (pre-existing, unchanged this tranche) | `platform.identities`/`auth_factors`/`sessions`/`remote_wipe_orders` + RPCs already real from S1.1 |
| Mobile UI | PARTIAL | `IdentitySessionController` bootstraps `register_identity`+`start_session` on sign-in; Sessions & Devices screen (list/revoke/revoke-all); Sign-in methods screen (list/revoke, SF-1/SF-2 mirrored client-side); reauth step-up sheet for `revoke_factor` bridged to the existing SMS OTP channel. Biometric enrollment, passkey enrollment, and remote-wipe UI **not built** |
| Dashboard UI | NOT STARTED | No dashboard work in this tranche |
| Integrated | PARTIAL | Real RPCs end-to-end, no mocks; but a revoked `platform.sessions` row does not itself invalidate the holder's existing Supabase JWT — that gate is local to this engine's own RLS reads, not yet a general session-liveness check across other API surfaces |
| Promotion/quality | PASS for shipped scope | `flutter analyze` 0 issues; `flutter test` 32/32 (18 new) |

### Completed deliverables

- `IdentitySessionController` (idempotent bootstrap via secure-storage-cached session id across restarts).
- Sessions & Devices screen: list, revoke one, "sign out of all other devices" (`revoke_session`/`revoke_all_sessions` — not gated by reauth per `platform.sensitive_actions`).
- Sign-in methods screen: list/revoke factors via `revoke_factor`, with SF-1/SF-2 mirrored client-side so the button disables before a database error.
- Reauth step-up bottom sheet: gates `revoke_factor` through `require_reauth`/`complete_reauth`, re-proving the phone factor via the existing SMS OTP channel without redeeming a second Supabase session.
- Sign-out now revokes the platform session before ending the Supabase session.

### Verification

- `flutter analyze`: 0 issues.
- `flutter test`: 32/32 (18 new — SF-1/SF-2 invariant + row-parsing unit tests, phone-normalization unit tests, Sessions & Devices / Sign-in-methods widget tests against a fake `IdentityRepository`).

### Updated capability/workflow tracker rows

| Workflow | Backend | Mobile | Dashboard | Integrated | Promotion |
|---|---|---|---|---|---|
| Identity/passkey/biometric/session/device | PARTIAL | **PARTIAL** (was FAIL) | PARTIAL | PARTIAL (was FAIL) | NOT ASSESSED |

### Open items (not blockers to this tranche, but real remaining scope)

- Biometric enrollment/unlock and remote-wipe UI: blocked on `platform.device_keys` (S0.5) client-side key generation/enrollment, which does not exist on mobile yet. Belongs with vault/E2EE client work, not identity alone.
- Passkey/WebAuthn enrollment: realistically a dashboard/web-client concern, not native mobile.
- **S1.2 (org/workspace/RBAC administration), S1.3 (invitations/private-vault linking), S1.4 (onboarding)** — the rest of FR-2 — untouched by this tranche.

Full detail: `docs/Audit/KNOWN_GAPS.md` ("FR-2 tranche 1" entry) and `IMPLEMENTATION_MASTER_PLAN.md` §21 (FR-2 tranche 1 row).

## FR-2 tranche 2 execution status — 2026-07-16

**Scope:** Starting S1.2 (organization/workspace/RBAC administration), the second of FR-2's four mapped sprints.

**Finding:** `public.memberships`/`public.membership_role_assignments` carry a **self-only** RLS read policy — every other workspace-scoped table (`groups`, `roles`, documents, jobs, ...) uses the broader `user_has_workspace_membership()` check. Every `admin_*` RPC in the S1.2 migration is a mutation; none returns a member roster, and no view/RPC does either. **There is currently no safe client-callable way to list a workspace's other members** — this blocks every admin UI (member management, role assignment, group membership) on both mobile and dashboard, not just this tranche.

| Dimension | Status | Evidence |
|---|---|---|
| Backend/domain | PASS for mutations, **gap identified** for reads | Full `admin_*` CRUD RPC set exists (roles/groups/members/assignments); no member-roster read path exists at any layer |
| Mobile UI | PARTIAL | Workspace switcher built and real: `WorkspaceRepository.listMyMemberships()` (self-scoped join across memberships→workspaces→organizations→membership_role_assignments→roles) + switcher screen, reachable from More → Workspace. Role/group CRUD, member lifecycle actions, and the effective-permission inspector **not built** — blocked on the roster-read gap above |
| Dashboard UI | NOT STARTED | No dashboard work in this tranche |
| Integrated | PARTIAL | Workspace switch is real and persists via `activeWorkspaceProvider`; no admin mutation wired yet |
| Promotion/quality | PASS for shipped scope | `flutter analyze` 0 issues; `flutter test` 40/40 (8 new) |

### Completed deliverables

- `WorkspaceRepository`/`WorkspaceMembership` — real join query reading only what `memberships_self_read` already permits.
- Workspace Switcher screen: lists the caller's memberships (workspace, organization, role), only `active`-status memberships are selectable, switches the persisted active workspace.
- More page "Workspace" section entry point.

### Verification

- `flutter analyze`: 0 issues.
- `flutter test`: 40/40 (8 new — membership row-parsing unit tests, switcher widget tests).

### Open items / blocker

- **No member-roster read path** (table RLS or RPC) exists for `memberships`/`membership_role_assignments` beyond the caller's own row. This is a backend/RLS design decision (should any member see the roster, or only admins?), not a UI gap — needs a short design decision before the next S1.2 tranche can build member/role/group management UI. See `KNOWN_GAPS.md` "FR-2 tranche 2" entry.
- Role CRUD, group CRUD, member lifecycle (suspend/remove/reactivate), and the effective-permission inspector are not started, pending the above.
- `create_organization` (likely S1.4 onboarding territory) not attempted.

## FR-2 tranche 3 execution status — 2026-07-16

**Scope:** Resolving tranche 2's blocker, then building member management on top of it.

**Decision made:** added `public.list_workspace_members(p_workspace_id)` (migration `20260865000000_platform_fr2_s1_2_member_roster.sql`) requiring owner/admin — mirrors `effective_permissions`'s existing "inspect others" rule. This is a documented, revisitable choice (a more permissive "any member can see the roster" policy is equally defensible) rather than a silent pick; recorded in the migration's own header comment. SQL test `platform_fr2_s1_2_member_roster.sql`: 5/5 (owner sees full roster; plain member denied; non-member denied; cross-workspace isolation; removed members excluded).

**Unrelated bugs found and fixed while validating locally (`scripts/platform_local_chain.sh`):** the full migration chain had been silently broken since S6.4/S7.1 shipped — see `KNOWN_GAPS.md` for full detail. Two chain-breaking bugs fixed (preference-category check constraint; S7.1's `ON CONFLICT` target). Five further stale-assertion/inventory findings (S1.5/S1.7/S1.9 SQL tests, two deno checks) identified but left open — out of scope for FR-2.

| Dimension | Status | Evidence |
|---|---|---|
| Backend/domain | RESOLVED for the roster read | New RPC + SQL test, 5/5; registered as `ADMIN_RPC.listMembers` (deno contract test 18→19 endpoints, 8/8) |
| Mobile UI | PARTIAL-COMPLETE | Members screen: roster, change system role, suspend/reactivate, remove — all gated by the RPC's own owner/admin check. Custom role CRUD, group/department/team CRUD, and a dedicated effective-permissions inspector UI **not built** (deliberately deferred as lower-value than member lifecycle management, not blocked) |
| Dashboard UI | NOT STARTED | No dashboard work in this tranche |
| Integrated | PARTIAL | All member/role mutations are real RPC calls, no mocks |
| Promotion/quality | PASS for shipped scope, plus two independent pre-existing chain-breaking bugs fixed | `flutter analyze` 0 issues; `flutter test` 53/53 (21 new); full local migration chain applies clean (124 files); pre-existing S1.2 SQL suite unaffected (13/13) |

### Completed deliverables

- `public.list_workspace_members` RPC + SQL test.
- `WorkspaceRepository`: `listMembers`, `listRoles`, `assignRole`, `revokeRole`, `suspendMember`, `removeMember`, `reactivateMember`.
- Members screen + action sheet, reachable from More → Members.
- Two pre-existing chain-breaking migration bugs fixed (see `KNOWN_GAPS.md`).
- A repeated `.ignore()`-shaped bug fixed across four screens (this tranche's Members screen plus tranche 1/2's Sessions & Devices, Sign-in-methods, Workspace Switcher) where a synchronously-rejecting repository future raced `FutureBuilder`'s listener attachment and was flagged as an unhandled zone error.
- `identity_repository.dart`'s `revokeFactor` error-code match corrected from the symbolic `'check_violation'` to the actual PostgREST SQLSTATE `'23514'`.

### Verification

- `flutter analyze`: 0 issues.
- `flutter test`: 53/53 (21 new).
- SQL: full local chain (124 migrations) applies clean; new roster test 5/5; existing `platform_s1_2_org_workspace_admin.sql` 13/13 unaffected.
- deno: `platform_s1_2_admin_contract.test.ts` 8/8.

### Open items

- Custom role CRUD, group/department/team CRUD, effective-permissions inspector UI — deferred, not started.
- `create_organization` (S1.4 onboarding territory) not attempted.
- Five stale-assertion/inventory findings from the chain-validation pass remain open (see `KNOWN_GAPS.md`) — recommend a dedicated remediation pass.
- Next: S1.3 (invitations + private-vault linking), then S1.4 (onboarding).

## FR-2 tranche 4 execution status — 2026-07-16

**Scope:** S1.3 (invitations + private-vault linking), the third of FR-2's four mapped sprints.

**Finding:** Same shape as tranche 3's S1.2 gap — `platform.invitations` has no RLS policy and no GRANT to `authenticated` at all, despite a complete create/view/accept/resend/cancel/expire RPC surface. No way to list a workspace's invitations for an admin console.

**Resolution:** `public.list_workspace_invitations(p_workspace_id)` (migration `20260866000000_platform_fr2_s1_3_invitation_roster.sql`), owner/admin only, same rule as `list_workspace_members`. SQL test `platform_fr2_s1_3_invitation_roster.sql`: 5/5. Registered as `INVITATION_RPC.list` (deno contract 6→7 endpoints, 10/10).

| Dimension | Status | Evidence |
|---|---|---|
| Backend/domain | RESOLVED for the invitation-list read | New RPC + SQL test, 5/5; `INVITATION_RPC.list` registered |
| Mobile UI | PARTIAL-COMPLETE | Invitations screen (list/create/resend/cancel) + Accept-invitation screen (preview/accept, auto-switches to the joined workspace). CSV bulk import present in the channel picker but not functional as bulk import (creates one invitation, same as email) |
| Dashboard UI | NOT STARTED | No dashboard work in this tranche |
| Integrated | PARTIAL | All invitation mutations are real RPCs, no mocks; deep-link handling for `invitation.accept` (listed pending in `FR0_MOBILE_PRESERVATION_LEDGER.md`) not wired — accepting requires manually pasting the code; channel-delivery worker (SMS/email/WhatsApp dispatch) existence not verified — the UI shows a copyable code instead of claiming automatic delivery |
| Promotion/quality | PASS for shipped scope | `flutter analyze` 0 issues; `flutter test` 73/73 (20 new) |

### Completed deliverables

- `public.list_workspace_invitations` RPC + SQL test.
- `InvitationRepository`: `listInvitations`, `createInvitation`, `resendInvitation`, `cancelInvitation`, `viewInvitation`, `acceptInvitation`.
- Invitations screen (admin) + Accept-invitation screen (invitee), reachable from More → Invitations / Join a workspace.
- Private-vault linking required no dedicated UI: `accept_invitation`'s server-side auto-provisioned "Personal Vault" workspace appears via tranche 2's workspace switcher.

### Verification

- `flutter analyze`: 0 issues.
- `flutter test`: 73/73 (20 new).
- SQL: full local chain applies clean; new invitation-roster test 5/5; existing `platform_s1_3_invitations.sql` 15/15 unaffected.
- deno: `platform_s1_3_invitation_contract.test.ts` 10/10.

### Open items

- CSV bulk import (real file upload + batch creation) not built.
- Deep-link handling for invitation URLs (`invitation.accept` typed action) not wired.
- Whether the async channel-delivery job (SMS/email/WhatsApp) actually exists was not verified — out of scope for this tranche.
- Next: S1.4 (onboarding) — the last of FR-2's four mapped sprints.

## FR-2 tranche 5 execution status — 2026-07-16

**Scope:** S1.4 (onboarding), the fourth and last of FR-2's four mapped sprints.

**Finding:** No roster-read gap this time — all five onboarding RPCs are self-scoped and fully granted. Template/step catalogs are static, unwritable reference data mirrored as Dart constants rather than fetched.

**Real gap found (not fixed — a design disconnect, not a blocking bug):** `platform.template_descriptors.roles` is not wired to actual role creation. `create_organization` (S1.2) only seeds from `platform.template_role_seeds`, which has one entry (`'default'`, 5 generic roles). Every template today produces the same 5 roles regardless of which one was chosen.

| Dimension | Status | Evidence |
|---|---|---|
| Backend/domain | PASS (pre-existing, self-scoped, no gap) | 5 RPCs granted to `authenticated`; static template/step catalogs need no RLS |
| Mobile UI | PARTIAL-COMPLETE | Full 13-step onboarding wizard real and working for the generic-role path (template picker → workspace creation → step-by-step flow → resume support). Template-specific role/capability/terminology seeding not wired; several smaller steps are explanatory-only (see Open items) |
| Dashboard UI | NOT STARTED | No dashboard work in this tranche |
| Integrated | PARTIAL | All onboarding RPCs are real, no mocks |
| Promotion/quality | PASS for shipped scope | `flutter analyze` 0 issues; `flutter test` 87/87 (14 new) |

### Completed deliverables

- `OnboardingRepository`: `start`, `completeStep`, `getProgress`, `checkTrialEligibility`, `abandon`.
- `WorkspaceRepository.createOrganization` (wraps S1.2's `create_organization`, needed to turn a template choice into a real workspace).
- `OnboardingScreen`: template picker, generic step renderer for all 13 step keys, resume-at-`current_step` support, invite-team step links to the FR-2 tranche 4 Invitations screen.
- Login now checks for an existing active membership and routes to onboarding instead of Home when the user has none; More page also offers manual "Set up a new workspace" re-entry.

### Verification

- `flutter analyze`: 0 issues.
- `flutter test`: 87/87 (14 new).
- No new SQL migration or test needed.

### Open items

- Template-specific role/capability/terminology/widget/policy seeding is not wired (the gap above) — the single most significant open item from this tranche.
- Resume only checks the caller's first active membership, not a specific workspace.
- No workspace-rename affordance during setup steps.
- Accessibility-choice step has no real settings screen to link to yet.
- Trial-eligibility step shows truthful eligibility but cannot start a trial (S5.1 Billing scope).
- `abandon_onboarding` has no UI trigger.

## FR-2 status: S1.1–S1.4 mobile scope complete

All four sprints FR-2 maps to (S1.1 Identity, S1.2 Org/Workspace/RBAC, S1.3 Invitations, S1.4 Onboarding) now have a real, working mobile surface, with every open item honestly logged in `KNOWN_GAPS.md` rather than hidden. Dashboard UI across all of FR-2 remains NOT STARTED. Next: FR-3 (shells/navigation/More/Settings) per `implementation_plan_frontendui.md`, or dashboard parity for FR-2 — user's call.
