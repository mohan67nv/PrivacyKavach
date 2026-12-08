# PrivacyKavach Workflow and Security Design
# 2031 Vision — Core Workflow Specifications

Date: 2026-07-08

---

## Part A: Core Workflow Designs

Each workflow is defined as a state machine with explicit transitions, actions, evidence, and SLA.

---

### Workflow 1: Document Ingestion → Vault → Evidence

This is the primary value-creation workflow.

```
┌──────────────────────────────────────────────────────────────────────────┐
│                  DOCUMENT INGESTION WORKFLOW                              │
│                                                                           │
│  ┌─────────┐    ┌───────────┐    ┌────────────┐    ┌──────────────────┐  │
│  │ Receive │ →  │  OCR /    │ →  │ Classify   │ →  │ Confidence       │  │
│  │ File    │    │  Extract  │    │ (TFLite +  │    │ ≥ threshold?     │  │
│  │ (Share/ │    │  Text     │    │  Regex)    │    │ YES → Vault      │  │
│  │  Upload)│    │           │    │            │    │ NO → Review Queue│  │
│  └─────────┘    └───────────┘    └────────────┘    └──────────────────┘  │
│                                                              ↓             │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │                     VAULT FLOW                                       │  │
│  │  1. Encrypt with ChaCha20 (client-side, HKDF key)                   │  │
│  │  2. Upload to R2 (presigned URL from edge function)                  │  │
│  │  3. Write pii_inventory record (metadata only, no PII)               │  │
│  │  4. Secure-wipe local file                                           │  │
│  │  5. Emit compliance_event: document.vaulted                          │  │
│  │  6. Trigger consent request (if phone available)                     │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                                              ↓             │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │                   EVIDENCE CREATION                                  │  │
│  │  Auto-generate evidence item: type='vault_action', status='current'  │  │
│  │  Link to control: DPDP-S4-LAWFUL-PROCESSING                          │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────┘
```

#### State Machine

| State | Transitions |
|---|---|
| received | → extracting (auto) |
| extracting | → classifying (success), → failed (error) |
| classifying | → pending_review (low confidence), → vaulting (high confidence) |
| pending_review | → vaulting (approved), → rejected (rejected) |
| vaulting | → vaulted (success), → vault_failed (error) |
| vaulted | → consent_pending (if phone available), → awaiting_consent (if no phone) |

#### Events Emitted

1. `document.detected` → on classification
2. `document.vaulted` → on successful vault
3. `consent.requested` → on consent trigger

---

### Workflow 2: Consent Lifecycle

```
┌──────────────────────────────────────────────────────────────────────────┐
│                  CONSENT LIFECYCLE WORKFLOW                               │
│                                                                           │
│  INITIATION                                                               │
│  ─────────                                                                │
│  1. Vault completes OR manual trigger                                     │
│  2. Look up purpose catalog → select template                             │
│  3. Determine channel: WhatsApp (if phone) / Web link / SDK              │
│  4. Send consent request message (22 language support)                   │
│  5. Create consent_log entry: action='consent_requested'                  │
│  6. Update pii_inventory: consent_status='pending'                        │
│                                                                           │
│  RESPONSE HANDLING                                                        │
│  ─────────────────                                                        │
│  Principal replies:                                                       │
│  → "1" / "Agree" → consent_granted                                       │
│  → "3" / "Delete" → consent_denied + trigger erasure                     │
│  → "2" / "Details" → send detailed info, await next response             │
│                                                                           │
│  ON GRANT                                                                 │
│  ────────                                                                 │
│  1. Create consent_artifact record                                        │
│  2. Write consent_log: action='consent_granted', with hash chain          │
│  3. Update pii_inventory: consent_status='granted'                        │
│  4. Emit compliance_event: consent.granted                                │
│  5. Auto-generate evidence item for consent control                       │
│                                                                           │
│  ON DENY / WITHDRAWAL                                                     │
│  ────────────────────                                                     │
│  1. Write consent_log: action='consent_denied' or 'consent_withdrawn'    │
│  2. Queue erasure job                                                     │
│  3. Update pii_inventory: consent_status='revoked'                        │
│  4. Emit compliance_event: consent.withdrawn                              │
│  5. Deliver webhook to tenant if configured                               │
│                                                                           │
│  EXPIRY                                                                   │
│  ──────                                                                   │
│  1. Scheduled job checks valid_until on consent_artifacts                 │
│  2. Expired consents flagged: compliance_event: consent.expired           │
│  3. Dashboard surfaces expired consents as missing evidence               │
└──────────────────────────────────────────────────────────────────────────┘
```

