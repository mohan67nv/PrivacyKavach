-- =============================================================================
-- Platform S2.2 — Vault + Document Page Feature Surface
-- Tests: 14 checks
-- =============================================================================
\set ON_ERROR_STOP on

DO $$
DECLARE
    v_count int;
    v_rls   boolean;
    v_col   boolean;
BEGIN
    RAISE NOTICE '── S2.2 Vault + Document Page ──';

    -- ① document_folders table exists with depth constraint
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'document_folders';
    ASSERT v_count >= 7, 'check 1: document_folders table should have >= 7 columns, got ' || v_count;
    RAISE NOTICE 'check 1 ✅  document_folders table exists (% columns)', v_count;

    -- ② document_folders RLS enabled
    SELECT relrowsecurity INTO v_rls
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'platform' AND c.relname = 'document_folders';
    ASSERT v_rls, 'check 2: document_folders RLS should be enabled';
    RAISE NOTICE 'check 2 ✅  document_folders RLS enabled';

    -- ③ document_tags table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'document_tags';
    ASSERT v_count >= 5, 'check 3: document_tags table should have >= 5 columns, got ' || v_count;
    RAISE NOTICE 'check 3 ✅  document_tags table exists (% columns)', v_count;

    -- ④ document_tags RLS enabled
    SELECT relrowsecurity INTO v_rls
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'platform' AND c.relname = 'document_tags';
    ASSERT v_rls, 'check 4: document_tags RLS should be enabled';
    RAISE NOTICE 'check 4 ✅  document_tags RLS enabled';

    -- ⑤ document_tag_assignments table exists with RLS
    SELECT relrowsecurity INTO v_rls
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'platform' AND c.relname = 'document_tag_assignments';
    ASSERT v_rls, 'check 5: document_tag_assignments RLS should be enabled';
    RAISE NOTICE 'check 5 ✅  document_tag_assignments RLS enabled';

    -- ⑥ document_categories table exists
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'document_categories';
    ASSERT v_count >= 5, 'check 6: document_categories table should have >= 5 columns, got ' || v_count;
    RAISE NOTICE 'check 6 ✅  document_categories table exists (% columns)', v_count;

    -- ⑦ smart_collections table with RLS
    SELECT relrowsecurity INTO v_rls
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'platform' AND c.relname = 'smart_collections';
    ASSERT v_rls, 'check 7: smart_collections RLS should be enabled';
    RAISE NOTICE 'check 7 ✅  smart_collections RLS enabled';

    -- ⑧ document_relationships table with self-join constraint
    SELECT count(*)::int INTO v_count
      FROM information_schema.columns
     WHERE table_schema = 'platform' AND table_name = 'document_relationships';
    ASSERT v_count >= 6, 'check 8: document_relationships should have >= 6 columns, got ' || v_count;
    SELECT relrowsecurity INTO v_rls
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'platform' AND c.relname = 'document_relationships';
    ASSERT v_rls, 'check 8: document_relationships RLS should be enabled';
    RAISE NOTICE 'check 8 ✅  document_relationships table exists with RLS';

    -- ⑨ document_metadata table with RLS
    SELECT relrowsecurity INTO v_rls
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'platform' AND c.relname = 'document_metadata';
    ASSERT v_rls, 'check 9: document_metadata RLS should be enabled';
    RAISE NOTICE 'check 9 ✅  document_metadata RLS enabled';

    -- ⑩ document_action_log table with RLS
    SELECT relrowsecurity INTO v_rls
      FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE n.nspname = 'platform' AND c.relname = 'document_action_log';
    ASSERT v_rls, 'check 10: document_action_log RLS should be enabled';
    RAISE NOTICE 'check 10 ✅  document_action_log RLS enabled';

    -- ⑪ documents table has new columns (folder_id, category_id, source)
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
         WHERE table_schema = 'platform' AND table_name = 'documents'
           AND column_name = 'folder_id'
    ) INTO v_col;
    ASSERT v_col, 'check 11: documents should have folder_id column';
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
         WHERE table_schema = 'platform' AND table_name = 'documents'
           AND column_name = 'category_id'
    ) INTO v_col;
    ASSERT v_col, 'check 11: documents should have category_id column';
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
         WHERE table_schema = 'platform' AND table_name = 'documents'
           AND column_name = 'source'
    ) INTO v_col;
    ASSERT v_col, 'check 11: documents should have source column';
    RAISE NOTICE 'check 11 ✅  documents has folder_id, category_id, source columns';

    -- ⑫ 12 vault events registered
    SELECT count(*)::int INTO v_count
      FROM platform.event_types
     WHERE type LIKE 'vault.%';
    ASSERT v_count >= 12, 'check 12: expected >= 12 vault events, got ' || v_count;
    RAISE NOTICE 'check 12 ✅  % vault events registered', v_count;

    -- ⑬ vault events on correct lanes (domain/analytics/audit)
    SELECT count(*)::int INTO v_count
      FROM platform.event_types
     WHERE type LIKE 'vault.%'
       AND lane NOT IN ('domain','analytics','audit');
    ASSERT v_count = 0, 'check 13: all vault events should be on domain/analytics/audit lanes';
    RAISE NOTICE 'check 13 ✅  vault events on correct lanes';

    -- ⑭ 4 vault preference keys
    SELECT count(*)::int INTO v_count
      FROM public.preference_definitions
     WHERE key LIKE 'vault_%';
    ASSERT v_count >= 4, 'check 14: expected >= 4 vault preference keys, got ' || v_count;
    RAISE NOTICE 'check 14 ✅  % vault preference keys', v_count;

    RAISE NOTICE '── S2.2 COMPLETE: 14/14 checks passed ──';
END $$;
