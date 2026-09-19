# PrivacyKavach — Final CTO Engineering Blueprint
# 2031 Vision

Date: 2026-07-08  
Author perspective: CTO, thinking from 2031 back to today.

---

## The Single Most Important Thing

Build a platform internally. Sell one workflow externally.

Internally, PrivacyKavach is a multi-context compliance platform with events, rules, knowledge, and evidence.
Externally, it is the simplest DPDP compliance tool Indian organizations have ever used.

That tension is intentional. It is how you build something defensible while remaining accessible.

---

## What This Blueprint Is

This is not a feature list.  
This is the set of engineering decisions and principles that should guide every build decision for the next 3-5 years.

If a new engineer joins the team, this document should answer: "Why is the system built this way?"  
If a product decision is unclear, this document should provide the filter.

---

## The Five Engineering Pillars

### Pillar 1: Every subsystem answers one question

```
Discovery   → What personal data exists?
Consent     → Do we have permission to process it?
Evidence    → Can we prove what we did?
Rights      → Can we fulfill what the data principal asked?
Governance  → Are we compliant today?
Knowledge   → Why are we not compliant?
AI          → What should we do next?
```

This is not organizational. It is architectural.
Every engineer should immediately know which subsystem they are working in and what question it answers.

### Pillar 2: Rules decide. AI explains.

No LLM makes compliance decisions. Ever.
Rules evaluate evidence. LLM translates rule output into plain language.
This is non-negotiable because compliance verdicts have legal weight.

### Pillar 3: Events are the record of truth

Everything important in the system emits a compliance event.
The event stream is never modified or deleted.
Compliance history is a business asset, not just audit log hygiene.

### Pillar 4: Evidence is the product

Without the evidence layer, PrivacyKavach is a dashboard.
With it, PrivacyKavach is a compliance operating system.
Every workflow should produce an evidence artifact.

### Pillar 5: Simplicity is a feature

If a feature makes the product harder to use for a CA or hospital admin, reconsider it.
If an architecture decision makes the system harder to maintain for a small team, reconsider it.
Academic elegance is worth nothing if it delays customer value.

---

## Codebase Map (Current → Production)

### Flutter Mobile App

```
kavach_app/lib/
├── app/                    → App initialization, routing, theme
├── core/
│   ├── constants/          → Env config (no hardcoded values)
│   ├── models/             → Shared domain models
│   ├── native/             → JNI bridge to C++ scanner
│   └── services/           → Production services
│       ├── ai_classification_service.dart   ← KEEP, expand labels
│       ├── document_parser_service.dart     ← KEEP
│       ├── encryption_service.dart          ← KEEP (ChaCha20 works)
│       ├── federated_learning_service.dart  ← DEFER (mock only)
│       ├── key_management_service.dart      ← KEEP
│       ├── r2_storage_service.dart          ← KEEP
│       ├── supabase_service.dart            ← REFACTOR (remove hash compute)
│       └── vault_service.dart               ← KEEP
├── features/
│   ├── auth/               ← KEEP, works
│   ├── discover/           ← REFACTOR (remove hardcoded IDs)
│   ├── vault/              ← COMPLETE (stub screens need real UI)
│   ├── consents/           ← COMPLETE (timeline, revocation needed)
│   ├── dashboard/          ← REFACTOR (remove mock routing)
│   ├── data_rights/        ← REFACTOR (use rights_requests table)
│   ├── secure_share/       ← KEEP, harden
│   ├── compliance/         ← COMPLETE (live data needed)
│   ├── analytics/          ← REMOVE mock multipliers, use real data
│   ├── team/               ← COMPLETE (UI only, needs backend)
│   └── [others]            ← Evaluate stub screens, complete or hide
└── ui/                     ← KEEP, reuse components
```

### Next.js Dashboard

```
kavach-dashboard/src/
├── app/
│   ├── dashboard/
│   │   ├── page.tsx             ← REFACTOR (live data from compliance_snapshots)
│   │   ├── timeline/            ← CREATE (compliance events timeline)
│   │   ├── evidence/            ← CREATE (evidence coverage UI)
│   │   ├── rights/              ← CREATE (rights requests management)
│   │   ├── grievances/          ← KEEP, add SLA view
│   │   ├── vendors/             ← CREATE (vendor registry)
│   │   ├── upload/              ← CREATE (web upload portal)
│   │   └── settings/
│   │       ├── portal/          ← CREATE (branded portal config)
│   │       └── webhooks/        ← CREATE (webhook management)
│   ├── rights/[tenantSlug]/     ← REFACTOR (use rights API)
│   ├── grievance/[tenantSlug]/  ← KEEP
│   ├── view/[linkId]/           ← KEEP, harden
│   └── [marketing pages]/      ← CLEAN UP per messaging rewrite
```

### Supabase

