# PrivacyKavach Sprint Execution Plan — Phase 0 and Phase 1
# 2031 Vision — Sprints 1 through 8 (Weeks 1-16)

Date: 2026-07-08  
Team: CTO + 1-2 Mobile Engineers + 1-2 Platform Engineers + 1 Web Engineer

---

## Sprint Conventions

**Sprint length:** 2 weeks  
**Definition of Done:**
1. Feature works in staging.
2. Acceptance criteria met.
3. Relevant tests added.
4. No new schema drift introduced.

**Severity of Backlog Tickets:**
- P0 = Done in this sprint or product is broken
- P1 = Core sprint deliverable
- P2 = Added when P1 is complete early

---

# PHASE 0: PLATFORM TRUTH (Sprints 1-2, Weeks 1-4)

**Theme:** Fix what is broken before building what is new.  
**Goal:** No more schema drift, mock routing, or public claims ahead of reality.

---

## Sprint 1: Schema Truth and Structural Fixes (Weeks 1-2)

**Goal:** Close all gaps that break critical workflows.

### Platform Tasks

**PK-BLG-001 | P0 | Schema Audit**
```
Owner: Platform Lead
Days: 3

Tasks:
1. Build schema-function compatibility matrix (spreadsheet or doc).
   - List all 25+ Edge Functions
   - For each: what tables/fields it reads/writes
   - Flag every field name that doesn't match current schema
2. Document all mismatches in a single issue list.
3. Tag each mismatch: Fix | Deprecate | Remove

Acceptance criteria:
- Compatibility matrix exists with all functions covered.
- No function references fields/tables that don't exist.
```

**PK-BLG-002 | P0 | Fix Access Request Function**
```
Owner: Platform Lead
Days: 2
Depends on: PK-BLG-001

Tasks:
1. Rewrite process-access-request/index.ts
   - Remove references to data_principals, vaulted_at, expires_at, metadata, dpdp_audit_logs
   - Use pii_inventory, profiles, tenants with current fields
   - Write to audit_ledger correctly
2. Write E2E test: valid request returns inventory items
3. Write E2E test: invalid OTP returns 401

Files to change:
  supabase/functions/process-access-request/index.ts

Acceptance criteria:
- Function runs without schema errors against live DB.
- E2E test passes.
```

**PK-BLG-003 | P0 | Fix Compliance Score Function**
```
Owner: Platform Lead
Days: 2
Depends on: PK-BLG-001

Tasks:
1. Rewrite compute-compliance-score/index.ts
   - Fix: pii_inventory.status → pii_inventory.consent_status
   - Fix: requires_review_after → retention_until
   - Fix: consent_artifacts.status ACTIVE → 'active' (lowercase)
2. Add score breakdown fields: consent, retention, rights_sla
3. Write test: tenant with mixed consent states gets correct score

Files to change:
  supabase/functions/compute-compliance-score/index.ts

Acceptance criteria:
- Score is deterministic for given data state.
- No schema errors in function.
- Tests cover empty, partial, healthy tenants.
```

**PK-BLG-032 | P0 | Secure Link Hardening**
```
Owner: Platform Lead
Days: 1

Tasks:
1. Review create-secure-link and view-secure-link functions
2. Verify: expiry is checked server-side on EVERY access
3. Verify: max_views is decremented and enforced server-side
4. Add test: accessing expired link returns 410
5. Add test: accessing link beyond max_views returns 410

Files to check:
  supabase/functions/create-secure-link/index.ts
  supabase/functions/view-secure-link/index.ts
  kavach-dashboard/src/app/view/[linkId]/page.tsx
```

**PK-BLG-036 | P0 | Website Messaging Cleanup**
```
Owner: Web Lead
Days: 2

Tasks:
1. kavach-dashboard/src/app/product/page.tsx
   - Remove "AES-256-GCM" claim — product uses ChaCha20
   - Remove "30-Day Auto-Purge" as a positioned feature — it's a config option
2. kavach-dashboard/src/app/developers/page.tsx
   - Remove: "@kavach/react" SDK import — this package does not exist
   - Replace with: "API integration surfaces are planned. Contact us for early access."
3. kavach-dashboard/src/app/page.tsx
   - Remove claim: "Military-Grade... before your next government inspection" 
     (the encryption now works but remove military language, replace with: "Encrypted with ChaCha20-Poly1305 before upload")
4. Verify no other pages reference features not yet shipped

Acceptance criteria:
- No public page claims a feature that does not exist in code.
```

