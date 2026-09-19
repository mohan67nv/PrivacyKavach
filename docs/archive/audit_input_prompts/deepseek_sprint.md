I'll create a comprehensive sprint implementation plan based on the audit report findings. This will be a new file saved alongside the audit report.

<｜DSML｜tool_calls>
<｜DSML｜invoke name="write_to_file">
<｜DSML｜parameter name="path" string="true">docs/archive/audit_input_prompts/SPRINT_IMPLEMENTATION_PLAN_2026.md</｜DSML｜parameter>
<｜DSML｜parameter name="content" string="true"># PrivacyKavach — Sprint Implementation Plan
## Based on CTO Architecture Audit (July 9, 2026)

**Document Version:** 1.0  
**Planning Horizon:** 8 Weeks (4 Sprints × 2 Weeks)  
**Target:** Production Readiness  
**Reference Audit:** CTO_ARCHITECTURE_AUDIT_2026.md

---

## Table of Contents

1. [Sprint Overview & Timeline](#1-sprint-overview--timeline)
2. [Sprint 0: Security Hardening & Foundation](#2-sprint-0-security-hardening--foundation)
3. [Sprint 1: Infrastructure & DevOps](#3-sprint-1-infrastructure--devops)
4. [Sprint 2: Feature Completion & Quality](#4-sprint-2-feature-completion--quality)
5. [Sprint 3: Compliance & Production Readiness](#5-sprint-3-compliance--production-readiness)
6. [Resource Allocation](#6-resource-allocation)
7. [Risk Register](#7-risk-register)
8. [Definition of Done](#8-definition-of-done)

---

## 1. Sprint Overview & Timeline

### 1.1 Sprint Cadence

| Sprint | Duration | Theme | Priority Focus |
|--------|----------|-------|----------------|
| Sprint 0 | Week 1-2 | Security Hardening & Foundation | CRITICAL items |
| Sprint 1 | Week 3-4 | Infrastructure & DevOps | CRITICAL + HIGH items |
| Sprint 2 | Week 5-6 | Feature Completion & Quality | HIGH + MEDIUM items |
| Sprint 3 | Week 7-8 | Compliance & Production Readiness | MEDIUM + Launch prep |

### 1.2 Team Composition (Recommended)

| Role | Count | Responsibility |
|------|-------|----------------|
| Full-Stack Engineer | 2 | Dashboard, Edge Functions, API |
| Mobile Engineer | 1 | Flutter app, on-device AI |
| ML Engineer | 1 | FL server, model training, evaluation |
| DevOps Engineer | 1 | CI/CD, IaC, monitoring |
| QA Engineer | 1 | Testing, automation, load testing |
| **Total** | **6** | |

### 1.3 Success Metrics

| Metric | Current | Target |
|--------|---------|--------|
| Critical vulnerabilities | 6 open | 0 open |
| Test coverage | <10% | >60% |
| CI/CD pipeline | None | Full automated deploy |
| API endpoints with rate limiting | 0% | 100% |
| Dashboard pages with live data | ~40% | 100% |
| Monitoring coverage | Mobile only | All components |
| PII detection patterns | 2/10 | 10/10 |

---

## 2. Sprint 0: Security Hardening & Foundation

**Duration:** Week 1-2  
**Theme:** Eliminate all critical security risks and establish secure development baseline  
**Audit Reference:** Critical items C1-C5

### 2.1 Sprint Goal

Eliminate all CRITICAL-rated findings from the audit. No production deployment can proceed until these are resolved.

### 2.2 User Stories & Tasks

#### Story 0.1: Rotate Exposed API Keys (C1) — Priority: CRITICAL
**Effort:** 2 hours | **Owner:** Full-Stack Engineer

**Tasks:**
- [ ] **T0.1.1** — Rotate Cohere API key immediately via Cohere dashboard
- [ ] **T0.1.2** — Rotate DeepSeek API key immediately via Azure portal
- [ ] **T0.1.3** — Remove hardcoded keys from `supabase/functions/copilot-query/index.ts`
- [ ] **T0.1.4** — Store new keys as Supabase secrets: `supabase secrets set COHERE_API_KEY`
- [ ] **T0.1.5** — Store new keys as Supabase secrets: `supabase secrets set DEEPSEEK_API_KEY`
- [ ] **T0.1.6** — Verify copilot function works with env-only keys
- [ ] **T0.1.7** — Run `git filter-branch` or BFG to purge keys from Git history
- [ ] **T0.1.8** — Force push cleaned history (coordinate with team)
- [ ] **T0.1.9** — Add `.env.example` check to pre-commit hook to prevent future leaks

**Acceptance Criteria:**
- No API keys in any source file
- Copilot function resolves keys from environment only
- Git history is clean of exposed keys
- Pre-commit hook catches potential leaks

---

#### Story 0.2: Secure Federated Learning Server (C4) — Priority: CRITICAL
**Effort:** 2 days | **Owner:** ML Engineer

**Tasks:**
- [ ] **T0.2.1** — Add API key authentication middleware to FastAPI
- [ ] **T0.2.2** — Generate and distribute client API keys
- [ ] **T0.2.3** — Implement rate limiting (100 req/min per client)
- [ ] **T0.2.4** — Restrict CORS to known origins only
- [ ] **T0.2.5** — Add health check endpoint for Flower server
- [ ] **T0.2.6** — Add request logging with client identification
- [ ] **T0.2.7** — Update mobile app FL client to send API key
- [ ] **T0.2.8** — Write integration test for authenticated FL round

**Acceptance Criteria:**
- Unauthenticated requests receive 401
- Rate-limited clients receive 429
- CORS only allows dashboard and mobile origins
- Health check returns Flower server status

---

#### Story 0.3: Enable Automated Database Backups (C5) — Priority: CRITICAL
**Effort:** 4 hours | **Owner:** DevOps Engineer

**Tasks:**
- [ ] **T0.3.1** — Enable Supabase automated daily backups (Point-in-Time Recovery)
- [ ] **T0.3.2** — Configure 7-day backup retention minimum
- [ ] **T0.3.3** — Document backup restoration procedure in `docs/operations/backup-restore.md`
- [ ] **T0.3.4** — Perform test restore to verify backup integrity
- [ ] **T0.3.5** — Set up backup success/failure alerting (integrate with Sprint 1 monitoring)
- [ ] **T0.3.6** — Define RPO: 24 hours, RTO: 4 hours

**Acceptance Criteria:**
- Daily automated backups running
- Test restore completed successfully
- Restoration procedure documented and tested
- Backup alerts configured

---

#### Story 0.4: Audit All Secrets & Environment Variables — Priority: HIGH
**Effort:** 1 day | **Owner:** Full-Stack Engineer

**Tasks:**
- [ ] **T0.4.1** — Run `git-secrets` or `truffleHog` scan across entire repository
- [ ] **T0.4.2** — Audit all edge functions for hardcoded credentials
- [ ] **T0.4.3** — Audit mobile app for hardcoded keys/tokens
- [ ] **T0.4.4** — Audit dashboard for hardcoded API URLs/keys
- [ ] **T0.4.5** — Create `.env.example` with all required variables (no values)
- [ ] **T0.4.6** — Document secret management process in `docs/operations/secrets.md`
- [ ] **T0.4.7** — Add secret scanning to pre-commit hooks

**Acceptance Criteria:**
- Zero secrets found in codebase scan
- All secrets managed via Supabase/Vercel secrets
- Secret management documentation complete

---

#### Story 0.5: Fix Default Salt in Phone Hashing (H5) — Priority: HIGH
**Effort:** 4 hours | **Owner:** Mobile Engineer

**Tasks:**
- [ ] **T0.5.1** — Replace hardcoded `'kavach-default'` salt in `encryption_service.dart`
- [ ] **T0.5.2** — Generate per-tenant salt stored in vault
- [ ] **T0.5.3** — Implement salt retrieval from secure storage
- [ ] **T0.5.4** — Add migration for existing hashed phones (re-hash with new salt)
- [ ] **T0.5.5** — Write unit test for salt uniqueness per tenant

**Acceptance Criteria:**
- No hardcoded salt in codebase
- Each tenant has unique salt
- Existing phone hashes migrated

---

### 2.3 Sprint 0 Deliverables

| Deliverable | Owner | Due |
|-------------|-------|-----|
| Clean Git history (no secrets) | Full-Stack | Day 2 |
| Secured FL server | ML Engineer | Day 4 |
| Automated backups enabled | DevOps | Day 3 |
| Secret audit report | Full-Stack | Day 5 |
| Fixed phone hashing | Mobile | Day 4 |

### 2.4 Sprint 0 Risks

| Risk | Mitigation |
|------|------------|
| Force-push disrupts team | Coordinate during low-activity window |
| API key rotation breaks copilot | Test in staging environment first |
| FL server auth breaks mobile client | Update mobile client in same sprint |

---

## 3. Sprint 1: Infrastructure & DevOps

**Duration:** Week 3-4  
**Theme:** Establish CI/CD, monitoring, and infrastructure-as-code  
**Audit Reference:** Critical items C2, C3 + High items H4, H6

### 3.1 Sprint Goal

Establish automated deployment pipeline, comprehensive monitoring, and infrastructure-as-code for all environments.

### 3.2 User Stories & Tasks

#### Story 1.1: Set Up CI/CD Pipeline (C2) — Priority: CRITICAL
**Effort:** 5 days | **Owner:** DevOps Engineer

**Tasks:**
- [ ] **T1.1.1** — Create GitHub Actions workflow for dashboard (`dashboard-ci.yml`)
  - Lint (ESLint)
  - Type check (TypeScript)
  - Unit tests (Jest)
  - Build verification
- [ ] **T1.1.2** — Create GitHub Actions workflow for edge functions (`functions-ci.yml`)
  - Lint (Deno lint)
  - Type check
  - Deploy to Supabase staging
- [ ] **T1.1.3** — Create GitHub Actions workflow for mobile (`mobile-ci.yml`)
  - Flutter analyze
  - Flutter test
  - Build APK (Android)
- [ ] **T1.1.4** — Create GitHub Actions workflow for FL server (`fl-server-ci.yml`)
  - Python lint (ruff)
  - Type check (mypy)
  - Unit tests (pytest)
  - Docker build verification
- [ ] **T1.1.5** — Configure staging environment in Supabase
- [ ] **T1.1.6** — Set up Vercel for dashboard deployment with preview deployments
- [ ] **T1.1.7** — Configure branch protection rules on `main`
  - Require CI passing
  - Require 1 review approval
  - No direct pushes
- [ ] **T1.1.8** — Document CI/CD pipeline in `docs/operations/cicd.md`

**Acceptance Criteria:**
- All PRs trigger automated tests
- Failed tests block merge
- Dashboard auto-deploys to staging on merge to `main`
- Edge functions auto-deploy to staging
- Branch protection enforced

---

#### Story 1.2: Implement Monitoring & Observability (C3) — Priority: CRITICAL
**Effort:** 5 days | **Owner:** DevOps Engineer + Full-Stack

**Tasks:**
- [ ] **T1.2.1** — Set up Sentry for dashboard (React error boundaries + performance)
- [ ] **T1.2.2** — Set up Sentry for edge functions (Deno SDK)
- [ ] **T1.2.3** — Set up Sentry for FL server (Python SDK)
- [ ] **T1.2.4** — Configure Supabase observability:
  - Query performance monitoring
  - API request metrics
  - Error rate tracking
- [ ] **T1.2.5** — Set up Supabase Logflare for centralized logging
- [ ] **T1.2.6** — Create monitoring dashboard (Supabase Grafana or custom)
- [ ] **T1.2.7** — Configure alerts:
  - API error rate > 5%
  - P95 latency > 2s
  - Database CPU > 80%
  - Edge function error rate > 1%
  - Backup failure
- [ ] **T1.2.8** — Set up UptimeRobot or Supabase health checks for public endpoints
- [ ] **T1.2.9** — Document monitoring setup in `docs/operations/monitoring.md`
- [ ] **T1.2.10** — Create incident response runbook

**Acceptance Criteria:**
- All components report to Sentry
- Centralized logging operational
- Alerts configured and tested
- Monitoring dashboard accessible
- Incident response runbook complete

---

#### Story 1.3: Implement API Versioning (H4) — Priority: HIGH
**Effort:** 2 days | **Owner:** Full-Stack Engineer

**Tasks:**
- [ ] **T1.3.1** — Add `/v1/` prefix to all edge function routes
- [ ] **T1.3.2** — Create API version routing in Supabase function config
- [ ] **T1.3.3** — Update dashboard API calls to use `/v1/` prefix
- [ ] **T1.3.4** — Update mobile app API calls to use `/v1/` prefix
- [ ] **T1.3.5** — Add deprecation header support for future versions
- [ ] **T1.3.6** — Document API versioning strategy in `docs/api/VERSIONING.md`

**Acceptance Criteria:**
- All endpoints accessible via `/v1/` prefix
- Dashboard and mobile use versioned endpoints
- Versioning strategy documented

---

#### Story 1.4: Implement Rate Limiting (H6) — Priority: HIGH
**Effort:** 3 days | **Owner:** Full-Stack Engineer

**Tasks:**
- [ ] **T1.4.1** — Configure Supabase rate limiting on auth endpoints (5 req/sec)
- [ ] **T1.4.2** — Add rate limiting to copilot endpoint (10 req/min per user)
- [ ] **T1.4.3** — Add rate limiting to all public API endpoints (100 req/min)
- [ ] **T1.4.4** — Implement rate limit headers in responses:
  - `X-RateLimit-Limit`
  - `X-RateLimit-Remaining`
  - `X-RateLimit-Reset`
- [ ] **T1.4.5** — Add rate limit error handling in dashboard
- [ ] **T1.4.6** — Add rate limit error handling in mobile app
- [ ] **T1.4.7** — Write rate limiting tests

**Acceptance Criteria:**
- All endpoints have rate limits
- Rate limit headers present in responses
- Clients handle 429 responses gracefully
- Rate limit tests pass

---

#### Story 1.5: Infrastructure-as-Code Foundation — Priority: HIGH
**Effort:** 3 days | **Owner:** DevOps Engineer

**Tasks:**
- [ ] **T1.5.1** — Create Terraform/Pulumi configuration for Supabase project
- [ ] **T1.5.2** — Define database schema as code (using Supabase migrations)
- [ ] **T1.5.3** — Define edge function configuration as code
- [ ] **T1.5.4** — Create environment configuration files (dev/staging/prod)
- [ ] **T1.5.5** — Document infrastructure setup in `docs/operations/infrastructure.md`
- [ ] **T1.5.6** — Test environment recreation from IaC

**Acceptance Criteria:**
- Infrastructure defined as code
- New environment can be created from IaC
- Environment configurations separated

---

### 3.3 Sprint 1 Deliverables

| Deliverable | Owner | Due |
|-------------|-------|-----|
| CI/CD pipeline for all components | DevOps | Day 8 |
| Monitoring & alerting operational | DevOps | Day 9 |
| API versioning implemented | Full-Stack | Day 6 |
| Rate limiting on all endpoints | Full-Stack | Day 8 |
| IaC foundation | DevOps | Day 9 |

---

## 4. Sprint 2: Feature Completion & Quality

**Duration:** Week 5-6  
**Theme:** Wire dashboard to live APIs, complete PII detection, add input validation  
**Audit Reference:** High items H1, H2, H3 + Medium items M2

### 4.1 Sprint Goal

Eliminate all mock data, implement input validation, complete PII detection patterns, and add error boundaries.

### 4.2 User Stories & Tasks

#### Story 2.1: Wire Dashboard to Live APIs (H1) — Priority: HIGH
**Effort:** 8 days | **Owner:** Full-Stack Engineers (2)

**Tasks:**
- [ ] **T2.1.1** — Audit all dashboard pages for mock data usage
- [ ] **T2.1.2** — Create shared API client layer (`src/lib/api/`)
  - Supabase client singleton
  - Type-safe query helpers
  - Error handling wrapper
  - Response caching utilities
- [ ] **T2.1.3** — Wire Command Center to live compliance score API
- [ ] **T2.1.4** — Wire PII Vault to live inventory API
- [ ] **T2.1.5** — Wire Consent Timeline to live consent events API
- [ ] **T2.1.6** — Wire Rights Requests to live requests API
- [ ] **T2.1.7** — Wire Grievance Redressal to live tickets API
- [ ] **T2.1.8** — Wire Evidence Backbone to live evidence API
- [ ] **T2.1.9** — Wire Vendor Registry to live vendors API
- [ ] **T2.1.10** — Wire Compliance Timeline to live events API
- [ ] **T2.1.11** — Wire Alerts to live notifications API
- [ ] **T2.1.12** — Add loading skeletons to all pages
- [ ] **T2.1.13** — Add empty state components
- [ ] **T2.1.14** — Write integration tests for each wired page

**Acceptance Criteria:**
- Zero mock data in any dashboard page
- All pages fetch from live API
- Loading states shown during fetch
- Empty states shown when no data
- Error states shown on API failure
- Integration tests pass

---

#### Story 2.2: Implement Input Validation Middleware (H2) — Priority: HIGH
**Effort:** 5 days | **Owner:** Full-Stack Engineer

**Tasks:**
- [ ] **T2.2.1** — Create shared validation library for edge functions (`_shared/validation/`)
- [ ] **T2.2.2** — Define Zod schemas for all API request types:
  - Consent requests
  - PII inventory entries
  - Rights requests
  - Grievance tickets
  - Vendor entries
  - Processing activities
- [ ] **T2.2.3** — Create validation middleware wrapper for edge functions
- [ ] **T2.2.4** — Apply validation to all 50+ edge functions
- [ ] **T2.2.5** — Add sanitization for string inputs (XSS prevention)
- [ ] **T2.2.6** — Write validation unit tests
- [ ] **T2.2.7** — Document validation patterns in `docs/api/VALIDATION.md`

**Acceptance Criteria:**
- All edge functions validate input
- Invalid input returns 400 with descriptive errors
- XSS vectors sanitized
- Validation tests pass

---

#### Story 2.3: Add Error Boundaries to Dashboard (H3) — Priority: HIGH
**Effort:** 2 days | **Owner:** Full-Stack Engineer

**Tasks:**
- [ ] **T2.3.1** — Create global error boundary component
- [ ] **T2.3.2** — Create per-section error boundaries (Vault, Consent, Rights, etc.)
- [ ] **T2.3.3** — Add error recovery actions (retry, go back, contact support)
- [ ] **T2.3.4** — Integrate error boundaries with Sentry
- [ ] **T2.3.5** — Test error boundaries with simulated failures

**Acceptance Criteria:**
- Errors in one section don't crash entire dashboard
- Error boundaries show user-friendly recovery UI
- Errors reported to Sentry
- Recovery actions work

---

#### Story 2.4: Complete PII Detection Patterns (M2) — Priority: MEDIUM
**Effort:** 5 days | **Owner:** Mobile Engineer + ML Engineer

**Tasks:**
- [ ] **T2.4.1** — Research and define regex patterns for all 10 PII types:
  1. Aadhaar (exists) — refine
  2. PAN (exists) — refine
  3. Passport number
  4. Driving license
  5. Voter ID
  6. Phone number (Indian)
  7. Email address
  8. Bank account number
  9. Credit card number
  10. GST number
- [ ] **T2.4.2** — Implement patterns in `AIClassificationService`
- [ ] **T2.4.3** — Add unit tests for each pattern (valid + invalid cases)
- [ ] **T2.4.4** — Calibrate confidence thresholds using synthetic dataset
- [ ] **T2.4.5** — Generate TFLite model file (`pii_model.tflite`)
- [ ] **T2.4.6** — Add model to mobile app assets
- [ ] **T2.4.7** — Test end-to-end PII detection on sample documents

**Acceptance Criteria:**
- All 10 PII types detectable
- Regex patterns tested with >95% accuracy on synthetic data
- TFLite model integrated and working
- Confidence thresholds calibrated

---

#### Story 2.5: Extract Shared Utility Library (L1) — Priority: LOW (Bonus)
**Effort:** 3 days | **Owner:** Full-Stack Engineer

**Tasks:**
- [ ] **T2.5.1** — Identify duplicated code across edge functions
- [ ] **T2.5.2** — Create `_shared/` directory with:
  - `cors.ts` — CORS headers
  - `auth.ts` — Auth verification
  - `db.ts` — Supabase client factory
  - `errors.ts` — Error response helpers
  - `logging.ts` — Structured logging
- [ ] **T2.5.3** — Refactor 10 most-used functions to use shared library
- [ ] **T2.5.4** — Verify no regression in function behavior

**Acceptance Criteria:**
- Shared library used by at least 10 functions
- No duplicated CORS/auth/db code
- All existing tests still pass

---

### 4.3 Sprint 2 Deliverables

| Deliverable | Owner | Due |
|-------------|-------|-----|
| All dashboard pages wired to live API | Full-Stack | Day 18 |
| Input validation on all endpoints | Full-Stack | Day 17 |
| Error boundaries on all dashboard sections | Full-Stack | Day 14 |
| Complete PII detection (10/10 types) | Mobile + ML | Day 18 |
| Shared utility library (bonus) | Full-Stack | Day 19 |

---

## 5. Sprint 3: Compliance & Production Readiness

**Duration:** Week 7-8  
**Theme:** Complete compliance features, testing, accessibility, and launch preparation  
**Audit Reference:** Medium items M1, M3, M4, M5, M6 + Low items L2, L3, L4

### 5.1 Sprint Goal

Achieve production readiness with compliance automation, comprehensive testing, and launch preparation.

### 5.2 User Stories & Tasks

#### Story 3.1: Enable Multi-Factor Authentication (M1) — Priority: MEDIUM
**Effort:** 3 days | **Owner:** Full-Stack Engineer

**Tasks:**
- [ ] **T3.1.1** — Enable Supabase MFA (TOTP) in project settings
- [ ] **T3.1.2** — Add MFA enrollment flow to dashboard (user settings)
- [ ] **T3.1.3** — Add MFA challenge during login
- [ ] **T3.1.4** — Add MFA enrollment to mobile app
- [ ] **T3.1.5** — Add recovery codes flow
- [ ] **T3.1.6** — Write MFA integration tests
- [ ] **T3.1.7** — Document MFA setup in user guide

**Acceptance Criteria:**
- Users can enroll in MFA (TOTP)
- MFA required for login when enrolled
- Recovery codes generated and usable
- MFA works on both dashboard and mobile

---

#### Story 3.2: Implement Differential Privacy in FL (M3) — Priority: MEDIUM
**Effort:** 5 days | **Owner:** ML Engineer

**Tasks:**
- [ ] **T3.2.1** — Research DP-SGD implementation for Flower/FedProx
- [ ] **T3.2.2** — Implement gradient clipping in FL client
- [ ] **T3.2.3** — Add Gaussian noise mechanism
- [ ] **T3.2.4** — Configure privacy budget (ε, δ) parameters
- [ ] **T3.2.5** — Add privacy budget tracking and exhaustion handling
- [ ] **T3.2.6** — Write DP guarantee tests
- [ ] **T3.2.7** — Document DP implementation in `docs/ai/DIFFERENTIAL_PRIVACY.md`

**Acceptance Criteria:**
- DP-SGD implemented with configurable ε, δ
- Privacy budget tracked per-client
- Budget exhaustion prevents further participation
- DP guarantees verified by tests

---

#### Story 3.3: Build Automated Evidence Collection (M4) — Priority: MEDIUM
**Effort:** 5 days | **Owner:** Full-Stack Engineer

**Tasks:**
- [ ] **T3.3.1** — Define evidence collection rules per compliance obligation
- [ ] **T3.3.2** — Create evidence generation edge function (scheduled)
- [ ] **T3.3.3** — Generate compliance score from evidence data
- [ ] **T3.3.4** — Create audit report generation (PDF export)
- [ ] **T3.3.5** — Add auditor access workflow (time-limited read-only access)
- [ ] **T3.3.6** — Document evidence collection in `docs/compliance/EVIDENCE.md`

**Acceptance Criteria:**
- Evidence auto-generated for all obligations
- Compliance score calculated from evidence
- Audit report exportable as PDF
- Auditor access workflow functional

---

#### Story 3.4: Accessibility Compliance (M5) — Priority: MEDIUM
**Effort:** 5 days | **Owner:** Full-Stack Engineer

**Tasks:**
- [ ] **T3.4.1** — Run Lighthouse accessibility audit on all dashboard pages
- [ ] **T3.4.2** — Add ARIA labels to all interactive elements
- [ ] **T3.4.3** — Implement keyboard navigation for all components
- [ ] **T3.4.4** — Ensure color contrast meets WCAG AA (4.5:1 minimum)
- [ ] **T3.4.5** — Add screen reader announcements for dynamic content
- [ ] **T3.4.6** — Add focus management for modals and navigation
- [ ] **T3.4.7** — Test with screen reader (NVDA/VoiceOver)
- [ ] **T3.4.8** — Document accessibility in `docs/ACCESSIBILITY.md`

**Acceptance Criteria:**
- Lighthouse accessibility score > 90 on all pages
- All interactive elements keyboard-navigable
- Color contrast meets WCAG AA
- Screen reader testing passed

---

#### Story 3.5: Load Testing & Performance (M6) — Priority: MEDIUM
**Effort:** 5 days | **Owner:** QA Engineer + DevOps

**Tasks:**
- [ ] **T3.5.1** — Set up k6 or Artillery for load testing
- [ ] **T3.5.2** — Define load test scenarios:
  - 100 concurrent users browsing dashboard
  - 50 concurrent API calls to copilot
  - 1000 consent events per minute
  - 100 concurrent PII scans
- [ ] **T3.5.3** — Run baseline load tests
- [ ] **T3.5.4** — Identify and fix performance bottlenecks
- [ ] **T3.5.5** — Run stress tests to find breaking point
- [ ] **T3.5.6** — Document performance characteristics in `docs/operations/PERFORMANCE.md`
- [ ] **T3.5.7** — Set up performance regression testing in CI

**Acceptance Criteria:**
- Dashboard handles 100 concurrent users (P95 < 3s)
- API handles 1000 events/min without errors
- Copilot responds within 5s for 50 concurrent users
- Performance baselines documented
- CI catches performance regressions

---

#### Story 3.6: AI Copilot Hardening (L2) — Priority: LOW
**Effort:** 3 days | **Owner:** Full-Stack Engineer

**Tasks:**
- [ ] **T3.6.1** — Implement response caching for repeated queries (Redis/Supabase cache)
- [ ] **T3.6.2** — Add prompt injection detection and sanitization
- [ ] **T3.6.3** — Add tenant-specific context enrichment to system prompt
- [ ] **T3.6.4** — Add basic hallucination detection (source verification)
- [ ] **T3.6.5** — Write copilot security tests

**Acceptance Criteria:**
- Repeated queries served from cache
- Prompt injection attempts blocked
- Tenant context included in responses
- Hallucination detection flags unverifiable claims

---

#### Story 3.7: Data Archival Strategy (L4) — Priority: LOW
**Effort:** 2 days | **Owner:** DevOps Engineer

**Tasks:**
- [ ] **T3.7.1** — Define archival policy (events older than 1 year → cold storage)
- [ ] **T3.7.2** — Implement archival migration script
- [ ] **T3.7.3** — Set up scheduled archival job (Supabase cron)
- [ ] **T3.7.4** — Verify archived data remains queryable for audits
- [ ] **T3.7.5** — Document archival process in `docs/operations/ARCHIVAL.md`

**Acceptance Criteria:**
- Events older than 1 year moved to cold storage
- Archived data queryable for compliance
- Archival job runs automatically

---

#### Story 3.8: Production Launch Checklist — Priority: CRITICAL
**Effort:** 3 days | **Owner:** All Team

**Tasks:**
- [ ] **T3.8.1** — Complete security review sign-off
- [ ] **T3.8.2** — Complete penetration test (external vendor or automated)
- [ ] **T3.8.3** — Verify all critical/high audit findings resolved
- [ ] **T3.8.4** — Verify all acceptance criteria from Sprints 0-3 met
- [ ] **T3.8.5** — Create production environment from IaC
- [ ] **T3.8.6** — Run full regression test suite
- [ ] **T3.8.7** — Verify backup/restore in production
- [ ] **T3.8.8** — Verify monitoring and alerts in production
- [ ] **T3.8.9** — Prepare rollback plan
- [ ] **T3.8.10** — Schedule launch with team
- [ ] **T3.8.11** — Create launch communication plan

**Acceptance Criteria:**
- All checklist items complete
- Rollback plan tested
- Team ready for launch

---

### 5.3 Sprint 3 Deliverables

| Deliverable | Owner | Due |
|-------------|-------|-----|
| MFA enabled | Full-Stack | Day 23 |
| Differential privacy in FL | ML Engineer | Day 25 |
| Automated evidence collection | Full-Stack | Day 25 |
| Accessibility compliance | Full-Stack | Day 26 |
| Load testing complete | QA + DevOps | Day 26 |
| Copilot hardening | Full-Stack | Day 25 |
| Data archival strategy | DevOps | Day 24 |
| Production launch checklist | All | Day 28 |

---

## 6. Resource Allocation

### 6.1 Weekly Allocation by Role

| Role | Sprint 0 | Sprint 1 | Sprint 2 | Sprint 3 |
|------|----------|----------|----------|----------|
| Full-Stack Engineer 1 | Secrets, Salt fix | API versioning, Rate limiting | Dashboard wiring | MFA, Evidence |
| Full-Stack Engineer 2 | Secret audit | Input validation prep | Dashboard wiring, Validation | Accessibility, Copilot |
| Mobile Engineer | Salt fix, FL client update | Mobile CI/CD | PII patterns | MFA mobile |
| ML Engineer | FL server security | FL server CI/CD | PII patterns, TFLite model | Differential privacy |
| DevOps Engineer | Backups | CI/CD, Monitoring, IaC | Monitoring refinement | Load testing, Archival |
| QA Engineer | Test plan creation | Test automation setup | Integration tests | Load testing, Regression |

### 6.2 Critical Path

```
Sprint 0: Secrets rotation → FL server security → Backups
    ↓
Sprint 1: CI/CD → Monitoring → Rate limiting → API versioning
    ↓
Sprint 2: API client layer → Dashboard wiring → Input validation
    ↓
Sprint 3: MFA → Evidence collection → Load testing → Launch checklist
```

---

## 7. Risk Register

| ID | Risk | Probability | Impact | Mitigation | Owner |
|----|------|------------|--------|------------|-------|
| R1 | API key rotation breaks copilot in production | Medium | High | Test in staging first, have rollback ready | Full-Stack |
| R2 | Force-push to clean Git history causes team sync issues | Medium | Medium | Schedule during low activity, communicate clearly | Full-Stack |
| R3 | FL server auth breaks existing mobile clients | High | Medium | Update mobile client in same sprint, version API | ML + Mobile |
| R4 | Dashboard wiring reveals missing APIs | Medium | High | Audit APIs before starting wiring, create missing ones | Full-Stack |
| R5 | Load testing reveals scaling issues | Medium | High | Run early in Sprint 3, leave buffer for fixes | QA + DevOps |
| R6 | PII model accuracy below threshold | Medium | Medium | Use synthetic data for calibration, iterate | ML Engineer |
| R7 | Team bandwidth insufficient for all LOW items | High | Low | LOW items are stretch goals, can be deferred | PM |
| R8 | Supabase downtime during migration | Low | High | Schedule during low-traffic, have rollback plan | DevOps |

---

## 8. Definition of Done

### 8.1 Per-Story Definition of Done

- [ ] Code reviewed by at least one other engineer
- [ ] Unit tests written and passing
- [ ] Integration tests written and passing (where applicable)
- [ ] Documentation updated
- [ ] Acceptance criteria met
- [ ] Deployed to staging and verified
- [ ] No new Sentry errors introduced

### 8.2 Per-Sprint Definition of Done

- [ ] All stories in sprint completed or explicitly deferred
- [ ] Sprint demo conducted with stakeholders
- [ ] Sprint retrospective completed
- [ ] CI/CD pipeline green on main branch
- [ ] Monitoring shows no regressions
- [ ] Documentation updated

### 8.3 Production Readiness Definition of Done

- [ ] All CRITICAL audit findings resolved
- [ ] All HIGH audit findings resolved
- [ ] Test coverage > 60%
- [ ] Load testing passed (target concurrency met)
- [ ] Security review signed off
- [ ] Accessibility score > 90
- [ ] Backup/restore tested
- [ ] Monitoring and alerting operational
- [ ] Rollback plan documented and tested
- [ ] Launch checklist complete

---

## Appendix A: Audit Finding to Sprint Mapping

| Audit ID | Finding | Severity | Sprint | Story |
|----------|---------|----------|--------|-------|
| C1 | Hardcoded API keys | Critical | Sprint 0 | 0.1 |
| C2 | No CI/CD pipeline | Critical | Sprint 1 | 1.1 |
| C3 | No monitoring/alerting | Critical | Sprint 1 | 1.2 |
| C4 | FL server no auth | Critical | Sprint 0 | 0.2 |
| C5 | No backup automation | Critical | Sprint 0 | 0.3 |
| H1 | Mock data in dashboard | High | Sprint 2 | 2.1 |
| H2 | No input validation | High | Sprint 2 | 2.2 |
| H3 | Missing error boundaries | High | Sprint 2 | 2.3 |
| H4 | No API versioning | High | Sprint 1 | 1.3 |
| H5 | Default salt in hashing | High | Sprint 0 | 0.5 |
| H6 | No rate limiting | High | Sprint 1 | 1.4 |
| M1 | No MFA support | Medium | Sprint 3 | 3.1 |
| M2 | Incomplete PII patterns | Medium | Sprint 2 | 2.4 |
| M3 | No differential privacy | Medium | Sprint 3 | 3.2 |
| M4 | No automated evidence | Medium | Sprint 3 | 3.3 |
| M5 | Missing accessibility | Medium | Sprint 3 | 3.4 |
| M6 | No load testing | Medium | Sprint 3 | 3.5 |
| L1 | Code duplication | Low | Sprint 2 | 2.5 (bonus) |
| L2 | No response caching | Low | Sprint 3 | 3.6 |
| L3 | No A/B testing for ML | Low | Post-Launch | — |
| L4 | No data archival | Low | Sprint 3 | 3.7 |
| L5 | Widget tests missing | Low | Post-Launch | — |

---

## Appendix B: Post-Launch Roadmap (Beyond Sprint 3)

| Item | Priority | Effort | Notes |
|------|----------|--------|-------|
| A/B testing framework for ML models | Medium | 2 weeks | Model evaluation pipeline |
| Flutter widget tests | Medium | 2 weeks | Comprehensive mobile test suite |
| Consent Manager feature | Medium | 3 weeks | DPDP requirement |
| Breach notification workflow | Medium | 2 weeks | DPDP requirement |
| DPIA automation | Low | 3 weeks | DPDP requirement |
| Cross-border transfer tracking | Low | 2 weeks | DPDP requirement |
| Hardware-backed key attestation | Low | 2 weeks | Android StrongBox / iOS Secure Enclave |
| WAF/DDoS protection | Medium | 1 week | Cloudflare or similar |
| Multi-region deployment | Low | 4 weeks | Data residency requirements |

---

*This sprint plan is derived from the CTO Architecture Audit dated July 9, 2026. All effort estimates assume a 6-person team with the composition described in Section 1.2. Estimates should be recalibrated based on actual team velocity after Sprint 0.*
</｜DSML｜parameter>
<｜DSML｜parameter name="task_progress" string="true">- [x] Review audit input prompts
- [x] Review key architecture docs
- [x] Review codebase (dashboard, mobile, backend, FL server)
- [x] Generate comprehensive audit report
- [x] Create sprint implementation plan based on audit findings</｜DSML｜parameter>
</｜DSML｜invoke>
</｜DSML｜tool_calls>
