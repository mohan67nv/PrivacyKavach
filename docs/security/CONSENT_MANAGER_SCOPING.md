# Consent Manager (DPDP §6(7)) Registration — Scoping Note

Sprint 9 Story 5. "Research what DPDP S6(7) Consent Manager registration
would require of the current consent architecture; produce a scoping
note (no registration filed yet)." This is research and analysis, not an
implementation — nothing in this note should be built without an
explicit founder decision, for reasons this note itself explains.

## What a Consent Manager legally is

DPDP Act 2023, §2(g): a Consent Manager is *"a person registered with
the Board, who acts as a single point of contact to enable a Data
Principal to give, manage, review and withdraw her consent through an
accessible, transparent and interoperable platform."*

§6(7)-(8): registration is with the Data Protection Board, subject to
technical/operational/financial conditions to be specified by
regulations; a registered Consent Manager is **accountable to the Data
Principal** and must act on her behalf.

Two things fall directly out of this definition that matter more than
any implementation detail:

1. **A Consent Manager serves the Data Principal, not the Data
   Fiduciary.** PrivacyKavach's current product and business model is
   the reverse: tenants (Data Fiduciaries — schools, clinics, CA firms)
   pay PrivacyKavach to help *them* collect and manage consent from
   *their* customers/patients/students. A CM's statutory duty of care
   runs the other direction. This isn't a configuration difference, it's
   a different relationship to the money.
2. **A Consent Manager is interoperable across Data Fiduciaries, by
   definition.** The whole point of a CM is to give a Data Principal one
   place to see and manage consent they've given to *multiple, unrelated
   businesses* — not just the one business that happens to use
   PrivacyKavach.

## Where PrivacyKavach's current architecture stands relative to this

Confirmed by direct review of the real schema and consent flows (Sprint
8 work, `consent_logs`/`consent_artifacts`/the Consent SDK):

| CM requirement | Current PrivacyKavach architecture | Gap |
|---|---|---|
| Data Principal has one identity/view across multiple Data Fiduciaries | `consent_logs`/`consent_artifacts` are `tenant_id`-scoped, and RLS enforces strict tenant isolation as a *security feature* (extensively verified and hardened this sprint). A Data Principal's consent to Business A and Business B are stored as unrelated rows in unrelated tenants' data, with no linking identity. | Fundamental. The exact isolation model that makes PrivacyKavach secure *for Data Fiduciaries* is the opposite of what a CM needs for Data Principals. |
| Data Principal can independently give/withdraw consent through the CM's own interface, not the Fiduciary's | The Consent SDK widget (`kavach-consent.js`) is embedded *on the Data Fiduciary's own website*, branded to that business, authenticated with that business's API key. There is no PrivacyKavach-branded, fiduciary-independent consent dashboard a Data Principal can log into on their own. | Would need an entirely new, Data-Principal-facing product surface — not an extension of the existing dashboard (which is Data-Fiduciary-facing throughout). |
| Interoperability protocol (so other CMs/Fiduciaries can exchange consent records) | None. No published API/protocol for a *third party* CM or Fiduciary system to query or register consent through PrivacyKavach. | The Consent SDK is the closest existing analog but is scoped to "one Fiduciary embeds PrivacyKavach," not "any Fiduciary can interoperate with PrivacyKavach as a neutral CM." |
| Financial/operational soundness conditions | Not yet specified in final form by Board regulations as of this note (the technical/operational/financial conditions in §6(7) are delegated to regulations, which have been evolving via draft DPDP Rules public consultation) — a moving regulatory target, not something to build against today. | Regulatory monitoring, not an engineering task. |
| Immutable, auditable consent ledger | **Already real and strong.** The hash-chained `consent_logs` design (hardened significantly in Sprint 8: fixed a real multi-row hash-collision bug and a silently-failing audit trigger) is architecturally the right *shape* of primitive a CM would need — tamper-evident, sequential, per-principal consent history. | This is the one piece of existing infrastructure that's a genuine head start, not a gap. |

## The business-model tension, stated plainly

Becoming a registered Consent Manager would mean PrivacyKavach's legal
duty of care shifts toward the Data Principals of *every* Fiduciary that
integrates with it — including, potentially, Fiduciaries who are not
PrivacyKavach's own paying tenants. That's a fundamentally different
company than "compliance SaaS sold to Data Fiduciaries." It's not
impossible to be both (a Fiduciary-serving compliance product *and* a
registered CM are not mutually exclusive as separate offerings), but it
is a strategic decision with real legal-structuring implications
(possibly a separate registered entity, separate terms of service,
separate liability model), not a feature to ship inside the existing
product.

## Recommendation

1. **Do not build toward CM registration as an engineering task right
   now.** The architectural gap (tenant-isolated by design vs.
   principal-unified by requirement) is large enough that any code
   written before a firm founder/legal decision is likely to be
   discarded or need a fundamental redesign, not incrementally extended.
2. **Do treat the existing hash-chained consent ledger as a real,
   reusable asset** if a CM decision is made later — it's the one piece
   of this analysis that's already the right shape.
3. **Track DPDP Rules finalization** (the technical/operational/
   financial conditions under §6(7) are still being specified via
   regulation) as an explicit calendar item — the actual registration
   requirements aren't fully knowable yet, so re-visiting this note
   after the Rules are finalized is more useful than guessing now.
4. **If pursued, treat it as a distinct product/legal workstream**, not
   a sprint story inside the existing roadmap — likely requiring outside
   counsel review given the accountability-to-Data-Principal structure
   described above.

## Status

**Scoping only, as instructed.** No registration filed, no CM-specific
code written. This note exists so a future "should we become a Consent
Manager" conversation starts from real architectural and legal analysis
instead of from zero.