```
supabase/
├── migrations/
│   ├── 001-020_*.sql            ← KEEP (do not modify)
│   ├── 20260706*.sql            ← KEEP
│   ├── 20260707*.sql            ← KEEP
│   └── [new migrations]         ← ALWAYS additive, never modify old
├── functions/
│   ├── _shared/
│   │   ├── auth.ts              ← CREATE (middleware)
│   │   ├── logger.ts            ← CREATE (structured logging)
│   │   ├── queue.ts             ← CREATE (pgmq helper)
│   │   └── cors.ts              ← KEEP (already exists)
│   ├── process-erasure/         ← KEEP (works correctly)
│   ├── trigger-consent-bot/     ← KEEP (remove hash compute)
│   ├── submit-grievance/        ← KEEP
│   ├── generate-upload-url/     ← KEEP
│   ├── process-access-request/  ← REFACTOR (schema drift)
│   ├── compute-compliance-score/← REFACTOR (field drift)
│   ├── create-secure-link/      ← KEEP, harden
│   ├── view-secure-link/        ← KEEP, harden
│   └── [new functions]
│       ├── submit-rights-request/   ← CREATE
│       ├── verify-rights-request/   ← CREATE
│       ├── check-sla-deadlines/     ← CREATE (scheduled)
│       ├── check-consent-expiry/    ← CREATE (scheduled)
│       ├── evaluate-rules/          ← CREATE (Phase 3)
│       ├── generate-evidence-bundle/← CREATE
│       ├── webhook-dispatcher/      ← CREATE
│       └── connector-worker/        ← CREATE (Phase 3)
```

---

## Engineering Standards

### Code Review Checklist

Before merging any PR:

```
Schema changes:
  □ Migration is additive (no DROP, no RENAME of existing columns)
  □ New tables have RLS policies
  □ New tables have tenant_id if tenant-scoped
  □ Migration tested in staging before production

Edge Functions:
  □ Uses requireAuth() from _shared/auth.ts for protected endpoints
  □ Emits structured log for critical operations
  □ Returns consistent error format { error: { code, message } }
  □ Adds correlation_id to log context

Mobile (Flutter):
  □ No hardcoded tenant/user IDs
  □ All sensitive operations go through VaultService (not raw file access)
  □ Decryption only in RAM, never saved to disk
  □ Auth context checked before any operation

Web (Next.js):
  □ Server components for data-heavy pages (performance)
  □ Client components only where interactivity needed
  □ Auth middleware applied to protected routes
  □ No raw Supabase service role in client code

Security:
  □ No PII in logs
  □ No secrets in code
  □ New public endpoints have rate limiting
  □ New public endpoints have abuse tests

Testing:
  □ At least one happy-path test
  □ At least one auth failure test
  □ New migration tested against RLS test suite
```

### Architecture Review Checklist

For new features:

```
□ Which bounded context does this feature belong to?
□ What question does this subsystem answer?
□ Does this feature produce evidence?
□ Does this feature emit a compliance event?
□ Does this feature affect the compliance score?
□ Does this feature require storing new PII? Is it necessary?
□ What is the data retention period for any new data?
□ Does this feature require changes to public-facing pages? Are claims accurate?
□ Is this feature implementable by a small team in one sprint?
```

### Performance Checklist

```
□ Dashboard loads under 3 seconds (use compliance_snapshots, not live queries)
□ Evidence bundle generation under 30 seconds
□ Timeline query paginates with cursor (no full-table scans)
□ New DB queries have indexes on tenant_id + commonly filtered columns
□ Background jobs don't block the main request path
```

---

## 2031 Engineering Target State

In 2031, the following should be true:

### Product
1. PrivacyKavach handles > 10,000 active tenant organizations.
2. The compliance event stream has processed > 100M events.
3. The knowledge graph has > 1M nodes across all tenants.
4. Rights requests are auto-processed in < 24 hours with human review only for edge cases.
5. Classification precision > 95% across all 15 Indian data categories.

### Architecture
1. Knowledge graph queries run < 50ms for 3-hop traversals at p99.
2. Compliance score is updated within 5 minutes of any significant compliance event.
3. Evidence bundles generate in < 10 seconds.
4. The modular monolith is still the architecture — or cleanly extracted services where justified.

### Engineering
1. Any new engineer can be onboarded in 2 days.
2. The codebase has 80%+ test coverage on critical paths.
3. Zero schema drift. Every function is contract-tested against the live schema.
4. ADRs exist for every major architectural decision.

### Trust
1. PrivacyKavach's own compliance posture is visible to customers (trust center with live evidence).
2. The platform has undergone formal security assessment.
3. SOC 2 Type II is in progress.

---

## The Letter From 2031

If you are reading this in 2031 and PrivacyKavach became what it should be, here is what you will know looking back:

The most important decision was to build the evidence engine before the copilot.

Every team that tried to ship an AI compliance assistant in 2026 without a structured evidence model ended up with a product that hallucinated compliance verdicts. They lost customer trust. Some companies were sued.

The companies that won built the substrate first. Rules that evaluate evidence. Graphs that reason about relationships. Memory that accumulates organizational knowledge. Only then did the copilot have something real to say.

The second most important decision was to treat India as a first-class market, not an afterthought. The multilingual consent flows, the WhatsApp-adjacent workflows, the mobile-first operational patterns, the CA distribution model — these were not localizations of a global product. They were features that only made sense because the team understood how Indian organizations actually work.

The third most important decision was discipline. The roadmap in 2026 was aggressive. There were 40+ features the team wanted to build. Most were deferred. The ones that shipped were built correctly. That discipline created trust.

If you are reading this in 2026 and wondering whether to take shortcuts: don't.

Build the foundation. Get the workflows right. Make the evidence engine real.

Everything else will follow.

---

## Final Principle

```
Build a platform internally.
Sell one workflow externally.

Every engineer understands both.
```
