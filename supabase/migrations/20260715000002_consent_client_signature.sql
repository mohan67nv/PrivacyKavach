-- Add client_signature to consent_logs
ALTER TABLE public.consent_logs ADD COLUMN IF NOT EXISTS client_signature VARCHAR(64);
