# Prompt: Implement Feature

Use this prompt when implementing a new feature or completing a partial implementation.

---

## Context to Load First

Before generating code, read:

1. `PRODUCT_OS.md` — Does this feature align with the product philosophy?
2. `docs/workflows/` — Which workflow does this feature belong to?
3. `docs/architecture/ARCHITECTURE_BLUEPRINT.md` — Which bounded context?
4. `docs/adr/` — Are there ADRs that govern this pattern?
5. `.ai/IMPLEMENTATION_RULES.md` — Core implementation constraints.
6. `.ai/CODING_STANDARDS.md` — Language-specific standards.
7. `.ai/SECURITY_RULES.md` — Security and privacy checklist.

---

## Feature Admission Check

Before implementing, score the feature using `PRODUCT_OS.md` Section 15 (Feature Admission Policy).

If weighted score < 2.0: recommend deferral.

---

## Implementation Checklist

```
□ Feature belongs to a named bounded context
□ Reuses existing components where possible
□ No new PII stored without justification
□ No new external dependencies without discussion
□ Follows existing code style for the affected files
□ Emits compliance_event where applicable
□ Creates/updates evidence_item where applicable
□ New Edge Functions use requireAuth()
□ New DB tables have RLS
□ Migration is additive (no DROP/RENAME)
□ At least one test per new public interface
□ Error messages are human-readable and use standard format
```

---

## Output Format

1. Brief explanation of the approach and which existing components are reused.
2. List any ADRs relevant to the implementation.
3. Implementation code.
4. Tests for the happy path and at least one failure path.
5. Any schema migration if needed.

---

## What to Avoid

- Do not redesign the architecture.
- Do not rewrite working code to make it "cleaner".
- Do not add features beyond the scope requested.
- Do not add error handling for scenarios that cannot happen.
