# ADR-0045: CA Firm Console

## Status
Accepted

## Context
Chartered Accountant (CA) firms manage multiple clients with tax filing deadlines, compliance obligations, and sensitive financial documents. The CA Console provides a dedicated workspace template with client management, staff role-based assignments, reusable approval workflows, statutory deadline tracking, and private vault boundaries that ensure one client's data never leaks to another.

## Decision
- **Client lifecycle**: 5 statuses (onboarding → active → suspended/offboarded/archived)
- **Staff roles**: 6 roles (partner/manager/senior_associate/associate/intern/admin) — partners and managers can approve
- **Tax categories**: 12 Indian compliance types (ITR, GST, TDS, Audit, ROC, Advisory, Other)
- **Assignments**: link staff to client work with 6 statuses and 4 priorities; due-date tracking with overdue detection
- **Deadlines**: statutory and internal deadlines with 6 statuses; linked to affected clients and assignments
- **Reusable approvals**: 6 template types (document_share/filing/fee/onboarding/export/extension) with role-gated approval and auto-expiry
- **Vault boundaries**: 3 types (client_private/firm_shared/staff_workspace) with explicit staff access lists and encryption key fingerprints — enforced at RLS level

## Consequences
- 7 new tables, 14 events, 4 preferences, 14 RPC endpoints
- RLS policies scope all data to workspace_id
- Vault boundary UNIQUE constraint ensures one boundary config per client
- Foundation for S4.2+ collaboration features
