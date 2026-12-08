-- V1 Launch Readiness Phase 4 Story 4.2: fix a real, previously-unknown
-- bug found while building the DPDP Readiness Assessment -- 20260716000000
-- _sprint_10_dpdp_rules.sql's obligation_id backfill UPDATE matched zero
-- rows for all 10 seeded dpdp_rules, because the obligation codes it
-- referenced ('DPDP-8-RETENTION', 'DPDP-11-ERASURE', 'DPDP-12-GRIEVANCE',
-- 'DPDP-17-CHILDREN') don't match any real dpdp_obligations.code value
-- (the actual seeded codes, from 20260711000000_sprint_6_evidence_seeds.sql,
-- all have an 'S' before the section number and different suffixes:
-- 'DPDP-S8-DATA-FIDUCIARY', 'DPDP-S11-ERASURE', 'DPDP-S12-GRIEVANCE',
-- 'DPDP-S9-CHILD-DATA'). Confirmed live against the deployed project
-- (wdfcnjhvfhabxewsnwvs): `SELECT code, obligation_id FROM dpdp_rules`
-- showed obligation_id NULL for all 10 rows.
--
-- Mapped every rule to its obligation by what the rule's condition_type
-- actually checks, not by the rule's own code suffix -- two rule codes
-- (DPDP-S9-01, DPDP-S17-01) were themselves seeded with a section number
-- that doesn't match their real subject matter (DPDP-S9-01 checks
-- correction-request SLA, which is a Section 11 rights matter, not
-- Section 9 children's data; DPDP-S17-01 checks children's-consent
-- missing, which is Section 9, not Section 17 exemptions) -- left those
-- rule codes as-is (renaming them is a separate, larger concern with its
-- own blast radius) and mapped by real meaning instead.
UPDATE public.dpdp_rules r
SET obligation_id = o.id
FROM public.dpdp_obligations o
WHERE (r.code = 'DPDP-S4-01' AND o.code = 'DPDP-S4-LAWFUL-PROCESSING')
   OR (r.code = 'DPDP-S6-01' AND o.code = 'DPDP-S6-CONSENT')
   OR (r.code = 'DPDP-S6-02' AND o.code = 'DPDP-S6-CONSENT')
   OR (r.code = 'DPDP-S8-01' AND o.code = 'DPDP-S8-DATA-FIDUCIARY')
   OR (r.code = 'DPDP-S8-02' AND o.code = 'DPDP-S8-DATA-FIDUCIARY')
   OR (r.code = 'DPDP-S11-01' AND o.code = 'DPDP-S11-ERASURE')
   OR (r.code = 'DPDP-S12-01' AND o.code = 'DPDP-S12-GRIEVANCE')
   OR (r.code = 'DPDP-S9-01' AND o.code = 'DPDP-S11-RIGHTS')
   OR (r.code = 'DPDP-S17-01' AND o.code = 'DPDP-S9-CHILD-DATA')
   OR (r.code = 'DPDP-VENDOR-01' AND o.code = 'DPDP-S8-DATA-FIDUCIARY');
