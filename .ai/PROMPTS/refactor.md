# Prompt: Refactor

Use this prompt when refactoring existing code without changing behavior.

---

## Context to Load First

1. `.ai/IMPLEMENTATION_RULES.md` — Do not break these constraints.
2. `.ai/REVIEW_RULES.md` — The refactored code must pass review.
3. `docs/adr/` — Check if any ADR governs the area being refactored.

---

## Refactoring Principles

**Behavior must not change.** A refactor that changes behavior is a feature, not a refactor.

**Incremental over wholesale.** Prefer a 20-line improvement over a 500-line rewrite.

**Tests first.** If the code being refactored lacks tests, write tests before refactoring.

**One concern at a time.** Do not fix security issues AND improve readability in the same commit.

---

## Approved Refactoring Targets

1. Remove hardcoded tenant/user IDs.
2. Replace direct `supabase.from()` calls in feature code with `SupabaseService` methods.
3. Add missing `requireAuth()` calls to Edge Functions.
4. Replace console.log with structured logger.
5. Unify duplicated implementations.
6. Reduce function length without splitting logic.
7. Improve error message clarity.
8. Add missing RLS policies to existing tables.

---

## Output Format

1. What is being refactored and why.
2. Before code (relevant snippet).
3. After code.
4. Confirmation that behavior is unchanged.
5. Any tests added or updated.

---

## What Refactoring Is NOT

- Adding new features.
- Changing API contracts.
- Switching databases or frameworks.
- "Improving" architecture without a concrete problem to solve.
