# ADR-0008: Rules Engine Before LLM Copilot

**Status:** Accepted  
**Decided:** 2026-07-08

## Context

The temptation is to ship an LLM-powered compliance assistant early because it looks impressive. However, without a reliable rules engine and compliance graph, the LLM will hallucinate compliance verdicts.

## Decision

No LLM-facing compliance copilot will be shipped until:

1. The DPDP obligation catalog is complete and active.
2. The rules engine produces reliable, tested violation outputs.
3. The knowledge graph projection is in place.
4. Compliance score calculation is deterministic and tested.

## Why

1. A compliance product that gives incorrect compliance verdicts creates legal liability.
2. LLMs cannot reliably interpret DPDP regulations without grounding in structured data.
3. Rules + graph together provide the context the LLM needs to give accurate answers.
4. Customer trust is more important than impressive demos.

## What This Means

```
AI classification (Phase 1):          ALLOWED — classifying document types is not legal advice
Plain-language risk explanation (P2):  ALLOWED if grounded in rules output
Copilot Q&A (Phase 4):                ALLOWED after graph and rules are production-ready
```

## Consequences

**Positive:** Copilot will be trustworthy when it ships.  
**Negative:** Delayed by approximately 6-9 months compared to shipping LLM immediately.
