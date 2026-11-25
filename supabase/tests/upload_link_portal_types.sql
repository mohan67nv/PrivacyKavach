-- =============================================================================
-- upload_links portal_type / consent_artifacts.signature_url · SQL acceptance tests
-- =============================================================================

-- 1. portal_type column exists with correct default
DO $$ BEGIN ASSERT (SELECT column_default FROM information_schema.columns WHERE table_schema='public' AND table_name='upload_links' AND column_name='portal_type') = '''upload''::text', 'upload_links.portal_type must default to upload'; END $$;

-- 2. requires_signature column exists with correct default
DO $$ BEGIN ASSERT (SELECT column_default FROM information_schema.columns WHERE table_schema='public' AND table_name='upload_links' AND column_name='requires_signature') = 'false', 'upload_links.requires_signature must default to false'; END $$;

-- 3. required_docs column exists with correct default
DO $$ BEGIN ASSERT (SELECT column_default FROM information_schema.columns WHERE table_schema='public' AND table_name='upload_links' AND column_name='required_docs') = '''{}''::text[]', 'upload_links.required_docs must default to empty array'; END $$;

-- 4. portal_type CHECK exists on upload_links
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.check_constraints cc JOIN information_schema.constraint_column_usage ccu ON cc.constraint_name=ccu.constraint_name WHERE ccu.table_schema='public' AND ccu.table_name='upload_links' AND ccu.column_name='portal_type')), 'upload_links.portal_type CHECK must exist'; END $$;

-- 5. portal_type CHECK rejects a value outside ('onboard','upload')
DO $$ BEGIN
  BEGIN
    INSERT INTO upload_links (link_code, full_url, created_by, tenant_id, client_name, client_phone, purpose_code, expires_at, consent_text, portal_type)
    VALUES ('test-bad-portal-type', 'https://example.com/x', (SELECT id FROM profiles LIMIT 1), (SELECT id FROM tenants LIMIT 1), 'x', '+910000000000', 'X', now() + interval '1 day', 'x', 'bogus');
    ASSERT false, 'portal_type CHECK should have rejected a bogus value';
  EXCEPTION WHEN check_violation THEN
    NULL; -- expected
  END;
END $$;

-- 6. signature_url column exists on consent_artifacts
DO $$ BEGIN ASSERT (SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='consent_artifacts' AND column_name='signature_url')), 'consent_artifacts.signature_url must exist'; END $$;

-- 7. consent_type CHECK still accepts the pre-existing 'sdk_widget' value (not regressed)
DO $$ BEGIN
  ASSERT (SELECT pg_get_constraintdef(oid) FROM pg_constraint WHERE conname = 'consent_artifacts_consent_type_check') LIKE '%sdk_widget%', 'consent_type CHECK must still allow sdk_widget';
END $$;

-- 8. consent_type CHECK now accepts 'onboarding_signature'
DO $$ BEGIN
  ASSERT (SELECT pg_get_constraintdef(oid) FROM pg_constraint WHERE conname = 'consent_artifacts_consent_type_check') LIKE '%onboarding_signature%', 'consent_type CHECK must allow onboarding_signature';
END $$;
