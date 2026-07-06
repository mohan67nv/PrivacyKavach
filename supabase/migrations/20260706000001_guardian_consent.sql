-- ============================================================
-- Sprint 8: Children's Data Handling (DPDP Act §17)
-- ============================================================

-- Add minor flag to PII inventory
ALTER TABLE public.pii_inventory
    ADD COLUMN IF NOT EXISTS is_minor BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS guardian_phone TEXT;

-- Add guardian phone to consent logs
ALTER TABLE public.consent_logs
    ADD COLUMN IF NOT EXISTS guardian_phone TEXT,
    ADD COLUMN IF NOT EXISTS is_guardian_consent BOOLEAN NOT NULL DEFAULT false;

-- Comment for audit trail
COMMENT ON COLUMN public.pii_inventory.is_minor IS 'DPDP Act §17: Marks data principal as a minor requiring parental/guardian consent';
COMMENT ON COLUMN public.pii_inventory.guardian_phone IS 'WhatsApp number of parent/guardian for minor consent flow';
COMMENT ON COLUMN public.consent_logs.guardian_phone IS 'Guardian phone used if consent was collected from guardian instead of principal';
COMMENT ON COLUMN public.consent_logs.is_guardian_consent IS 'True when consent was obtained from a guardian under DPDP Act §17';
