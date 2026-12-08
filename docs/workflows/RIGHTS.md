# Workflow: Rights Request (DSAR)

**Source:** Restructured from original architecture and workflow designs (Workflow 3).
**Date:** 2026-07-08

**DPDP SLA:** 7 days for access / correction / erasure. 30 days for grievances.

---

## Flow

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
  → Operator views in /dashboard/rights
  → Clicks "Start Processing" → status: 'in_progress'
  → Performs the action:
      access:     export + attach to request
      correction: update records + document changes
      erasure:    call process-erasure edge function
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

## State Machine

| State | Description |
|---|---|
| `pending` | Request created, identity not yet verified |
| `verified` | OTP validated — operator can now process |
| `in_progress` | Operator working on the request |
| `fulfilled` | Completed successfully |
| `rejected` | Rejected with reason |
| `overdue` | SLA exceeded |
| `escalated` | Elevated to higher authority |
| `withdrawn` | Principal withdrew the request |

---

## Events Emitted

- `rights.request_created`
- `rights.verified`
- `rights.fulfilled`
- `rights.rejected`
- `rights.overdue`
- `rights.escalated`

---

## Why This Workflow Exists

DPDP Sections 11 and 12 require organizations to respond to rights requests within defined timeframes. Most organizations currently have no process for this.

**Design constraint:** The public portal must be usable without a PrivacyKavach account. The data principal should not need to know what PrivacyKavach is.
