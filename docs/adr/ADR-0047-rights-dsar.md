# ADR-0047: Rights + Complete DSAR

## Status
Accepted

## Context
DPDP Act 2023 requires data fiduciaries to process Data Subject Access Requests within statutory timelines. The platform must support the complete lifecycle from intake through certificate issuance, with identity verification gates, legal holds that explain why erasure cannot proceed, exemption documentation, and erasure propagation that reaches every projection of the subject's data (search index, knowledge graph, AI training, reports, connectors, device cache, vault, backups).

## Decision
- **Full DSAR pipeline**: 11 stages (intake → identity_verification → locate → review → package → export → delete → reject → respond → certificate → closed)
- **Request types**: 7 per GDPR/DPDP (access/rectification/erasure/portability/restriction/objection/withdrawal)
- **Identity verification**: 5 methods (email_otp/phone_otp/government_id/knowledge_based/in_person) — gate blocks pipeline until verified
- **Legal holds**: 5 reasons (litigation/regulatory_investigation/audit_requirement/tax_retention/contractual_obligation) — holds pause erasure and explain WHY to the subject
- **Exemptions**: 6 types with mandatory explanation — rejection path with audit trail
- **Erasure propagation**: 8 targets covering all data projections, each tracked independently with held/failed states
- **Certificates**: signed completion proof with stage audit, erasure target list, and propagation status
- **Statutory deadline tracking**: automatic deadline_approaching events

## Consequences
- 4 new tables, 16 events, 4 preferences, 14 RPC endpoints
- Erasure propagation ensures no orphaned data across subsystems
- Legal hold + exemption provide defensible rejection with audit evidence
- Certificate issuance creates non-repudiable proof of compliance
- Timeline tracking enables statutory deadline monitoring
