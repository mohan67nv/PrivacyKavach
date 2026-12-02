-- Migration: 20260724000000_sprint_1_otp_lockout.sql
-- Rollback: ALTER TABLE otp_sessions DROP COLUMN IF EXISTS attempts;
--
-- Adds brute-force lockout tracking to otp_sessions, matching the pattern already
-- used by verification_sessions (rights_requests OTP flow): 3 attempts, then the
-- session is invalidated and the caller must request a new OTP.

ALTER TABLE otp_sessions ADD COLUMN IF NOT EXISTS attempts INT NOT NULL DEFAULT 0;
