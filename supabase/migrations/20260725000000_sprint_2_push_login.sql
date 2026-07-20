-- Migration: 20260725000000_sprint_2_push_login.sql
-- Rollback: ALTER TABLE authenticator_sessions DROP COLUMN IF EXISTS display_code,
--             DROP COLUMN IF EXISTS matched_code, DROP COLUMN IF EXISTS redeem_token_hash,
--             DROP COLUMN IF EXISTS redeem_token_expires_at, DROP COLUMN IF EXISTS redeemed_at;
--           ALTER TABLE profiles DROP COLUMN IF EXISTS fcm_token_updated_at;
--
-- Consolidates push-login onto the single, already-correct authenticator_sessions
-- schema from migration 010 (the one the mobile app's authenticator_service.dart
-- already uses), replacing the separate, inconsistent push-auth-challenge function's
-- assumptions. Adds:
--
-- 1. Number-matching anti-phishing fields: display_code is generated server-side at
--    challenge creation and shown on the requesting browser; the mobile app must
--    submit matched_code back on approval, and the server rejects a mismatch. This
--    is the actual security property (see PROJECT chat: Sprint 2 push-login design)
--    -- a blind "tap Approve" push is vulnerable to MFA-bombing, this isn't.
-- 2. redeem_token_hash / redeem_token_expires_at / redeemed_at: replaces the old
--    access_token columns (which stored a random string with no relationship to a
--    real Supabase session -- approving a challenge could never actually complete a
--    login). The redeem token is a real, single-use Supabase magic-link token_hash,
--    minted via admin.generateLink() only after approval + display-code match are
--    both confirmed, following the same pattern already shipped for OTP login.
--    access_token/access_token_expires_at are left in place but unused going
--    forward -- not dropped, to avoid a destructive change.

ALTER TABLE authenticator_sessions ADD COLUMN IF NOT EXISTS display_code TEXT;
ALTER TABLE authenticator_sessions ADD COLUMN IF NOT EXISTS matched_code TEXT;
ALTER TABLE authenticator_sessions ADD COLUMN IF NOT EXISTS redeem_token_hash TEXT;
ALTER TABLE authenticator_sessions ADD COLUMN IF NOT EXISTS redeem_token_expires_at TIMESTAMPTZ;
ALTER TABLE authenticator_sessions ADD COLUMN IF NOT EXISTS redeemed_at TIMESTAMPTZ;

-- Denied for the wrong reason (display code mismatch) should be distinguishable
-- from a genuine user-initiated deny, for anomaly detection / audit purposes.
ALTER TABLE authenticator_sessions DROP CONSTRAINT IF EXISTS authenticator_sessions_status_check;
ALTER TABLE authenticator_sessions ADD CONSTRAINT authenticator_sessions_status_check
  CHECK (status IN ('pending', 'approved', 'denied', 'expired', 'cancelled', 'mismatched'));

-- Referenced by push_auth_handler.dart's FCM token refresh, but never existed --
-- that UPDATE would have failed at the database level the first time it ran.
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS fcm_token_updated_at TIMESTAMPTZ;
