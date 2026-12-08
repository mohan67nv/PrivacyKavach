-- =============================================================================
-- Platform S2.3 — Consent Center + Bulk Consent
-- Tests: 14 checks
-- =============================================================================
\set ON_ERROR_STOP on

DO $$
DECLARE
    v_count int;
    v_rls   boolean;
    v_col   boolean;
BEGIN
    RAISE NOTICE '── S2.3 Consent Center + Bulk Consent ──';

    -- ① consent_notices table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'consent_notices';
    ASSERT v_count >= 9, 'check 1: consent_notices should have >= 9 columns, got ' || v_count;
    RAISE NOTICE 'check 1 ✅  consent_notices table exists (% columns)', v_count;

    -- ② consent_notices RLS enabled
    SELECT relrowsecurity INTO v_rls
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'platform' AND c.relname = 'consent_notices';
    ASSERT v_rls, 'check 2: consent_notices RLS should be enabled';
    RAISE NOTICE 'check 2 ✅  consent_notices RLS enabled';

    -- ③ consent_notice_translations table with RLS
    SELECT relrowsecurity INTO v_rls
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'platform' AND c.relname = 'consent_notice_translations';
    ASSERT v_rls, 'check 3: consent_notice_translations RLS should be enabled';
    RAISE NOTICE 'check 3 ✅  consent_notice_translations RLS enabled';

    -- ④ consents table has new columns (capture_channel, notice_id, evidence_hash, renewed_at, renewal_count)
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
         WHERE table_schema = 'platform' AND table_name = 'consents'
           AND column_name = 'capture_channel'
    ) INTO v_col;
    ASSERT v_col, 'check 4: consents should have capture_channel column';
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
         WHERE table_schema = 'platform' AND table_name = 'consents'
           AND column_name = 'notice_id'
    ) INTO v_col;
    ASSERT v_col, 'check 4: consents should have notice_id column';
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
         WHERE table_schema = 'platform' AND table_name = 'consents'
           AND column_name = 'renewal_count'
    ) INTO v_col;
    ASSERT v_col, 'check 4: consents should have renewal_count column';
    RAISE NOTICE 'check 4 ✅  consents has capture_channel, notice_id, renewal_count columns';

    -- ⑤ guardian_verifications table with RLS
    SELECT relrowsecurity INTO v_rls
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'platform' AND c.relname = 'guardian_verifications';
    ASSERT v_rls, 'check 5: guardian_verifications RLS should be enabled';
    RAISE NOTICE 'check 5 ✅  guardian_verifications RLS enabled';

    -- ⑥ bulk_consent_jobs table with RLS
    SELECT relrowsecurity INTO v_rls
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'platform' AND c.relname = 'bulk_consent_jobs';
    ASSERT v_rls, 'check 6: bulk_consent_jobs RLS should be enabled';
    RAISE NOTICE 'check 6 ✅  bulk_consent_jobs RLS enabled';

    -- ⑦ consent_webhooks table with RLS
    SELECT relrowsecurity INTO v_rls
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'platform' AND c.relname = 'consent_webhooks';
    ASSERT v_rls, 'check 7: consent_webhooks RLS should be enabled';
    RAISE NOTICE 'check 7 ✅  consent_webhooks RLS enabled';

    -- ⑧ consent_webhook_log table with RLS
    SELECT relrowsecurity INTO v_rls
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'platform' AND c.relname = 'consent_webhook_log';
    ASSERT v_rls, 'check 8: consent_webhook_log RLS should be enabled';
    RAISE NOTICE 'check 8 ✅  consent_webhook_log RLS enabled';

    -- ⑨ consent_timeline table with RLS
    SELECT relrowsecurity INTO v_rls
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'platform' AND c.relname = 'consent_timeline';
    ASSERT v_rls, 'check 9: consent_timeline RLS should be enabled';
    RAISE NOTICE 'check 9 ✅  consent_timeline RLS enabled';

    -- ⑩ consent_statistics table with RLS
    SELECT relrowsecurity INTO v_rls
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'platform' AND c.relname = 'consent_statistics';
    ASSERT v_rls, 'check 10: consent_statistics RLS should be enabled';
    RAISE NOTICE 'check 10 ✅  consent_statistics RLS enabled';

    -- ⑪ 10 consent center events registered
    SELECT count(*)::int INTO v_count
      FROM platform.event_types
     WHERE type LIKE 'consent.%';
    ASSERT v_count >= 10, 'check 11: expected >= 10 consent.* events, got ' || v_count;
    RAISE NOTICE 'check 11 ✅  % consent events registered', v_count;

    -- ⑫ consent events on correct lanes (domain/audit)
    SELECT count(*)::int INTO v_count
      FROM platform.event_types
     WHERE type LIKE 'consent.%'
       AND lane NOT IN ('domain','audit');
    ASSERT v_count = 0, 'check 12: all consent events should be on domain/audit lanes';
    RAISE NOTICE 'check 12 ✅  consent events on correct lanes';

    -- ⑬ 4 consent preference keys
    SELECT count(*)::int INTO v_count
      FROM public.preference_definitions
     WHERE key LIKE 'consent_%';
    ASSERT v_count >= 4, 'check 13: expected >= 4 consent preference keys, got ' || v_count;
    RAISE NOTICE 'check 13 ✅  % consent preference keys', v_count;

    -- ⑭ event catalog lockstep (≥ 178)
    SELECT count(*)::int INTO v_count
      FROM platform.event_types;
    ASSERT v_count >= 178, 'check 14: expected >= 178 total events for lockstep, got ' || v_count;
    RAISE NOTICE 'check 14 ✅  event catalog lockstep (% events)', v_count;

    RAISE NOTICE '── S2.3 COMPLETE: 14/14 checks passed ──';
END $$;
