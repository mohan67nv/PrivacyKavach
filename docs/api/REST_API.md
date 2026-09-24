# PrivacyKavach API Design
# 2031 Vision — Production API Contracts

Date: 2026-07-08  
Principle: API-first. Every client surface is a consumer of these APIs. Internal functions use the same contracts.

---

## API Design Principles

1. RESTful resource naming. `/v1/{resource}`.
2. All APIs require authentication unless documented as public.
3. Tenant context is ALWAYS resolved from JWT, never from the request body.
4. Response envelopes are consistent: `{ data, error, meta }`.
5. Errors use structured codes: `{ code, message, field? }`.
6. Pagination uses cursor-based for event/timeline queries. Offset for list views.
7. All writes return the created/updated resource.

---

## Base URL Pattern

```
https://api.kavach.app/v1/{resource}
or
Supabase Edge Function URL (current): https://{project}.supabase.co/functions/v1/{function}
```

During Phase 0-2, all APIs are Supabase Edge Functions. In Phase 3+, a thin API gateway can sit in front if needed.

---

## 1. Discovery API

### POST /v1/discovery/scan

Start a scan job.

```typescript
// Request
{
  connector_type: 'manual' | 'upload' | 's3' | 'gdrive' | 'onedrive' | 'postgres' | 'email',
  connector_config?: {
    // For s3: bucket, prefix
    // For gdrive: folder_id
    // For onedrive: drive_id, folder_id
    // For upload: not needed (handled via presigned URL)
  }
}

// Response 201
{
  data: {
    scan_job_id: string,
    status: 'queued',
    created_at: string
  }
}
```

### GET /v1/discovery/scan/:scanJobId

Poll scan job status.

```typescript
// Response 200
{
  data: {
    id: string,
    status: 'queued' | 'running' | 'completed' | 'failed',
    total_files: number,
    processed_files: number,
    findings_count: number,
    started_at?: string,
    completed_at?: string
  }
}
```

### GET /v1/discovery/findings

List findings (from pii_inventory).

```typescript
// Query params: status, document_type, page_cursor, limit
// Response 200
{
  data: {
    findings: FindingItem[],
    next_cursor?: string
  }
}

interface FindingItem {
  id: string,
  document_type: string,
  file_source: string,
  scan_status: string,
  ai_confidence: number,
  consent_status: string,
  created_at: string
}
```

### POST /v1/discovery/findings/:findingId/vault

Vault a finding.

```typescript
// Response 200
{
  data: {
    inventory_id: string,
    status: 'vaulted'
  }
}
```

### POST /v1/discovery/findings/:findingId/review

Submit manual review decision.

```typescript
// Request
{
  decision: 'approved' | 'rejected',
  reviewer_note?: string,
  corrected_type?: string  // If approved with correction
}
// Response 200
```

---

## 2. Consent API

### POST /v1/consent/request

Request consent from a data principal.

```typescript
// Request
{
  pii_inventory_id: string,
  principal_phone: string,
  purpose_code: string,
  language?: string,           // Default: 'hi'
  is_minor?: boolean,
  guardian_phone?: string      // Required if is_minor = true
}

// Response 201
{
  data: {
    consent_request_id: string,
    delivery_status: 'sent' | 'failed',
    message_id?: string
  }
}
```

### POST /v1/consent/:artifactId/withdraw

Withdraw consent.

```typescript
// Request
{
  reason?: string,
  withdrawn_by: 'principal' | 'operator'
}

// Response 200 — triggers downstream compliance event
```

### GET /v1/consent

List consent artifacts for tenant.

```typescript
// Query: status, principal_phone_hash, page_cursor
// Response 200: { data: { consents: ConsentArtifact[] } }
```

### GET /v1/consent/timeline

Get consent lifecycle events.

```typescript
// Response 200: { data: { events: ConsentEvent[] } }
```

---

## 3. Rights API

### POST /v1/rights/requests

Submit a data principal rights request (public endpoint).

```typescript
// Request (no auth required — public)
{
  tenant_slug: string,         // Identifies which tenant
  request_type: 'access' | 'correction' | 'erasure' | 'nomination' | 'consent_withdrawal',
  principal_email: string,
  principal_phone?: string,
  principal_name: string,
  description?: string,
  correction_details?: object,
  nominee_name?: string,
  nominee_email?: string
}

// Response 201
{
  data: {
    request_id: string,
    verification_required: true,
    message: "A verification code has been sent to your email."
  }
}
```

### POST /v1/rights/requests/:requestId/verify

Verify identity to unlock a rights request.

```typescript
// Request (no auth)
{
  otp: string
}
// Response 200: { data: { verified: true, request_id: string } }
// Response 400: { error: { code: 'INVALID_OTP', message: '...' } }
// Response 429: { error: { code: 'TOO_MANY_ATTEMPTS' } }
```

### GET /v1/rights/requests

Operator view of all rights requests.

```typescript
// Query: status, request_type, overdue_only, page_cursor
// Response 200: { data: { requests: RightsRequest[], overdue_count: number } }
```

### PATCH /v1/rights/requests/:requestId

Update a rights request status (operator action).

```typescript
// Request
{
  status: 'in_progress' | 'fulfilled' | 'rejected',
  resolution?: string
}
// Response 200
```