### Mobile Tasks

**PK-BLG-005 | P0 | Remove Hardcoded Tenant/User IDs**
```
Owner: App Lead
Days: 1

File: kavach_app/lib/features/discover/guided_discovery_screen.dart

Current code (lines 25-30):
  _vaultService = ref.read(vaultServiceProvider(VaultServiceConfig(
    tenantId: 'tenant_1',
    userId: 'user_1',
  )));

Fix:
  final profile = ref.read(authProfileProvider);
  _vaultService = ref.read(vaultServiceProvider(VaultServiceConfig(
    tenantId: profile.tenantId,
    userId: profile.id,
  )));

Acceptance criteria:
- VaultServiceConfig always populated from auth state.
- Graceful error shown if user is not authenticated.
```

**PK-BLG-006 | P0 | Replace Mock Role Provider**
```
Owner: App Lead
Days: 1

File: kavach_app/lib/features/dashboard/screens/dashboard_router.dart

Current code:
  final mockRoleProvider = StateProvider<RBACRole>((ref) => RBACRole.auditor);

Fix:
  final currentRole = ref.watch(authProfileProvider.select((p) => p.role));
  // Map profile.role string to RBACRole enum

Acceptance criteria:
- Role is read from authenticated profile.
- No StateProvider with hardcoded 'auditor' in production code.
- ZK dashboard hidden behind feature flag, not role default.
```

### Sprint 1 Output
- Schema drift document created.
- 4 P0 platform issues fixed.
- 2 P0 mobile issues fixed.
- No new schema drift introduced.

---

## Sprint 2: Identity, Middleware, and Rights Plumbing (Weeks 3-4)

**Goal:** Fix auth context everywhere. Split rights from grievance. Add consent hash chain.

### Platform Tasks

**PK-BLG-013 | P0 | Server-Side Consent Hash Chain**
```
Owner: Platform Lead
Days: 2

Tasks:
1. Create Postgres trigger function (see ADR-003 for code)
2. Attach trigger to consent_logs BEFORE INSERT
3. Remove hash computation from supabase_service.dart
4. Remove hash computation from trigger-consent-bot/index.ts
5. Tamper test: manually insert a row, verify chain breaks

Acceptance criteria:
- All consent_log inserts from any source compute hash via trigger.
- Chain can be verified end-to-end from genesis.
```

**PK-BLG-007 | P1 | Edge Function Auth Middleware**
```
Owner: Platform Lead
Days: 2

Tasks:
1. Create supabase/functions/_shared/auth.ts:
   export async function requireAuth(req, supabase) {
     const { data: { user }, error } = await supabase.auth.getUser()
     if (error || !user) throw new UnauthorizedError()
     const { data: profile } = await supabase.from('profiles')
       .select('tenant_id, role').eq('id', user.id).single()
     return { user_id: user.id, tenant_id: profile.tenant_id, role: profile.role }
   }
2. Update ALL protected edge functions to call requireAuth
3. Functions that take tenant_id from body should ignore it for protected ops

Functions to update:
  compute-compliance-score, generate-ropa, create-secure-link,
  generate-upload-url, process-erasure, process-access-request

Acceptance criteria:
- Calling any protected function without auth returns 401.
- Tenant context always comes from JWT, not request body.
```

**PK-BLG-008 | P0 | Split Rights from Grievance Workflow**
```
Owner: Platform Lead + Web Lead
Days: 3

Tasks:
1. Create schema migration: rights_requests table (see data architecture doc)
2. Create schema migration: verification_sessions table
3. Create edge function: submit-rights-request
   - Accepts all 4 request types
   - Creates rights_request record
   - Sends OTP to principal_email
4. Create edge function: verify-rights-request
   - Validates OTP
   - Updates status to 'verified'
   - Sets due_at based on sla_rules
5. Rewrite kavach-dashboard/src/app/rights/[tenantSlug]/page.tsx
   - Use submit-rights-request instead of submit-grievance
   - Each request type calls dedicated endpoint
6. Create /dashboard/rights route for operator view

Acceptance criteria:
- Access/correction/erasure/nomination create rights_request, not grievance_ticket.
- OTP is sent and validated.
- Operator sees requests in /dashboard/rights with SLA indicator.
```

