-- ================================================================================
-- KAVACH DATABASE SCHEMA - MIGRATION 009
-- Storage Schema Update for R2 Vault
-- ================================================================================
-- Description: Adds redaction tracking columns to pii_inventory to support
-- simulated DLP engine and Cloudflare R2 proxy architecture.

ALTER TABLE pii_inventory 
  ADD COLUMN IF NOT EXISTS redacted_s3_key TEXT,
  ADD COLUMN IF NOT EXISTS redaction_status TEXT DEFAULT 'pending' CHECK (redaction_status IN (
    'pending',      -- Waiting for redaction
    'processing',   -- Currently being redacted
    'completed',    -- Successfully redacted
    'failed',       -- Redaction failed
    'skipped'       -- No redaction required (e.g. non-text file)
  ));

COMMENT ON COLUMN pii_inventory.redacted_s3_key IS 'Full S3 URI (Cloudflare R2) of the redacted file version';
COMMENT ON COLUMN pii_inventory.redaction_status IS 'State of the automated DLP redaction pipeline';