---

## 4. Grievance API

### POST /v1/grievances

Submit a grievance (public).

```typescript
// Request
{
  tenant_slug: string,
  principal_email: string,
  principal_phone?: string,
  subject: string,
  description: string
}
// Response 201: { data: { ticket_id: string } }
```

### GET /v1/grievances

Operator view.

```typescript
// Query: status, page_cursor
// Response 200: { data: { tickets: GrievanceTicket[], stats: GrievanceStats } }
```

### PATCH /v1/grievances/:ticketId

Update grievance.

```typescript
// Request: { status, resolution? }
// Response 200
```

---

## 5. Secure Upload API

### POST /v1/upload/request-link

Request a secure upload link (for CA-to-client or business-to-principal document requests).

```typescript
// Request
{
  purpose: string,
  recipient_email?: string,
  recipient_phone?: string,
  document_types?: string[],  // hint for what to upload
  expires_in_hours?: number,  // Default: 48
  max_uploads?: number        // Default: 5
}

// Response 201
{
  data: {
    link_id: string,
    upload_url: string,         // Public link to send to principal
    expires_at: string
  }
}
```

### POST /v1/upload/presigned

Get presigned R2 upload URL (authenticated operator or valid link token).

```typescript
// Request: { filename, content_type, link_token? }
// Response 200: { data: { upload_url: string, s3_key: string } }
```

---

## 6. Secure Sharing API

### POST /v1/secure-links

Create a secure document share link.

```typescript
// Request
{
  pii_inventory_id: string,
  expires_in_hours: number,
  max_views?: number,        // Default: 1
  require_otp?: boolean,     // Default: true
  recipient_phone?: string
}

// Response 201
{
  data: {
    link_id: string,
    view_url: string,
    expires_at: string
  }
}
```

### GET /v1/secure-links/:linkId

View a secure link (public, OTP-protected).

```typescript
// Query: otp (if required)
// Response 200: { data: { document_type, download_url (signed, 30s TTL), view_count } }
// Response 401: OTP required
// Response 410: Expired or max views exceeded
```

---

## 7. Evidence API

### GET /v1/evidence

Get evidence state for tenant.

```typescript
// Query: control_id, obligation_id, status
// Response 200: { data: { items: EvidenceItem[], summary: EvidenceSummary } }
```

### POST /v1/evidence/bundle

Generate an evidence bundle.

```typescript
// Request: { scope: 'full' | 'obligation', obligation_id?, period_start?, period_end? }
// Response 201: { data: { bundle_id: string, download_url: string, missing_count: number } }
```

---

## 8. Compliance Timeline API

### GET /v1/timeline

Get compliance timeline events.

```typescript
// Query: event_types[] (filter), from_date, to_date, page_cursor, limit
// Response 200
{
  data: {
    events: ComplianceEvent[],
    next_cursor?: string
  }
}
```

---

## 9. Compliance Score API

### GET /v1/compliance/score

Get current compliance score.

```typescript
// Response 200
{
  data: {
    score: number,             // 0-100
    status: 'EXCELLENT' | 'GOOD' | 'NEEDS_ATTENTION' | 'CRITICAL',
    breakdown: {
      consent: number,
      rights: number,
      evidence: number,
      retention: number,
      vendor: number
    },
    critical_violations: number,
    recommendations: string[],
    last_computed_at: string
  }
}
```

---

## 10. Webhook Registration API

### POST /v1/webhooks

Register webhook endpoint.

```typescript
// Request
{
  url: string,
  secret: string,               // HMAC signing secret (stored hashed)
  events: string[],             // Event types to subscribe to
  is_active?: boolean
}
// Response 201: { data: { webhook_id, test_result } }
```

### POST /v1/webhooks/:webhookId/test

Send a test event.

```typescript
// Response 200: { data: { delivered: boolean, response_status?: number } }
```

---

## Webhook Event Payload Shape

All webhook payloads follow a consistent envelope:

```typescript
{
  id: string,            // Unique delivery ID
  tenant_id: string,
  event_type: string,    // e.g., 'rights.request_created'
  occurred_at: string,
  data: {
    // Event-specific payload
  }
}
// Signed with HMAC-SHA256 using tenant webhook secret
// Header: X-Kavach-Signature: sha256=<hex>
```

---

## API Versioning Strategy

- Current: v1 via Supabase Edge Functions.
- Breaking changes require v2.
- v1 is maintained for 12 months after v2 ships.
- Deprecation announced via dashboard notification and email.

---

## Error Response Standard

```typescript
{
  error: {
    code: string,            // Machine-readable: 'INVALID_OTP' | 'UNAUTHORIZED' | 'NOT_FOUND'
    message: string,         // Human-readable, plain language
    field?: string,          // For validation errors
    retry_after?: number     // For rate limiting (seconds)
  }
}
```

## Standard HTTP Status Codes Used

| Code | Meaning |
|---|---|
| 200 | Success |
| 201 | Created |
| 400 | Bad request / validation error |
| 401 | Unauthorized (no valid session) |
| 403 | Forbidden (no permission for this action) |
| 404 | Not found |
| 410 | Gone (expired link, deleted resource) |
| 429 | Rate limited |
| 500 | Internal server error |