---

### Workflow 3: Rights Request (DSAR)

SLA requirements from DPDP: 7 days for access/correction/erasure. 30 days for grievances.

```
CREATE REQUEST (public, no auth)
  → Validate inputs
  → Lookup tenant by slug
  → Create rights_request record (status: 'pending')
  → Send OTP to principal_email
  → Return request_id + "Check your email"
  
VERIFY IDENTITY
  → Principal submits OTP
  → Validate hash match and expiry
  → Update rights_request: status='verified', verified_at=now
  → Set due_at = now + sla_rules.due_days
  → Emit compliance_event: rights.request_created
  → Notify operator via dashboard + email
  
OPERATOR PROCESSES REQUEST
  → Operator views in /dashboard/grievances
  → Clicks "Start Processing" → status: 'in_progress'
  → Performs the action:
      access: export + attach to request
      correction: update records + document changes
      erasure: call process-erasure edge function
      nomination: record nominee
  → Marks as 'fulfilled', adds resolution note
  → Emit compliance_event: rights.fulfilled
  → Auto-generate evidence item
  → Deliver webhook to tenant endpoint
  → Notify principal (email + optional WhatsApp)
  
SLA OVERDUE (if not fulfilled by due_at)
  → Scheduled job detects overdue
  → Status: 'overdue'
  → Emit compliance_event: rights.overdue
  → Notify escalation contact
  → Dashboard shows CRITICAL
```

---

### Workflow 4: Consent-Driven Erasure

Triggered by consent denial, withdrawal, or direct erasure request.

```
TRIGGER: consent_denied | consent_withdrawn | erasure_request
  
  1. Lookup all pii_inventory records for this principal (phone_hash)
  2. For each record:
      a. Delete blob from R2 via process-erasure edge function
      b. Mark pii_inventory: deleted_at=now, consent_status='revoked'
      c. Write consent_log: action='erasure_completed'
      d. Generate deletion certificate (compliance_reports)
  3. Emit compliance_event: document.deleted (per record)
  4. Update evidence: mark consent evidence as 'fulfilled'
  5. Deliver webhook: 'erasure.completed'
  6. Send confirmation to principal
```

---

### Workflow 5: Secure Link Share

```
CREATE LINK
  → Validate pii_inventory record exists and is vaulted
  → Generate secure link record: token, expires_at, max_views, otp_hash
  → Return share URL: kavach.app/view/{linkId}
  
ACCESS LINK
  → Lookup link by linkId
  → Check: not expired, views < max_views
  → If OTP required: validate OTP (rate-limited, 3 attempts)
  → Log access: compliance_event: document.accessed
  → Get presigned R2 download URL (30-second TTL)
  → Return document metadata + download_url
  → Increment view_count
  
EXPIRY
  → Expired links return 410
  → Max-view-exceeded links return 410
  → Both cases: log attempt as compliance_event: document.access_blocked
```

---

### Workflow 6: Daily Compliance Score Computation

Runs as scheduled Edge Function every 6 hours.

```
FOR EACH ACTIVE TENANT:
  
  1. EVIDENCE CHECK
     - Query evidence_items: count by status (current/stale/missing/failed)
     - Compute evidence_coverage = current / (current + missing)
  
  2. CONSENT CHECK
     - Count pii_inventory where consent_status='pending' AND age > 24h
     - Count expired consent_artifacts
  
  3. RIGHTS SLA CHECK
     - Count rights_requests where status='overdue'
     - Count grievance_tickets where status='OPEN' AND due_at < now()
  
  4. RETENTION CHECK
     - Count pii_inventory where retention_until < now() AND deleted_at IS NULL
  
  5. SCORE CALCULATION (deterministic)
     - Base: 40 points (for having platform active)
     - Consent coverage: up to 20 points
     - Evidence coverage: up to 20 points
     - Rights SLA compliance: up to 10 points
     - Retention compliance: up to 10 points
  
  6. UPSERT compliance_snapshots
  7. EMIT compliance_event: compliance.score_updated
  8. IF critical violations > 0: emit compliance.obligation_violated
```

