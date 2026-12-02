# ADR-0048: Compliance Center

## Status
Accepted

## Context
DPDP Act requires grievance redressal within statutory timelines, mandatory breach notification within 72 hours, Record of Processing Activities (RoPA), and verifiable consent mechanisms including guardian consent for minors and WhatsApp-based consent for accessibility. The platform needs to track all statutory obligations with ticking timers and surface breaches before they happen.

## Decision
- **Grievance pipeline**: 6 statuses with 48h acknowledgement and 30d resolution statutory timers
- **Breach workflow**: 7-stage pipeline (detected→assessing→contained→notifying→notified→remediated→closed) with 4 severity levels and 72h notification timer
- **RoPA**: 6 categories (collection/storage/processing/sharing/deletion/cross_border) with periodic review enforcement
- **Privacy policy lifecycle**: 5 statuses (draft→under_review→approved→published→archived) with versioning and content hashing
- **Consent templates**: 6 channels including WhatsApp and guardian consent, 8 languages for multilingual support
- **Statutory timers**: 6 timer types with automatic breach detection

## Consequences
- 6 new tables, 16 events, 4 preferences, 14 RPC endpoints
- Statutory timers provide proactive compliance monitoring
- WhatsApp + guardian channels enable accessible consent collection
- 8 Indian languages for multilingual template support
- Breach notification workflow satisfies DPDP 72-hour requirement
