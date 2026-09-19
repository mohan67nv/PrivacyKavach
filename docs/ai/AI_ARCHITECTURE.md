# PrivacyKavach AI Design
# 2031 Vision — Rules Engine, Knowledge Engine, Copilot

Date: 2026-07-08  
Core Principle: Rules decide compliance. AI explains. Never reverse this.

---

## AI Architecture Philosophy

```
WRONG: LLM → compliance decision → explanation
RIGHT: Rules Engine → deterministic result → LLM explains the result

The LLM is a translation layer, not a reasoning layer.
If the rules say "you are non-compliant", the LLM explains why in plain language.
If the LLM says "you are compliant" but rules say otherwise, the rules win.
```

---

## Layer Model

```
┌───────────────────────────────────────────────────────────────┐
│                    AI LAYER (Explanation)                      │
│  Plain-language risk explanation                               │
│  Copilot Q&A (grounded in graph + rules)                       │
│  Regulatory interpretation assistance                          │
│  Classification explanation                                     │
└───────────────────────────────────────┬───────────────────────┘
                                        │ consumes outputs of
┌───────────────────────────────────────▼───────────────────────┐
│                   RULES ENGINE (Compliance Decisions)          │
│  Deterministic DPDP compliance rules                           │
│  Evaluates evidence state against obligations                  │
│  Produces violations, passes, and recommendations              │
│  Results are testable, versioned, and auditable                │
└───────────────────────────────────────┬───────────────────────┘
                                        │ reads from
┌───────────────────────────────────────▼───────────────────────┐
│                   KNOWLEDGE ENGINE (Substrate)                 │
│  DPDP obligation catalog                                       │
│  Controls and evidence mappings                                │
│  Knowledge graph projections                                   │
│  Compliance memory (event history)                             │
│  Tenant evidence state                                         │
└───────────────────────────────────────────────────────────────┘
```

---

## Section 1: AI Classification Layer (Build Now)

This is the only AI that should ship before Phase 3.

### Classification Pipeline

```
Image/PDF/Excel Input
  ↓
Preprocessing (image enhancement, binarization)
  ↓
OCR (ML Kit Text Recognition)
  ↓
Regex Rules (Aadhaar pattern, PAN pattern, phone patterns)
  ↓
TFLite Document Classifier (optional, fallback if unavailable)
  ↓
Sensitivity Classifier (personal / sensitive-personal / non-personal)
  ↓
Confidence Score (0.0 - 1.0)
  ↓
Output: { pii_type, confidence, extracted_hints, sensitivity_level }
```

### Classification Taxonomy (Phase 1)

```typescript
type PIICategory =
  // Tier 1: Indian government IDs
  | 'aadhaar'
  | 'pan'
  | 'passport'
  | 'voter_id'
  | 'driving_licence'
  
  // Tier 2: Financial
  | 'bank_statement'
  | 'income_proof'
  | 'financial_document'
  
  // Tier 3: Medical
  | 'medical_report'
  | 'prescription'
  | 'insurance_card'
  
  // Tier 4: Employment/Education
  | 'employee_record'
  | 'student_record'
  | 'certificate'
  
  // Tier 5: Contact/KYC
  | 'kyc_bundle'         // Multiple IDs together
  | 'address_proof'
  | 'contact_information'
  
  // Tier 6: Bulk PII
  | 'bulk_pii_list'      // CSV/Excel with multiple subjects
  
  // Special
  | 'child_data'         // Detected as minor-related
  | 'none';              // No PII detected

type SensitivityLevel = 'sensitive_personal' | 'personal' | 'non_personal';
```

### Confidence Thresholds

| Confidence | Action |
|---|---|
| ≥ 0.85 | Auto-classify and vault |
| 0.65 - 0.84 | Classify with lower certainty, suggest vault |
| 0.45 - 0.64 | Low confidence → manual review queue |
| < 0.45 | Not PII detected → reject/skip |

### AI Explainability

Every classification result includes a brief explanation:

```typescript
{
  pii_type: 'aadhaar',
  confidence: 0.95,
  explanation: "Document contains a 12-digit number matching Aadhaar format, with UIDAI logo pattern detected.",
  sensitivity_level: 'sensitive_personal',
  dpdp_relevant: true
}
```

