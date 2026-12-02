# ADR-0009: Minimum-PII Architecture (Not Absolute Zero-PII)

**Status:** Accepted  
**Decided:** 2026-07-08

## Context

The absolute Zero-PII architecture (store only hashes, never anything reversible) would make rights fulfillment, legal compliance, and customer support impossible. However, storing maximum PII is also wrong.

## Decision

Store the minimum PII necessary for each workflow. Use hashing for identifiers wherever reversal is not required. Keep reversible PII in the narrowest possible scope with strict access controls.

## Rules

```
Phone numbers:  Hash for audit logs. Store raw only in consent_artifacts (needed for WhatsApp delivery).
Email:          Store in rights_requests and grievances (required for legal workflow). Hashed in audit logs.
Document content: Never in DB. Only encrypted blob in R2.
Names:          Not required. Only in rights/grievance intake where legally required.
IP addresses:   Store for security audit. Purge after 90 days.
Aadhaar/PAN:    Document type label only. Number itself never stored.
```

## Consequences

**Positive:** Lower breach exposure. Better trust posture. Easier DPDP compliance.  
**Negative:** Some customer support scenarios become harder. Mitigated by verification workflows.
