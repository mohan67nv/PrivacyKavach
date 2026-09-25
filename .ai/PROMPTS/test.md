# Prompt: Write Tests

Use this prompt when writing tests for new or existing functionality.

---

## Context to Load First

1. `docs/workflows/` — The test should verify workflow behavior, not just code behavior.
2. `.ai/SECURITY_RULES.md` — Security-critical paths must have tests.

---

## What Must Be Tested

### Always required for new Edge Functions

```
□ Happy path: valid input, authenticated, correct tenant → expected response
□ Auth failure: no JWT → 401
□ Validation failure: missing required field → 400
□ Tenant isolation: tenant A cannot access tenant B's data → 403 or empty result
```

### Always required for new schema migrations

```
□ Tenant isolation test in Audit-Test/test_rls_policies.py:
    - Tenant A sees own data
    - Tenant A cannot see tenant B's data
    - Unauthenticated user sees nothing
    - Audit log cannot be deleted
```

### Always required for new Flutter services

```
□ Happy path: service returns expected result
□ Error path: service handles network failure gracefully
□ Auth context: service uses auth profile, not hardcoded ID
```

### For encryption and cryptographic code

```
□ Encrypt → decrypt roundtrip produces identical plaintext
□ Tampered ciphertext fails decryption with specific error
□ Different inputs produce different outputs
□ Empty input is handled
□ Large input (>1MB) is handled
```

### For workflow state machines

```
□ Valid transition succeeds
□ Invalid transition is rejected
□ SLA timer triggers overdue state
□ Events are emitted on each transition
```

---

## Test Naming Convention

Tests should read as specifications:

```python
# ✅ Good
def test_tenant_cannot_see_other_tenants_documents():
def test_rights_request_requires_otp_verification():
def test_expired_secure_link_returns_410():

# ❌ Bad
def test_rights():
def test_link():
def test_1():
```

---

## Output Format

1. Test file location.
2. Test code.
3. What each test verifies.
4. Any test fixtures or setup required.
5. Expected pass/fail behavior.

---

## Test Philosophy

**Test behavior, not implementation.**  
Tests should verify that the workflow does what the spec says — not that a specific internal function was called with specific arguments.

**Failing tests are better than no tests.**  
A test that correctly identifies a bug is working correctly.

**Security tests are not optional.**  
Tenant isolation tests and auth failure tests are non-negotiable for any production code path.
