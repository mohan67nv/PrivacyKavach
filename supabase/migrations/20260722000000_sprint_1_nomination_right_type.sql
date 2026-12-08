-- Migration: 20260722000000_sprint_1_nomination_right_type.sql
-- Rollback: ALTER TABLE rights_requests DROP CONSTRAINT rights_requests_right_type_check;
--           ALTER TABLE rights_requests ADD CONSTRAINT rights_requests_right_type_check
--             CHECK (right_type IN ('access', 'correction', 'erasure'));
--
-- Extends rights_requests.right_type to allow 'nomination' (DPDP Section 14), so
-- process-nomination can be gated behind the same OTP-verified rights_requests /
-- verification_sessions flow used by access/correction/erasure, instead of being an
-- unauthenticated standalone endpoint.

ALTER TABLE rights_requests DROP CONSTRAINT IF EXISTS rights_requests_right_type_check;

ALTER TABLE rights_requests ADD CONSTRAINT rights_requests_right_type_check
  CHECK (right_type IN ('access', 'correction', 'erasure', 'nomination'));
