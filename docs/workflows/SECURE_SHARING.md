# Workflow: Secure Link Share

**Source:** Restructured from original architecture and workflow designs (Workflow 5).
**Date:** 2026-07-08

---

## Flow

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

EXPIRY / LIMIT EXCEEDED
  → Expired links return 410
  → Max-view-exceeded links return 410
  → Both cases: log attempt as compliance_event: document.access_blocked
```

---

## Security Properties

| Threat | Mitigation |
|---|---|
| Brute-force link ID | UUIDs are not guessable |
| Link forwarding beyond recipient | OTP required (sent to recipient phone/email) |
| Replay after expiry | Server-side expiry checked on every access |
| Max-view bypass | Server-side view counter in DB, not cookie |
| Unauthorized link creation | Auth required to create links |
| Automated crawling | Rate limiting per IP and per tenant |

---

## Events Emitted

- `document.accessed` (on each successful view)
- `document.access_blocked` (on expired/exceeded attempts)

---

## Why This Workflow Exists

Staff sharing Aadhaar/PAN documents via WhatsApp is the most common compliance failure. Secure links replace that pattern with a controlled, expiring, OTP-protected, audited access path.
