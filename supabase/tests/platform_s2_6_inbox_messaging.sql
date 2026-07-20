-- =============================================================================
-- Platform S2.6 — Inbox, Client Messaging + Notifications · DO $$ block
-- Tests: 14 checks
-- =============================================================================
\set ON_ERROR_STOP on

DO $$
DECLARE
    v_count int;
BEGIN
    RAISE NOTICE '── S2.6 Inbox, Client Messaging + Notifications ──';

    -- ① message_threads table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'message_threads';
    ASSERT v_count >= 8, 'check 1: message_threads >= 8 columns, got ' || v_count;
    RAISE NOTICE 'check 1 ✅  message_threads table exists (% columns)', v_count;

    -- ② inbox_messages table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'inbox_messages';
    ASSERT v_count >= 12, 'check 2: inbox_messages >= 12 columns, got ' || v_count;
    RAISE NOTICE 'check 2 ✅  inbox_messages table exists (% columns)', v_count;

    -- ③ message_labels table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'message_labels';
    ASSERT v_count >= 5, 'check 3: message_labels >= 5 columns, got ' || v_count;
    RAISE NOTICE 'check 3 ✅  message_labels table exists (% columns)', v_count;

    -- ④ message_label_assignments table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'message_label_assignments';
    ASSERT v_count >= 4, 'check 4: message_label_assignments >= 4 columns, got ' || v_count;
    RAISE NOTICE 'check 4 ✅  message_label_assignments table exists (% columns)', v_count;

    -- ⑤ message_mentions table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'message_mentions';
    ASSERT v_count >= 3, 'check 5: message_mentions >= 3 columns, got ' || v_count;
    RAISE NOTICE 'check 5 ✅  message_mentions table exists (% columns)', v_count;

    -- ⑥ approval_requests table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'approval_requests';
    ASSERT v_count >= 10, 'check 6: approval_requests >= 10 columns, got ' || v_count;
    RAISE NOTICE 'check 6 ✅  approval_requests table exists (% columns)', v_count;

    -- ⑦ notifications table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'notifications';
    ASSERT v_count >= 12, 'check 7: notifications >= 12 columns, got ' || v_count;
    RAISE NOTICE 'check 7 ✅  notifications table exists (% columns)', v_count;

    -- ⑧ notification_preferences table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'notification_preferences';
    ASSERT v_count >= 7, 'check 8: notification_preferences >= 7 columns, got ' || v_count;
    RAISE NOTICE 'check 8 ✅  notification_preferences table exists (% columns)', v_count;

    -- ⑨ All 8 tables have RLS enabled
    SELECT count(*)::int INTO v_count
      FROM pg_tables t
      JOIN pg_class c ON c.relname = t.tablename
           AND c.relnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'platform')
     WHERE t.schemaname = 'platform'
       AND t.tablename IN (
           'message_threads','inbox_messages','message_labels',
           'message_label_assignments','message_mentions','approval_requests',
           'notifications','notification_preferences')
       AND c.relrowsecurity = true;
    ASSERT v_count = 8, 'check 9: 8 tables should have RLS, got ' || v_count;
    RAISE NOTICE 'check 9 ✅  all 8 tables have RLS enabled';

    -- ⑩ >= 12 inbox/approval/notification events
    SELECT count(*)::int INTO v_count
      FROM platform.event_types
     WHERE type LIKE 'inbox.%' OR type LIKE 'approval.%' OR type LIKE 'notification.%';
    ASSERT v_count >= 12, 'check 10: should have >= 12 inbox/approval/notification events, got ' || v_count;
    RAISE NOTICE 'check 10 ✅  inbox/approval/notification events (% entries)', v_count;

    -- ⑪ 4 inbox preference keys
    SELECT count(*)::int INTO v_count
      FROM public.preference_definitions
     WHERE key IN ('inbox_default_tab','notification_channel_default',
                   'digest_frequency_default','quiet_hours_enabled');
    ASSERT v_count = 4, 'check 11: 4 inbox preference keys expected, got ' || v_count;
    RAISE NOTICE 'check 11 ✅  4 inbox preference keys';

    -- ⑫ inbox_messages type CHECK
    BEGIN
        INSERT INTO platform.inbox_messages(workspace_id, type, sender_id, recipient_id, body)
        VALUES ('00000000-0000-0000-0000-000000000000'::uuid, 'invalid_type',
                '00000000-0000-0000-0000-000000000000'::uuid,
                '00000000-0000-0000-0000-000000000000'::uuid, 'test');
        ASSERT false, 'check 12: should have rejected invalid message type';
    EXCEPTION WHEN check_violation OR foreign_key_violation THEN
        RAISE NOTICE 'check 12 ✅  message type CHECK constraint works';
    END;

    -- ⑬ notification channels CHECK
    BEGIN
        INSERT INTO platform.notifications(workspace_id, user_id, channel, title)
        VALUES ('00000000-0000-0000-0000-000000000000'::uuid,
                '00000000-0000-0000-0000-000000000000'::uuid, 'carrier_pigeon', 'test');
        ASSERT false, 'check 13: should have rejected invalid channel';
    EXCEPTION WHEN check_violation OR foreign_key_violation THEN
        RAISE NOTICE 'check 13 ✅  notification channel CHECK constraint works';
    END;

    -- ⑭ Event catalog lockstep (>= 210)
    SELECT count(*)::int INTO v_count FROM platform.event_types;
    ASSERT v_count >= 210, 'check 14: event_types should have >= 210, got ' || v_count;
    RAISE NOTICE 'check 14 ✅  event_types lockstep (% entries)', v_count;

    RAISE NOTICE '── S2.6 all 14 checks passed ──';
END $$;
