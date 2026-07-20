# ADR-0016: Purpose-Limited Consent Processing Gate

**Status:** Accepted — implemented in Sprint S0.6
**Decided:** 2026-07-12
**Engine:** A5 Consent Processing (Foundation, P0) · Frozen spec: `PLATFORM_FOUNDATION_ARCHITECTURE.md` §A5 · Invariant: **INV-4**

## Context

Every privacy product *records* consent. `02_PRODUCT_PRINCIPLES` demands more: **purpose limitation** and *"Privacy by Design in every layer"*. The difference between a consent **feature** and a privacy **operating system** is whether consent is a row you write, or a **gate that governs processing**.

Before S0.6, consent was a module. Nothing structurally prevented an engine from processing a data principal's document without a lawful basis — the discipline lived in developers' heads, and would have been silently lost the first time someone forgot.

## Decision

Introduce a **cross-cutting purpose gate** that every engine touching personal data must pass through (INV-4).

**1. `platform.purpose_gate(workspace, subject_ref, purpose, data_class) → verdict`** — a pure, side-effect-free check that resolves, in order:
   1. an **active, unexpired consent** for (subject, purpose) → `basis: consent`;
   2. a **recorded non-consent lawful basis** (`contract` | `legal_obligation` | `policy_exemption`) that the purpose *permits* → `basis: <that>`;
   3. otherwise **deny**.

   It **FAILS CLOSED**: an unknown purpose, a missing basis, or any resolution failure is a **deny**. Never process without a basis.

   D7 interaction: a Class-3 request (server-side processing of Class-1 content) additionally requires the workspace's explicit opt-in. **Consent alone is not sufficient to move E2EE content to the server.**

**2. `public.enforce_purpose(...)`** — the **enforcement point**. It raises on deny, and on allow it writes tamper-evident evidence to `platform.processing_log` (action → purpose → basis → consent) and emits `processing.performed` on the **audit lane**. Refusals emit `processing.denied` — *we can prove we did **not** process*, which is itself compliance evidence.

**3. Lawful bases must be recorded, not asserted.** A caller cannot simply claim "contract basis". `platform.lawful_basis_records` holds the justification, who recorded it, and its validity window — otherwise a non-consent basis would be unfalsifiable. A purpose declares which bases it *may ever* accept (`MARKETING` accepts consent only); recording a basis the purpose forbids is rejected.

**4. Consents are legal artifacts: append-only.** A trigger enforces the frozen §0.4 rule — terminal states (`denied`/`withdrawn`/`expired`) can never be reversed, a consent's workspace/subject/purpose can never be rewritten, and a consent can never be deleted. Withdrawal takes effect **immediately** (the gate denies on the next call).

## Consequences

**Positive.** Purpose limitation becomes structural, not procedural. Evidence for RoPA/DPDP is generated automatically as a by-product of processing rather than reconstructed later. The Reasoning engine's *"consent missing → recommend collecting it"* becomes a real code path. An auditor can prove both what we processed **and what we refused to**.

**Negative / accepted.** Every personal-data code path must now declare a purpose — deliberate friction, and the point of the design. A missing purpose declaration is a hard failure at the gate, not a silent success. The gate adds a lookup to hot paths; it is a single indexed query and is cacheable per (subject, purpose) with event-driven invalidation.

**Deferred.** `policy_exemption` is a recordable basis today, but the Policy Engine (B7) will own exemption *derivation* in its sprint; the gate already consults the record, so B7 slots in without changing the gate.

## Verification

`supabase/tests/platform_s0_6_document_consent.sql` (19 checks) asserts: fail-closed on unknown purpose; deny with no basis; **vaulting and sharing are refused without a lawful basis (INV-4)**; consent grant→allow; a recorded contract basis satisfies the gate; a purpose refuses a basis it does not permit; withdrawal denies immediately; terminal consents cannot be resurrected; evidence is written and is append-only.
