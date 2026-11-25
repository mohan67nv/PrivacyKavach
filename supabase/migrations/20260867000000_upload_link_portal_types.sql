-- ================================================================================
-- Upload link portal types: 'upload' (plain document collection, existing
-- behavior) vs 'onboard' (signature + required-document onboarding).
--
-- Purely additive: defaults preserve the exact current behavior for every
-- existing row (portal_type='upload', requires_signature=false,
-- required_docs='{}'), so no backfill is needed.
-- ================================================================================

ALTER TABLE upload_links
  ADD COLUMN portal_type TEXT NOT NULL DEFAULT 'upload' CHECK (portal_type IN ('onboard', 'upload')),
  ADD COLUMN requires_signature BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN required_docs TEXT[] NOT NULL DEFAULT '{}';

-- Where a signature was captured for an 'onboarding_signature' consent
-- artifact -- the storage key in the same pii-vault bucket the rest of
-- this pipeline already uses, not a public URL.
ALTER TABLE consent_artifacts ADD COLUMN signature_url TEXT;

-- Widen consent_type to add 'onboarding_signature' -- must carry forward
-- every value the sprint-4 SDK migration already added ('sdk_widget'),
-- not just the original five, or the Consent SDK breaks.
ALTER TABLE consent_artifacts DROP CONSTRAINT IF EXISTS consent_artifacts_consent_type_check;
ALTER TABLE consent_artifacts ADD CONSTRAINT consent_artifacts_consent_type_check
  CHECK (consent_type IN (
    'whatsapp_bot', 'kavach_app', 'web_upload_link', 'verbal_recorded',
    'paper_scanned', 'sdk_widget', 'onboarding_signature'
  ));