### Web Tasks

**PK-BLG-009 (partial) | P0 | OTP Verification for Rights**
```
Owner: Web Lead
Days: 2

Delivered as part of PK-BLG-008.
The public rights form has a two-step flow:
  Step 1: Fill request details → "Check your email for a verification code"
  Step 2: Enter OTP → request is verified and forwarded to operator

Acceptance criteria:
- Cannot proceed without OTP.
- OTP expires after 10 minutes.
- 3 failed attempts = locked for 10 minutes.
```

### Sprint 2 Output
- Consent hash chain is server-authoritative.
- Rights and grievance workflows are distinct with state machines.
- OTP identity verification live.
- All edge functions use shared auth middleware.

---

# PHASE 1: CORE WORKFLOWS (Sprints 3-6, Weeks 5-12)

**Theme:** Build the five flagship workflows that create customer value.

---

## Sprint 3: Rights Completion + SLA + Consent Templates (Weeks 5-6)

### Platform Tasks

**PK-BLG-010 | P1 | SLA Timers and Escalation**
```
Owner: Platform Lead
Days: 2

Tasks:
1. Create sla_rules migration + default seed data:
   - access: 7 days
   - correction: 7 days
   - erasure: 7 days
   - nomination: 7 days
   - grievance: 30 days
2. Create scheduled edge function: check-sla-deadlines
   - Runs every 6 hours
   - Finds requests where due_at < now() AND status NOT IN ('fulfilled', 'rejected')
   - Updates status to 'overdue'
   - Emits compliance_event: rights.overdue
3. Dashboard shows overdue count as badge on rights/grievances nav

Acceptance criteria:
- Overdue requests are automatically marked.
- Dashboard shows SLA risk.
```

**PK-BLG-014 | P1 | Purpose Catalog and Consent Templates**
```
Owner: Platform Lead
Days: 2

Tasks:
1. Create purpose_catalog migration + seed with 10 common purposes
2. Create consent_templates migration
3. Update trigger-consent-bot to use template-based messages
4. Default templates in 5 languages (en, hi, kn, ta, te)
5. Admin panel (or DB seeded) to manage purposes

Acceptance criteria:
- Consent messages use templates from DB, not hardcoded strings.
- Templates support all 5 languages.
```

**PK-BLG-011 | P1 | Branded Public Portal**
```
Owner: Web Lead
Days: 2

Tasks:
1. Create tenant_settings migration
2. Add /dashboard/settings/portal route with logo/name/contact form
3. Public portals (/rights/[slug], /grievance/[slug]) use tenant branding
4. White-label fallback for tenants without config

Acceptance criteria:
- Tenant logo and display name appears on public portals.
```

**PK-BLG-012 | P1 | Webhooks**
```
Owner: Platform Lead
Days: 2

Tasks:
1. Create webhook registration in tenant_settings
2. Create webhook-dispatcher edge function
   - Reads from webhook_delivery pgmq queue
   - Signs payload with HMAC-SHA256
   - Delivers with retry (max 5, exponential backoff)
3. Rights and grievance lifecycle events push to queue
4. Dashboard: /dashboard/settings/webhooks with delivery log

Acceptance criteria:
- Webhook delivered on rights.request_created, rights.fulfilled, grievance.resolved
- Failed deliveries visible in dashboard
- Test endpoint available
```

### Sprint 3 Output
- Full rights lifecycle working end-to-end.
- SLA enforcement live.
- Branded portals.
- Webhooks for rights and grievance.

---

## Sprint 4: Guided Discovery v1 + Classification (Weeks 7-8)

### Mobile Tasks