---

## Section 2: Rules Engine (Build Phase 2)

### Design

```sql
-- Rules are stored, not hardcoded

dpdp_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,           -- 'DPDP-S6-01'
  obligation_id UUID REFERENCES dpdp_obligations(id),
  title text NOT NULL,
  condition_description text,          -- Human-readable
  condition_type text,                 -- 'evidence_missing' | 'consent_missing' | 'retention_exceeded' | 'sla_overdue'
  condition_config JSONB,              -- Parameters for evaluation
  severity text NOT NULL,
  violation_message_template text,     -- "{{count}} documents processed without consent"
  remediation_template text,
  is_active boolean DEFAULT true,
  version int DEFAULT 1
)
```

### Evaluation Engine

```typescript
// Pseudo-code for rules engine

interface RuleResult {
  rule_id: string;
  passed: boolean;
  severity?: string;
  message?: string;
  affected_count?: number;
  remediation?: string;
}

async function evaluateTenant(tenant_id: string): Promise<RuleResult[]> {
  const evidenceState = await getEvidenceState(tenant_id);
  const rules = await getActiveRules();
  
  return rules.map(rule => evaluateRule(rule, evidenceState));
}

function evaluateRule(rule: DPDPRule, state: EvidenceState): RuleResult {
  switch (rule.condition_type) {
    case 'consent_missing':
      const missing = state.pii_items.filter(i =>
        i.consent_status === 'pending' &&
        daysSince(i.created_at) > rule.condition_config.grace_days
      );
      return {
        rule_id: rule.id,
        passed: missing.length === 0,
        affected_count: missing.length,
        message: template(rule.violation_message_template, { count: missing.length }),
        remediation: rule.remediation_template
      };
    
    case 'retention_exceeded':
      const overdue = state.pii_items.filter(i =>
        i.retention_until && new Date(i.retention_until) < new Date() && !i.deleted_at
      );
      return { rule_id: rule.id, passed: overdue.length === 0, ... };
    
    case 'evidence_missing':
      const control = state.controls.find(c => c.id === rule.condition_config.control_id);
      const hasEvidence = state.evidence.some(e =>
        e.control_id === control.id && e.status === 'current'
      );
      return { rule_id: rule.id, passed: hasEvidence, ... };
    
    // ... other condition types
  }
}
```

### Core DPDP Rules to Implement (Phase 2)

| Rule Code | Obligation | What it checks |
|---|---|---|
| DPDP-S4-01 | Section 4: Lawful processing | No processing without lawful purpose defined |
| DPDP-S6-01 | Section 6: Consent | Personal data processed without consent AND age > 24h |
| DPDP-S6-02 | Section 6: Consent | Consent expired and not renewed |
| DPDP-S8-01 | Section 8: Retention | Data retained beyond retention_until |
| DPDP-S8-02 | Section 8: Retention | Retention period not defined for data category |
| DPDP-S11-01 | Section 11: Erasure | Erasure request not fulfilled within 7 days |
| DPDP-S12-01 | Section 12: Grievance | Grievance not resolved within 30 days |
| DPDP-S9-01 | Section 9: Accuracy | Correction request not fulfilled within 7 days |
| DPDP-S17-01 | Section 17: Children | Children's data processed without guardian consent |
| DPDP-VENDOR-01 | Third-party | Vendor processing personal data without signed DPA |

---

## Section 3: Knowledge Graph (Build Phase 3)

The knowledge graph enables the copilot to reason, not just retrieve.

### Graph Query Examples

