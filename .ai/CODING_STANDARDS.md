# Coding Standards

Repository-wide engineering standards for PrivacyKavach.

---

## General Principles

**SOLID**
- Single responsibility: one function, one job.
- Open/closed: extend without modifying existing logic.
- Dependency inversion: depend on abstractions, not concretions.

**Clean Architecture**
- Domain logic must not depend on framework code.
- Business rules live in services, not controllers or UI.

**Domain-Driven Design (where appropriate)**
- Organize code by domain, not by technical layer.
- Each bounded context has clear ownership.

**Dependency Injection**
- Services receive their dependencies; they do not create them.
- Flutter: use Riverpod Providers.
- Edge Functions: pass clients as parameters.

---

## Dart / Flutter Standards

```dart
// ✅ Good: auth context from provider
final profile = ref.read(authProfileProvider);
_vaultService = ref.read(vaultServiceProvider(VaultServiceConfig(
  tenantId: profile.tenantId,
  userId: profile.id,
)));

// ❌ Bad: hardcoded
_vaultService = ref.read(vaultServiceProvider(VaultServiceConfig(
  tenantId: 'tenant_1',
  userId: 'user_1',
)));
```

- No hardcoded tenant/user IDs anywhere in production code.
- All encryption goes through `EncryptionService` — no raw crypto in features.
- All vault operations go through `VaultService` — no raw R2 in features.
- All DB operations go through `SupabaseService` — no raw `supabase.from()` in features.
- Decrypted data only ever lives in RAM. Never written to disk.

---

## TypeScript / Edge Functions Standards

```typescript
// ✅ Good: shared auth middleware
import { requireAuth } from '../_shared/auth.ts';
const { user_id, tenant_id, role } = await requireAuth(req, supabaseClient);

// ❌ Bad: trust request body for tenant
const { tenant_id } = await req.json(); // Never for protected ops

// ✅ Good: structured logging
import { log } from '../_shared/logger.ts';
log({ event: 'consent.requested', tenant_id, level: 'info', duration_ms: elapsed });

// ❌ Bad: console.log
console.log('done');
```

- All protected functions use `_shared/auth.ts`.
- All critical operations use `_shared/logger.ts`.
- All error responses use: `{ error: { code: string, message: string } }`.
- No inline SQL — use Supabase client `.from()` chained methods.

---

## PostgreSQL / Schema Standards

```sql
-- ✅ Good: additive migration
ALTER TABLE consent_logs ADD COLUMN IF NOT EXISTS guardian_phone TEXT;

-- ❌ Bad: destructive migration
ALTER TABLE consent_logs DROP COLUMN consent_method;
ALTER TABLE consent_logs RENAME COLUMN action TO event_type;
```

- All migrations are additive. No `DROP COLUMN`, no `RENAME COLUMN` on live tables without deprecation.
- Every new table has `created_at TIMESTAMPTZ DEFAULT now()`.
- Every new tenant-scoped table has RLS enabled and at least one policy.
- Every new migration has a rollback comment at the top.
- Status fields use `TEXT CHECK (status IN (...))` or enums, never raw strings.
- Naming: `snake_case` for all table/column names.

---

## Feature Flags

Large new features must be behind a feature flag before full rollout.

For Flutter: use a `featureFlagsProvider` backed by a Supabase `feature_flags` table.  
For web: use `process.env.NEXT_PUBLIC_FEATURE_*` or a flags function.

---

## Public APIs Require Tests

Any new Edge Function endpoint requires:
1. One happy-path integration test.
2. One auth-failure test (returns 401 without valid session).
3. One validation-failure test (returns 400 for bad input).

---

## Database Migrations Require Rollback

```sql
-- Migration: Add tenant_settings table
-- Rollback: DROP TABLE IF EXISTS tenant_settings;

CREATE TABLE tenant_settings (
  ...
);
```

---

## Secrets Never Committed

```
.env.local
.env.production
*.pem
*.key
supabase/.env
```

All of these are in `.gitignore`. Never commit credentials. Use `--dart-define` for mobile builds. Use Supabase environment secrets for Edge Functions.

---

## Logging Standards

```typescript
// Minimum required log fields
{
  correlation_id: string,  // From request header X-Correlation-Id
  tenant_id: string,
  event: string,           // Machine-readable: 'vault.encrypted', 'consent.sent'
  level: 'info' | 'warn' | 'error' | 'security',
  duration_ms?: number,
  message?: string,        // Human-readable for errors
  error?: string
}
```

Never log:
- Raw phone numbers
- Aadhaar or PAN numbers
- JWT tokens
- Encryption keys
- Full SQL queries (may contain PII)

---

## Structured Error Handling

```typescript
// ✅ Good
return new Response(JSON.stringify({
  error: { code: 'INVALID_OTP', message: 'Verification code is incorrect or expired.' }
}), { status: 400 });

// ❌ Bad
return new Response('error', { status: 400 });
return new Response(JSON.stringify({ error: err.message }), { status: 500 });
```

Errors must have a machine-readable `code` and a human-readable `message`.

---

## Documentation for Public Interfaces

Every new Edge Function requires a one-paragraph description comment at the top:

```typescript
/**
 * submit-rights-request
 * 
 * Public endpoint. No auth required.
 * Accepts a data principal's rights request (access, correction, erasure, nomination).
 * Creates a rights_request record and sends OTP to principal_email for identity verification.
 * 
 * POST /functions/v1/submit-rights-request
 * See: docs/api/REST_API.md for request/response schema
 * See: docs/workflows/RIGHTS.md for full workflow
 */
```