**PK-BLG-017 | P1 | Productize Guided Discovery**
```
Owner: App Lead
Days: 4

Tasks:
1. Fix guided_discovery_screen.dart auth context (done in Sprint 1)
2. Add file type badges and size information to scan results
3. Show confidence level and document type clearly in UI
4. Vault button triggers consent flow if phone available
5. Add folder scan progress indicator
6. Web upload portal: Create /dashboard/upload route in Next.js
   - Drag-and-drop + click-to-select
   - Calls generate-upload-url edge function
   - Shows scan results after upload

Acceptance criteria:
- User can discover files, see classification and confidence.
- One-tap vault flow works from discovery results.
```

**PK-BLG-018 | P1 | Classification Expansion**
```
Owner: App Lead + ML
Days: 4

Tasks:
1. Expand regex rules for: passport, voter ID, driving licence
2. Add: driving_licence_regex = /[A-Z]{2}\d{2}\s?\d{11}/i
3. Add: passport_regex = /[A-Z][1-9]\d{7}/
4. Add: bank statement pattern detection (IFSC, account number patterns)
5. Add: phone_number_regex (Indian mobile format)
6. Update PIIType enum with all new types
7. Update document classifier labels if TFLite model supports new classes
8. Create labeled test dataset for each new type (minimum 20 samples)
9. Measure precision/recall for each type

Acceptance criteria:
- New labels are detected with > 80% precision on test set.
- Evaluation results documented in repo.
```

**PK-BLG-019 | P1 | Manual Review Queue**
```
Owner: App Lead + Web Lead
Days: 2

Tasks:
1. Create review_queue migration
2. When confidence < 0.65, create review_queue entry instead of auto-vault
3. Mobile: show "Needs Review" state clearly in discovery results
4. Dashboard: /dashboard/review route shows pending reviews
5. Operator can: approve (with optional label correction) or reject
6. Approved items proceed to vault flow

Acceptance criteria:
- Low-confidence findings go to review queue, not auto-vault.
- Operator can resolve in dashboard.
- Review decisions are audit logged.
```

### Sprint 4 Output
- Discovery v1 is a shippable feature.
- Classification covers 8+ Indian ID types.
- Low-confidence detections go to operator review.

---

## Sprint 5: Consent Timeline + Observability (Weeks 9-10)

### Platform Tasks

**PK-BLG-015 | P1 | Consent Timeline and Revocation**
```
Owner: Platform Lead
Days: 3

Tasks:
1. Create scheduled job: check-consent-expiry
   - Marks consent_artifacts.status = 'expired' when valid_until < now()
   - Emits compliance_event: consent.expired
2. Update dashboard to show expired consents under compliance gaps
3. Add "Revoke Consent" button in vault detail view
4. Revocation calls process-erasure + creates consent_log entry
5. Consent timeline: /dashboard/consent shows all consent events

Acceptance criteria:
- Expired consents surfaced in dashboard.
- Revocation triggers erasure and consent log.
```

**PK-BLG-033 | P1 | Structured Logs and Correlation IDs**
```
Owner: Platform Lead
Days: 2

Tasks:
1. Create shared logging utility in supabase/functions/_shared/logger.ts
   - Structured JSON format (see architecture doc)
   - Includes correlation_id, tenant_id, user_id, event, duration_ms
2. Update all Edge Functions to use logger
3. Mobile app: add correlation_id header to all API requests
4. Dashboard: add correlation_id header to all API requests
5. Configure log routing to Axiom or similar (or console for now)

Acceptance criteria:
- Every Edge Function emits structured logs.
- Critical flows (vault, consent, rights) are traceable with correlation_id.
```

**PK-BLG-035 | P1 | Rate Limiting on Public Forms**
```
Owner: Platform Lead
Days: 1

Tasks:
1. Add rate limiting to submit-rights-request: 5 per IP per 10 min
2. Add rate limiting to submit-grievance: 5 per IP per 10 min
3. Add rate limiting to verify-rights-request: 3 attempts per request_id
4. Return 429 with retry_after header

Acceptance criteria:
- Automated submission attempts are blocked.
- Legitimate users are not affected.
```

