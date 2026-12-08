-- =============================================================================
-- Platform S5.3 — Templates + Themes · SQL tests (14 DO/ASSERT blocks)
-- =============================================================================

-- 1. template_contracts table exists with correct columns
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM information_schema.tables
          WHERE table_schema = 'platform' AND table_name = 'template_contracts') = 1,
         'template_contracts table must exist';
END $$;

-- 2. seed_packs table exists
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM information_schema.tables
          WHERE table_schema = 'platform' AND table_name = 'seed_packs') = 1,
         'seed_packs table must exist';
END $$;

-- 3. terminology_entries table exists
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM information_schema.tables
          WHERE table_schema = 'platform' AND table_name = 'terminology_entries') = 1,
         'terminology_entries table must exist';
END $$;

-- 4. theme_maturity_registry table exists
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM information_schema.tables
          WHERE table_schema = 'platform' AND table_name = 'theme_maturity_registry') = 1,
         'theme_maturity_registry table must exist';
END $$;

-- 5. cobrand_configs table exists
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM information_schema.tables
          WHERE table_schema = 'platform' AND table_name = 'cobrand_configs') = 1,
         'cobrand_configs table must exist';
END $$;

-- 6. RLS enabled on all 5 tables
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM pg_tables
          WHERE schemaname = 'platform'
            AND tablename IN ('template_contracts','seed_packs','terminology_entries','theme_maturity_registry','cobrand_configs')
            AND rowsecurity = true) = 5,
         'All 5 tables must have RLS enabled';
END $$;

-- 7. 4 preference definitions inserted
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM public.preference_definitions
          WHERE key IN ('templates_auto_apply_seed','templates_show_limitations','themes_allow_cobranding','themes_enforce_contrast_aa')) = 4,
         'All 4 template/theme preferences must exist';
END $$;

-- 8. 14 event types inserted
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM platform.event_types
          WHERE type LIKE 'template.%' OR type LIKE 'theme.%') >= 14,
         'At least 14 template/theme events must exist';
END $$;

-- 9. theme_maturity_registry has 9 seeded entries
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM platform.theme_maturity_registry) = 9,
         'theme_maturity_registry must have 9 entries';
END $$;

-- 10. light/dark/wise_green/high_contrast are ready
DO $$ BEGIN
  ASSERT (SELECT count(*) FROM platform.theme_maturity_registry
          WHERE maturity = 'ready') = 4,
         '4 themes must be at ready maturity';
END $$;

-- 11. template_contracts CHECK constraint rejects invalid template_id
DO $$ BEGIN
  BEGIN
    INSERT INTO platform.template_contracts (workspace_id, template_id, maturity, selectability)
    VALUES ('00000000-0000-0000-0000-000000000001', 'invalid_template', 'ready', 'selectable');
    ASSERT false, 'Should have raised check_violation';
  EXCEPTION WHEN check_violation THEN
    NULL; -- expected
  END;
END $$;

-- 12. seed_packs CHECK constraint rejects invalid status
DO $$ BEGIN
  BEGIN
    INSERT INTO platform.seed_packs (workspace_id, template_id, status)
    VALUES ('00000000-0000-0000-0000-000000000001', 'individual', 'invalid_status');
    ASSERT false, 'Should have raised check_violation';
  EXCEPTION WHEN check_violation THEN
    NULL; -- expected
  END;
END $$;

-- 13. cobrand_configs CHECK constraint rejects invalid mode
DO $$ BEGIN
  BEGIN
    INSERT INTO platform.cobrand_configs (workspace_id, mode)
    VALUES ('00000000-0000-0000-0000-000000000001', 'invalid_mode');
    ASSERT false, 'Should have raised check_violation';
  EXCEPTION WHEN check_violation THEN
    NULL; -- expected
  END;
END $$;

-- 14. theme_maturity_registry unique constraint on theme_id
DO $$ BEGIN
  BEGIN
    INSERT INTO platform.theme_maturity_registry (theme_id, maturity, a11y_score, contrast_aa_pass, contrast_aaa_pass)
    VALUES ('light', 'beta', 50.00, false, false);
    ASSERT false, 'Should have raised unique_violation';
  EXCEPTION WHEN unique_violation THEN
    NULL; -- expected
  END;
END $$;
