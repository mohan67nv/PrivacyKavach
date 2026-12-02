# Code Review Rules

Review in exactly this order. Do not move to the next layer until the previous one passes.

---

## Layer 1: Security (Block on Failure)

```
□ No secrets, API keys, or credentials committed to code
□ No hardcoded tenant IDs or user IDs in non-test code
□ Edge Functions call requireAuth() for protected endpoints
□ Tenant context resolved from JWT/profile, not request body
□ No raw PII stored where it should be hashed
□ No document content stored in the database
□ New public endpoints have rate limiting
□ OTP flows have attempt limits and lockout
□ New tables have RLS policies attached
□ CORS is not set to wildcard '*' for authenticated endpoints
```

**If any security check fails: reject immediately. Do not review further.**

---

## Layer 2: Privacy

```
□ Does this change store new PII that is not absolutely necessary?
□ Is PII that must be stored hashed or tokenized where possible?
□ Does new data have a defined retention period?
□ Is new data included in the erasure workflow?
□ Does the change minimize PII in audit logs?
□ Is the Privacy by Design checklist satisfied? (docs/security/SECURITY_ARCHITECTURE.md)
```

---

## Layer 3: Multi-Tenancy

```
□ All new queries are scoped by tenant_id
□ No query can return data from another tenant
□ RLS policies tested for new tables
□ Cross-tenant operations (CA access) explicitly authorized
□ tenant_id never supplied by client for protected writes
```

---

## Layer 4: Correctness

```
□ The behavior matches the workflow specification in docs/workflows/
□ State machine transitions are valid
□ Error cases are handled explicitly (not swallowed)
□ Edge cases: null, empty list, expired records, deleted records
□ Idempotency: does running this twice produce the same result?
□ Hash chain: if this touches consent_logs, is it server-side only?
```

---

## Layer 5: Architecture

```
□ Change belongs to one bounded context
□ No new cross-context table reads without justification
□ ADRs respected (check docs/adr/ for relevant decisions)
□ No new dependency introduced without discussion
□ New schema changes are additive (no DROP, no RENAME)
□ New migration has a rollback comment
□ Evidence event emitted where required
□ Compliance event emitted where required
```

---

## Layer 6: Performance

```
□ New DB queries have indexes on tenant_id + commonly filtered columns
□ No N+1 queries in list endpoints
□ Dashboard queries use compliance_snapshots, not live aggregates
□ Timeline queries use cursor pagination
□ Background jobs do not block the main request path
```

---

## Layer 7: Maintainability

```
□ Functions have a single clear responsibility
□ No function longer than 60 lines without explanation
□ No "God objects" or catch-all modules
□ New service files follow existing naming conventions
□ Feature flag used for large new features before full rollout
□ TODO comments are tracked, not abandoned
```

---

## Layer 8: Readability

```
□ Function names describe what they do
□ Variable names are meaningful
□ Complex algorithms have a comment explaining WHY, not what
□ Error messages are human-readable
```

---

## Layer 9: Style

```
□ Follows existing code style for the file's language/framework
□ No unnecessary whitespace changes
□ No commented-out code committed
```

---

## For Reviewers

- Reject insecure implementations before discussing formatting.
- Security and privacy issues require resolution, not just a suggestion.
- Architecture violations require explicit justification, not just acknowledgement.
- Performance and maintainability comments can be informational on first pass.