**PK-BLG-034 | P1 | Queue-Backed Retries**
```
Owner: Platform Lead
Days: 2

Tasks:
1. Consent delivery failures queue to consent_delivery pgmq queue
2. Webhook failures queue to webhook_delivery queue
3. Create queue-consumer edge function (runs every minute via cron)
4. Exponential backoff: 1m, 5m, 15m, 1h, 4h → then dead-letter
5. Dead-letter visible in /dashboard/settings/notifications

Acceptance criteria:
- Consent delivery retries automatically on failure.
- Failed webhooks don't block the main flow.
- Dead-letters are visible to operators.
```

### Sprint 5 Output
- Consent lifecycle is fully visible and managed.
- Observability is in place.
- Public portals are protected from abuse.

---

## Sprint 6: Evidence Backbone + DPDP Obligations (Weeks 11-12)

### Platform Tasks

**PK-BLG-022 | P1 | DPDP Obligation Catalog**
```
Owner: Platform Lead
Days: 2

Tasks:
1. Create dpdp_obligations migration
2. Seed with core DPDP Act obligations (Sections 4, 6, 8, 9, 11, 12, 17)
3. Create compliance_controls migration
4. Seed with controls for each obligation
5. All seed data is versioned (version = 1)

Acceptance criteria:
- Obligations exist with code, title, severity.
- Controls map to obligations.
- Catalog is queryable via PostgREST.
```

**PK-BLG-023 | P1 | Controls and Evidence Model**
```
Owner: Platform Lead
Days: 2

Tasks:
1. Create evidence_items migration
2. Create auto-evidence generation triggers:
   - document.vaulted → evidence item for DPDP-S4-LAWFUL-PROCESSING
   - consent.granted → evidence item for DPDP-S6-CONSENT
   - erasure.completed → evidence item for DPDP-S11-ERASURE
   - rights.fulfilled → evidence item for DPDP-S11-RIGHTS
3. Evidence status transitions: current → stale (30 days) → missing (if no refresh)

Acceptance criteria:
- Evidence items are auto-created from compliance events.
- Evidence has correct control linkage.
- Status lifecycle works correctly.
```

**PK-BLG-024 | P1 | Evidence Bundle Generation**
```
Owner: Platform Lead
Days: 2

Tasks:
1. Create evidence_bundles migration
2. Create generate-evidence-bundle edge function
3. Bundle includes: all current evidence, list of missing controls, generated_at
4. Bundle hash stored for tamper detection
5. Dashboard: "Download Audit Bundle" button in /dashboard/evidence

Acceptance criteria:
- Bundle generates in < 30 seconds for typical tenant.
- Missing evidence explicitly listed.
- Bundle hash is verifiable.
```

**PK-BLG-026 | P1 | Compliance Event Stream**
```
Owner: Platform Lead
Days: 2

Tasks:
1. Create compliance_events migration (with partition by tenant_id)
2. Create event-writer utility for edge functions
3. Update all workflows to emit events:
   - document.vaulted, consent.granted, consent.withdrawn
   - rights.request_created, rights.fulfilled
   - grievance.submitted, grievance.resolved
   - evidence.created, compliance.score_updated
4. Create timeline query function with cursor pagination

Acceptance criteria:
- Events are created for all major workflow actions.
- Timeline query returns events in chronological order.
```

### Sprint 6 Output
- DPDP obligation catalog is live.
- Evidence items are auto-generated from workflow actions.
- Audit-ready evidence bundles can be generated.
- Compliance event stream is running.

---

## Phase 0+1 Delivery Summary

| Sprint | Weeks | Major Deliverable |
|---|---|---|
| 1 | 1-2 | Schema drift fixed, hardcoded IDs removed, website cleaned |
| 2 | 3-4 | Auth middleware, rights/grievance split, OTP verification |
| 3 | 5-6 | SLA timers, purpose catalog, webhooks, branded portals |
| 4 | 7-8 | Guided discovery v1, expanded classification, review queue |
| 5 | 9-10 | Consent timeline, structured logs, rate limits, retries |
| 6 | 11-12 | Obligations catalog, evidence model, event stream |

At the end of Phase 1, PrivacyKavach can:
1. Accept and verify rights requests with identity proof and SLA tracking.
2. Capture consent with server-authoritative integrity.
3. Discover and classify Indian ID documents with human review fallback.
4. Track obligations and auto-generate evidence from compliance actions.
5. Show operators a real event timeline.