```sql
-- "Which systems store Aadhaar?"
SELECT DISTINCT kn.label, kn.ref_table
FROM knowledge_nodes kn
JOIN knowledge_edges ke ON ke.from_node_id = kn.id
JOIN knowledge_nodes target ON target.id = ke.to_node_id
WHERE target.properties->>'data_category' = 'aadhaar'
AND ke.relationship = 'STORES'
AND kn.tenant_id = :tenant_id;

-- "Which vendors process personal data?"
SELECT v.name, v.category, pa.data_categories
FROM vendors v
JOIN processing_activities pa ON pa.vendor_id = v.id
WHERE v.tenant_id = :tenant_id
AND array_length(pa.data_categories, 1) > 0;

-- "What evidence is missing for critical obligations?"
SELECT o.code, o.title, cc.title as control
FROM dpdp_obligations o
JOIN compliance_controls cc ON cc.obligation_id = o.id
WHERE o.severity = 'critical'
AND NOT EXISTS (
  SELECT 1 FROM evidence_items e
  WHERE e.control_id = cc.id
  AND e.tenant_id = :tenant_id
  AND e.status = 'current'
);
```

---

## Section 4: AI Copilot (Build Phase 4, after graph and rules exist)

### Architecture

The copilot is NOT a general LLM. It is a grounded compliance assistant.

```
User Query
  ↓
Intent Classification (what type of question is this?)
  ↓
Structured Data Retrieval (rules engine results, graph queries, evidence state)
  ↓
Context Assembly (relevant findings + obligations + evidence + timeline)
  ↓
LLM Prompt (with assembled context, strict system prompt)
  ↓
Response (with citations, confidence, recommended actions)
  ↓
Displayed with source references (not just text)
```

### Copilot Questions to Support

```
Compliance state:
  "Are we compliant today?"
  "What are our critical violations?"
  "Show me all DPDP gaps"

Data intelligence:
  "Which systems store Aadhaar numbers?"
  "Where is customer personal data stored?"
  "Which departments handle sensitive personal data?"

Rights and consent:
  "How many overdue rights requests do we have?"
  "Show me all expired consents"
  "Which data was processed without consent?"

Vendors:
  "Which vendors process personal data?"
  "Which vendors don't have signed DPAs?"
  "What data does Vendor X process?"

Evidence:
  "What evidence is missing for this audit?"
  "Generate an audit summary"
  "Which obligations have no evidence?"

Guidance:
  "Explain Section 6 of DPDP in simple terms"
  "What do I need to do to become DPDP compliant?"
  "What is the penalty for data breach?"
```

### Copilot Safeguards

```
1. No hallucination tolerance
   → All factual claims must cite a source (rule, evidence, event, DB record)
   → If the system cannot find a supporting record, say "I don't have data on this"

2. No legal advice
   → Copilot explains obligations but notes "consult a lawyer for specific situations"

3. No autonomous action
   → Copilot suggests but does not take compliance actions
   → Exception: generating a report or evidence bundle is allowed

4. Confidence disclosure
   → Every answer shows whether it's based on deterministic rules or AI interpretation
   → "Based on your compliance data: ..." vs "Based on DPDP interpretation: ..."

5. Human review for high-stakes
   → Rights fulfillment, legal notices, and breach responses require human confirmation
```

---

## Section 5: AI Build vs Buy Decisions

| Capability | Build | Use | Reasoning |
|---|---|---|---|
| OCR | Use | Google ML Kit | Battle-tested, Indian script support |
| Document classification | Build | — | Domain-specific Indian IDs, proprietary |
| Regex/rules classification | Build | — | Core IP |
| LLM for explanation | Use | OpenAI / Anthropic / Gemini | Not worth training our own LLM |
| Translation | Use | Google Translate API | Cost-effective, high quality |
| PDF generation | Use | Puppeteer/PDFKit | Standard tooling |
| Semantic search | Use | Supabase pgvector | Postgres-native |
| Federated learning | Defer | Flower (existing) | Not needed before Phase 4 |

---

## Section 6: AI Principles for Development

```
1. Every AI decision must be auditable.
   → Store classification result, confidence, model version in pii_inventory.

2. False positives cost trust. False negatives cost compliance.
   → Tune thresholds conservatively. When uncertain, ask the human.

3. AI improves incrementally.
   → Collect review decisions. Build labeled datasets. Retrain regularly.

4. Privacy first in AI.
   → No document images sent to external AI APIs. Classification is on-device or on secure server.
   → LLM copilot queries use only metadata and aggregate state, never raw document content.

5. Model versioning is mandatory.
   → Store ai_model_version in pii_inventory alongside every classification.
   → This allows rollback analysis if a model change degrades accuracy.
```
