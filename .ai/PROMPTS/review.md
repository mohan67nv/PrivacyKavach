# Prompt: Code Review

Use this prompt when reviewing a pull request or proposed code change.

---

## Context to Load First

1. `.ai/REVIEW_RULES.md` — Review order and checklist.
2. `.ai/SECURITY_RULES.md` — Security and privacy requirements.
3. `docs/adr/` — ADRs relevant to the changed area.
4. `docs/workflows/` — Workflow spec for the area being changed.

---

## Review Order

Review in exactly this order. Block on failures in earlier layers before proceeding.

1. **Security** — If blocked, reject. Do not continue.
2. **Privacy** — If blocked, reject. Do not continue.
3. **Multi-tenancy** — Tenant isolation must be airtight.
4. **Correctness** — Does it do what the workflow spec says?
5. **Architecture** — Bounded contexts, ADR compliance.
6. **Performance** — Indexes, N+1s, background vs inline.
7. **Maintainability** — Single responsibility, no duplication.
8. **Readability** — Names, comments, error messages.
9. **Style** — Formatting last.

---

## Output Format

For each layer that has issues, list:
- **Layer:** (e.g., Security)
- **Issue:** What is wrong.
- **Severity:** Block | Warn | Suggestion
- **Fix:** Specific recommended change.

For a passing review:
- Summary of what was reviewed.
- Any suggestions (non-blocking).
- Explicit "Approved" statement.

---

## Rejection Criteria (Automatic Block)

- Secrets or credentials in code.
- Hardcoded tenant or user IDs in non-test code.
- Missing requireAuth() on protected endpoint.
- Missing RLS on new table.
- PII stored that is not required.
- Document content stored in database.
- Consent hash computed client-side.
- ADR directly violated without documented exception.
