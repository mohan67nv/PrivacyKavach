-- OTP Sessions table for 2Factor.in OTP verification
-- This stores temporary session IDs from 2Factor for OTP verification

CREATE TABLE IF NOT EXISTS otp_sessions (
    phone TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL
);

-- Index for cleanup of expired sessions
CREATE INDEX IF NOT EXISTS idx_otp_sessions_expires ON otp_sessions(expires_at);

-- Auto-cleanup expired sessions (run periodically)
CREATE OR REPLACE FUNCTION cleanup_expired_otp_sessions()
RETURNS void AS $$
BEGIN
    DELETE FROM otp_sessions WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- RLS policies
ALTER TABLE otp_sessions ENABLE ROW LEVEL SECURITY;

-- Only service role can access this table (Edge Functions)
CREATE POLICY "Service role only" ON otp_sessions
    FOR ALL
    USING (auth.role() = 'service_role');

COMMENT ON TABLE otp_sessions IS 'Temporary storage for 2Factor OTP session IDs';
