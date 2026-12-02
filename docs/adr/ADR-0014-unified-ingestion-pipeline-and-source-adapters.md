# ADR-0014: Unified Ingestion Pipeline and Source Adapters

**Status:** Accepted — implemented in Sprint S0.9
**Decided:** 2026-07-12
**Engine:** A3 Unified Ingestion (Foundation, P0) · Frozen spec: `PLATFORM_FOUNDATION_ARCHITECTURE.md` §A3
**Depends on:** ADR-0013 (events) · ADR-0016 (purpose gate) · ADR-0017 (document lifecycle) · ADR-0019 (keys)

## Context

The product describes three ways content enters Surety — the **Scanner** (camera/gallery/file), **Discovery** (on-device agent), and **Connectors** (Gmail, Drive, …) — and the design docs treat them as three features. They are not. They share the *same* downstream: dedup → OCR → classify → PII → confidence → recommendation → approval → vault.

Building them as three pipelines would mean:
- classification, confidence, approval UX and event emission implemented **three times**, drifting apart;
- **cross-source deduplication would be impossible** — the same PAN found in the photo gallery *and* in a Gmail attachment would become two documents, because neither pipeline can see the other;
- each new connector would be new plumbing rather than a new plug.

## Decision

**One pipeline. Many source adapters.**

```
adapter → normalize → DEDUP → process → recommend
                                            │
                                   APPROVAL GATE (human)
                                            │
                                     vault_document (A6)
```

**1. A source-adapter registry (`platform.source_adapters`) makes the D2 maturity map data, not code.** Every adapter carries its own maturity:

| Adapter | Maturity |
|---|---|
| camera · gallery · file · web_upload · gdrive | **READY** |
| gmail | **BETA** |
| onedrive · dropbox · sharepoint · outlook | **PREVIEW** (Labs) |
| desktop_agent · browser_extension · onprem_relay | **EARLY_ACCESS** |

> **The pipeline is always READY; the adapters carry the maturity.** A PREVIEW connector is a preview *adapter*, not a shaky pipeline.

**EARLY_ACCESS adapters cannot ingest.** Per D2 they are *waitlist cards, not shippable software*, and `assert_adapter_usable` refuses them. This makes the D0 maturity honesty structurally enforceable rather than a marketing promise.

**2. Cross-source dedup is a first-class stage.** `platform.dedup_index` is keyed on `(workspace_id, content_hash)` across **all** adapters. The same content arriving later from a *different* source collapses onto the existing document. This is the single property that could not exist without unification.

**3. Vaulting is approval-gated — never automatic.** The pipeline **recommends** (`protect` / `review` / `ignore`); a human **decides**. High confidence recommends `protect` but vaults nothing; low confidence recommends `review`. The pipeline **never blind-deletes**. This is the frozen rule from D8 and the scan-workflow doc: *confidence alone never acts.*

**4. The approval path inherits every upstream guarantee.** `decide_ingestion_item('protect')` hands off to `vault_document` (A6), which is **purpose-gated (INV-4)** and **requires an S0.5 subject key**. INV-4 is therefore *not bypassable via the pipeline* — a fact asserted by test, not assumed.

**5. The pipeline never sees plaintext.** The client encrypts before submitting: items carry the **hash of the ciphertext**, the R2 object key, and the **wrapped** document key. Connector credentials are stored **wrapped** too.

**6. Intelligence stages are pluggable.** In S0.9 `classification`/`confidence` arrive from the (on-device) adapter. The AI Gateway (B6) becomes their producer in its sprint **without changing this contract** — the stage boundary already exists.

## Consequences

**Positive.** Adding connector #21 is a **new adapter row**, not new plumbing — the answer to the "this integration is missing" fear. Cross-source dedup works. Maturity is enforced, not promised. One approval UX, one event stream, one set of guarantees for every source.

**Negative / accepted.** A single pipeline is a single point of change: a regression in a shared stage affects all sources — mitigated by the stage boundaries and the contract suite. Content-hash dedup catches byte-identical content only; perceptual/near-duplicate detection is a later stage (the column and the stage boundary exist).

## Verification

`supabase/tests/platform_s0_9_ingestion.sql` (10 checks): adapters carry D2 maturity; **EARLY_ACCESS adapters cannot ingest**; high confidence recommends but **vaults nothing** (approval-gated); low confidence recommends review; approval hands off to A6 with the key bound; **cross-source dedup collapses camera + Gmail to one document**; an ignored duplicate creates no second document; an item cannot be decided twice; **INV-4 is not bypassable via the pipeline**; connectors store wrapped credentials and sync is evented.

`supabase/tests/platform_m0_thin_slice.sql` — the **M0 exit gate**: tenancy → keys → consent → ingestion → document → events → erasure → **surviving audit**, as one causal chain.
