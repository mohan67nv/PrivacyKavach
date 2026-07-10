# PrivacyKavach Consent SDK - API Design Specification
**Status:** Version 1.0 (Draft)
**Reference:** PK-BLG-016
**Date:** 2026-07-08

> **This is a forward-looking design sketch, not what's shipped.** As of
> Sprint 8 (2026-07-10), nothing described below exists: there is no
> `@privacykavach/sdk` npm package, no `KavachSDK` class, no native
> iOS/Android SDK, and no `api.privacykavach.in` host. What actually
> ships today is a single vanilla-JS `<kavach-consent>` Web Component
> (`kavach-dashboard/public/sdk/kavach-consent.js`) calling three real
> Supabase Edge Functions (`sdk-create-consent-request`,
> `sdk-respond-consent`, `sdk-get-consent-status`) — a materially
> different, simpler design than the one below (e.g. the real webhook
> event names are `consent.active`/`consent.denied`/etc., not
> `CONSENT_REVOKED`; there is no client-side hashing step). For the real,
> ground-truth SDK surface and its versioning policy, see
> [`CONSENT_SDK_VERSIONING.md`](./CONSENT_SDK_VERSIONING.md) and
> `kavach-dashboard/public/sdk/README.md`. Treat everything below as
> roadmap, not documentation, until it's actually built.

## Overview
The PrivacyKavach Consent SDK provides native (iOS/Android) and Web (JS) libraries for developers to embed DPDP-compliant consent capture directly into their applications. The SDK handles rendering the consent notice in the 8th Schedule languages, capturing cryptographically signed consent logs, and synchronizing state with the PrivacyKavach backend.

## 1. SDK Initialization

Before using any consent features, the SDK must be initialized with the Data Fiduciary's API Key and the current Data Principal's context.

### Web (JavaScript/TypeScript)
```typescript
import { KavachSDK } from '@privacykavach/sdk';

const kavach = new KavachSDK({
  apiKey: 'pk_live_xxxxxxxxx',
  environment: 'production', // 'sandbox' | 'production'
});

// Set the Data Principal (User) context once they are authenticated
kavach.setPrincipal({
  identifier: '+919876543210', // Phone or Email used for hashing
  language: 'hi', // ISO language code (e.g., 'hi' for Hindi, 'en' for English)
});
```

## 2. Rendering a Consent Notice

To comply with Section 6 of the DPDP Act, the notice must be itemized, clear, and available in multiple languages. The SDK provides a pre-built, compliant UI component.

```typescript
// Triggers the PrivacyKavach UI modal over the current screen
const result = await kavach.requestConsent({
  purposeCode: 'MARKETING_SMS', // Must match a template defined in the Dashboard
  dataCategories: ['PHONE_NUMBER', 'LOCATION'],
  retentionDays: 365,
});

if (result.granted) {
  console.log('Consent granted with Hash:', result.consentHash);
  // Proceed with marketing
} else {
  console.log('Consent denied');
  // Fallback / restrict feature
}
```

## 3. Server-Side Verification (Zero-Trust)

While the client SDK collects the consent, the application backend *must* verify this consent with the PrivacyKavach API before processing data, ensuring zero-trust enforcement.

**Endpoint:** `POST https://api.privacykavach.in/v1/consent/verify`

**Request:**
```json
{
  "principal_identifier": "+919876543210",
  "purpose_code": "MARKETING_SMS",
  "consent_hash": "sha256-xyz123..." 
}
```

**Response:**
```json
{
  "status": "valid",
  "granted_at": "2026-07-08T10:00:00Z",
  "expires_at": "2027-07-08T10:00:00Z"
}
```

## 4. Consent Revocation

If a user revokes consent natively within your app, you must report the revocation to the Kavach API.

```typescript
// Client-side execution
await kavach.revokeConsent('MARKETING_SMS');
```

Alternatively, if the user revokes consent via the PrivacyKavach centralized portal, PrivacyKavach will fire a Webhook to your backend:

**Webhook Payload:**
```json
{
  "event": "CONSENT_REVOKED",
  "tenant_id": "uuid",
  "data_principal_hash": "hash...",
  "purpose_code": "MARKETING_SMS",
  "timestamp": "2026-07-08T14:30:00Z"
}
```
*Action Required:* Your system must immediately halt processing for this purpose code upon receiving this webhook.

## 5. Security & Cryptography
- **No Raw PII:** The `principal_identifier` is locally hashed (SHA-256) on the client SDK before being transmitted to the PrivacyKavach servers. PrivacyKavach never stores raw phone numbers or emails for consent logs.
- **Hash Chains:** Each consent action generates a `log_hash` that incorporates the previous `log_hash`, creating a tamper-evident chain of custody for all consent events.
