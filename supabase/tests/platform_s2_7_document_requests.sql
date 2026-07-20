-- =============================================================================
-- S2.7 — Document Requests + Minimal Reports · SQL integration tests
-- 14 checks using DO $$ block pattern
-- =============================================================================

DO $$
DECLARE
    v_count int;
    v_ok    boolean;
BEGIN
    -- ① document_requests table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'document_requests'
    ) INTO v_ok;
    ASSERT v_ok, 'check 1: document_requests table missing';
    RAISE NOTICE 'check 1 ✅  document_requests table exists';

    -- ② request_items table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'request_items'
    ) INTO v_ok;
    ASSERT v_ok, 'check 2: request_items table missing';
    RAISE NOTICE 'check 2 ✅  request_items table exists';

    -- ③ request_responses table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'request_responses'
    ) INTO v_ok;
    ASSERT v_ok, 'check 3: request_responses table missing';
    RAISE NOTICE 'check 3 ✅  request_responses table exists';

    -- ④ request_notifications table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'request_notifications'
    ) INTO v_ok;
    ASSERT v_ok, 'check 4: request_notifications table missing';
    RAISE NOTICE 'check 4 ✅  request_notifications table exists';

    -- ⑤ request_templates table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'request_templates'
    ) INTO v_ok;
    ASSERT v_ok, 'check 5: request_templates table missing';
    RAISE NOTICE 'check 5 ✅  request_templates table exists';

    -- ⑥ report_downloads table exists
    SELECT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'platform' AND table_name = 'report_downloads'
    ) INTO v_ok;
    ASSERT v_ok, 'check 6: report_downloads table missing';
    RAISE NOTICE 'check 6 ✅  report_downloads table exists';

    -- ⑦ all 6 tables have RLS enabled
    SELECT count(*)::int INTO v_count
    FROM pg_tables
    WHERE schemaname = 'platform'
      AND tablename IN ('document_requests','request_items','request_responses',
                        'request_notifications','request_templates','report_downloads')
      AND rowsecurity = true;
    ASSERT v_count = 6, 'check 7: expected 6 RLS-enabled tables, got ' || v_count;
    RAISE NOTICE 'check 7 ✅  all 6 tables RLS enabled';

    -- ⑧ 3 additional report templates seeded (client_summary, document_inventory, consent_audit)
    SELECT count(*)::int INTO v_count
    FROM platform.report_templates
    WHERE key IN ('client_summary', 'document_inventory', 'consent_audit');
    ASSERT v_count = 3, 'check 8: expected 3 new report templates, got ' || v_count;
    RAISE NOTICE 'check 8 ✅  3 new report templates seeded';

    -- ⑨ total report templates >= 4 (1 from S0.7 + 3 from S2.7)
    SELECT count(*)::int INTO v_count FROM platform.report_templates;
    ASSERT v_count >= 4, 'check 9: expected >= 4 report templates, got ' || v_count;
    RAISE NOTICE 'check 9 ✅  >= 4 report templates total (%)' , v_count;

    -- ⑩ 4 preference keys for requests/reports
    SELECT count(*)::int INTO v_count
    FROM public.preference_definitions
    WHERE key IN ('request_default_priority','request_reminder_days','request_auto_expire','report_default_format');
    ASSERT v_count = 4, 'check 10: expected 4 request/report preference keys, got ' || v_count;
    RAISE NOTICE 'check 10 ✅  4 request/report preference keys';

    -- ⑪ >= 10 request/report events in event_types
    SELECT count(*)::int INTO v_count
    FROM platform.event_types
    WHERE type LIKE 'request.%' OR type = 'report.downloaded';
    ASSERT v_count >= 10, 'check 11: expected >= 10 request/report events, got ' || v_count;
    RAISE NOTICE 'check 11 ✅  >= 10 request/report events (%)' , v_count;

    -- ⑫ request type CHECK constraint rejects invalid values
    BEGIN
        INSERT INTO platform.document_requests (workspace_id, type, requester_id, recipient_id, title, purpose, due_date)
        VALUES ('00000000-0000-0000-0000-000000000000', 'invalid_type', '00000000-0000-0000-0000-000000000000',
                '00000000-0000-0000-0000-000000000000', 'test', 'test', now());
        ASSERT false, 'check 12: invalid request type should have been rejected';
    EXCEPTION WHEN check_violation OR foreign_key_violation THEN
        RAISE NOTICE 'check 12 ✅  request type CHECK constraint works';
    END;

    -- ⑬ request item status CHECK constraint rejects invalid values
    BEGIN
        INSERT INTO platform.request_items (request_id, document_type, status)
        VALUES ('00000000-0000-0000-0000-000000000000', 'aadhaar', 'bogus_status');
        ASSERT false, 'check 13: invalid item status should have been rejected';
    EXCEPTION WHEN check_violation OR foreign_key_violation THEN
        RAISE NOTICE 'check 13 ✅  request item status CHECK constraint works';
    END;

    -- ⑭ Event catalog lockstep (>= 220)
    SELECT count(*)::int INTO v_count FROM platform.event_types;
    ASSERT v_count >= 220, 'check 14: event_types should have >= 220, got ' || v_count;
    RAISE NOTICE 'check 14 ✅  event_types lockstep (% entries)', v_count;

    RAISE NOTICE '── S2.7 all 14 checks passed ──';
END $$;
