-- Migration: 20260726000000_sprint_3_dpdp_rules_legal_review.sql
-- Sprint 3 Story 4: track whether each compliance rule has been reviewed by
-- qualified legal counsel. The review itself happens outside engineering;
-- this just makes the review status queryable instead of living in
-- someone's memory.

ALTER TABLE public.dpdp_rules
    ADD COLUMN IF NOT EXISTS legal_reviewed_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS reviewed_by UUID REFERENCES public.profiles(id);