---

## Part B: Security Design

---

### Zero-Trust Architecture

Every request is treated as untrusted until verified.

```
Request → Auth Middleware → Tenant Resolution → RLS → Action
```

1. Auth Middleware: Validate Supabase JWT. Extract user_id, role.
2. Tenant Resolution: Load profile → get tenant_id. Never trust tenant_id from request body for protected operations.
3. RLS: Postgres enforces tenant isolation at the data layer as second line of defense.
4. Action: Business logic executes only after both auth and RLS pass.

### Zero-PII Architecture

```
Data          Storage Rule
──────────    ───────────────────────────────────────────────
Phone         SHA-256(phone + per_tenant_salt)
Email         Only in rights/grievance records. Hashed in audit logs.
Document      Encrypted blob in R2. Content never in DB.
Name          Optional. Not required for compliance workflows.
Device ID     Anonymous token. Not real device ID.
IP Address    Only in audit logs. Rotated after 90 days.
Aadhaar/PAN   Document type only. Number never stored.
```

### Encryption Key Architecture

```
Platform:
  Supabase Vault → stores per-tenant secrets (WhatsApp keys, webhook secrets)

Mobile (per tenant):
  Master Key:
    → Generated once, stored in Android Keystore / iOS Keychain via FlutterSecureStorage
    → Never sent to server
  
  File DEK (per document):
    → Derived via HKDF(master_key, file_nonce, 'kavach-file-encryption')
    → Never stored — derived on demand
  
  Consent signing key:
    → Ed25519 keypair
    → Public key stored in tenant record
    → Private key in FlutterSecureStorage

Server-side (for edge functions that need to access R2):
  → R2 credentials in Supabase environment secrets only
  → Presigned URLs generated server-side, short TTL (15 min upload, 30 sec download)
  → No R2 credentials in client code
```

### Chain of Custody Model

Every document action creates an immutable chain.

```
Document uploaded
  → Hash(document) stored in pii_inventory.file_hash_sha256
  → Encryption IV stored
  → audit_ledger entry created (hash-chained)

Consent granted
  → consent_log entry: log_hash = SHA-256(prev_hash + action + timestamp)
  → This chain can be verified end-to-end

Evidence bundle generated
  → SHA-256 of full bundle content stored in evidence_bundles.bundle_hash
  → Bundle can be verified against original at any time

Erasure completed
  → deletion_certificate created with hash of the erased inventory record
  → This proves deletion occurred
```

### Secure Link Threat Model

| Threat | Mitigation |
|---|---|
| Brute-force link ID | UUIDs are not guessable |
| Link sharing beyond recipient | OTP required (sent to recipient phone/email) |
| Replay after expiry | Server-side expiry checked on every access |
| Max-view bypass | Server-side view counter in DB, not cookie |
| Link created by unauthorized user | Auth required to create links |
| Abuse via automated crawling | Rate limiting per IP and per tenant |

### Public Portal Security

Rights and grievance portals are public-facing.

| Risk | Mitigation |
|---|---|
| Spam submissions | Rate limit per IP: 5 requests/minute |
| Tenant enumeration | Tenant slug is a public identifier — OK |
| PII collection at intake | Minimal fields required. Phone optional. |
| OTP brute force | 3 attempts max. 10 minute lockout. |
| CSRF | SameSite cookie. CORS from kavach.app only. |

### Security Events to Log (compliance_events)

```
auth.login_success
auth.login_failure
auth.session_expired
auth.biometric_challenge
auth.biometric_failure
document.access_attempt_blocked
document.screenshot_attempt
link.access_expired
link.max_views_exceeded
rls.policy_denial          (if Postgres logs this)
otp.failed_attempt
otp.lockout_triggered
rate_limit.triggered
```

---

## Part C: Privacy by Design Checklist

For every new feature, verify:

```
□ Does this feature require storing personal data?
  → If yes: is it absolutely necessary?
  → If yes: is it the minimum required?

□ Is the data hashed, tokenized, or anonymized where possible?

□ Is the data encrypted at rest?

□ Is the data encrypted in transit?

□ Does the data have a defined retention period?

□ Will the data be included in erasure requests?

□ Does this feature create a new audit event?

□ Is the feature accessible to all tenants, or just the relevant one?

□ Does this feature affect the compliance score?

□ Is the feature's data minimization approach documented?
```
