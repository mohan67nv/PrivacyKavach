-- =============================================================================
-- S1.5 — Design system + incremental a11y
--
-- Frozen exit criteria (§11.2), verbatim:
--   "Tokens generate Flutter/CSS; three READY themes pass contrast; High
--    Contrast meets its declared AAA token target; dynamic type, reduced
--    motion, 44×44 targets, screen-reader semantics and keyboard/focus pass
--    component tests"
--
-- DB-side checks (design system is primarily client-side):
--   Check 1   design_themes seeded with 5 themes
--   Check 2   4 READY, 1 PREVIEW
--   Check 3   high_contrast has AAA contrast_target
--   Check 4   preference_definitions has 7 keys
--   Check 5   theme preference is lockable
--   Check 6   >= 6 accessibility-category preferences
--   Check 7   value types are all valid
--   Check 8   preference cascade: write and read theme pref
--   Check 9   org lock stored correctly
--   Check 10  event catalog lockstep (>= 120)
--
-- Self-contained, rolled back.
-- =============================================================================
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL client_min_messages = notice;
SET LOCAL search_path = platform, public, extensions, pg_catalog;

-- ─── helpers ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION pg_temp.ok(cond boolean, msg text) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
    IF cond THEN RAISE NOTICE 'ok — %', msg;
    ELSE RAISE EXCEPTION 'FAIL — %', msg;
    END IF;
END $$;

-- ─── fixture (postgres role — we're testing schema not RLS) ─────────────
-- Create a user for preference cascade tests
INSERT INTO auth.users(instance_id, id, aud, role, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
VALUES ('00000000-0000-0000-0000-000000000000',
        'a0a0a0a0-0000-0000-0000-000000000015'::uuid,
        'authenticated','authenticated','design_test@test.local','{}','{}',now(),now())
ON CONFLICT (id) DO NOTHING;

-- Create org + workspace via the platform function
DO $$
DECLARE r jsonb; v_ws uuid;
BEGIN
    PERFORM set_config('request.jwt.claims',
        json_build_object('sub', 'a0a0a0a0-0000-0000-0000-000000000015', 'role', 'authenticated')::text, true);
    PERFORM set_config('request.jwt.claim.sub', 'a0a0a0a0-0000-0000-0000-000000000015', true);
    PERFORM set_config('role', 'authenticated', true);
    r := public.create_organization('Design System Test Org');
    v_ws := (r->>'workspace_id')::uuid;
    CREATE TEMP TABLE IF NOT EXISTS pg_temp.ctx_tbl(k text PRIMARY KEY, v uuid) ON COMMIT DROP;
    INSERT INTO pg_temp.ctx_tbl(k, v) VALUES ('ws', v_ws) ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v;
    PERFORM set_config('role', 'postgres', true);
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 1: design_themes seeded with 5 themes
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int = 5 FROM platform.design_themes),
        'check 1: design_themes has 5 themes'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 2: 4 READY, 1 PREVIEW
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int = 4 FROM platform.design_themes WHERE maturity = 'ready'),
        'check 2a: 4 READY themes'
    );
    PERFORM pg_temp.ok(
        (SELECT count(*)::int = 1 FROM platform.design_themes WHERE maturity = 'preview'),
        'check 2b: 1 PREVIEW theme (obsidian)'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 3: high_contrast targets AAA
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT contrast_target = 'AAA' FROM platform.design_themes WHERE id = 'high_contrast'),
        'check 3: high_contrast targets AAA'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 4: preference_definitions has at least 7 keys (S1.5 added 7; later sprints add more)
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int >= 7 FROM public.preference_definitions),
        'check 4: 7 preference keys defined'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 5: theme preference is lockable
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT lockable FROM public.preference_definitions WHERE key = 'theme'),
        'check 5: theme preference is lockable by admins'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 6: at least 6 accessibility-category preferences (S1.5 added 6; later sprints add more)
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int >= 6 FROM public.preference_definitions WHERE category = 'accessibility'),
        'check 6: >= 6 accessibility preferences'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 7: value types are valid
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT bool_and(value_type IN ('text','number','boolean','json')) FROM public.preference_definitions),
        'check 7: all value_types valid'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 8: preference cascade — write and read theme pref
-- ═══════════════════════════════════════════════════════════════════════════
DO $$
DECLARE v_ws uuid;
BEGIN
    SELECT v INTO v_ws FROM pg_temp.ctx_tbl WHERE k = 'ws';
    INSERT INTO public.preference_values(workspace_id, layer, subject_id, preference_key, preference_value, updated_by)
    VALUES (
        v_ws,
        'user',
        'a0a0a0a0-0000-0000-0000-000000000015',
        'theme',
        '"dark"'::jsonb,
        'a0a0a0a0-0000-0000-0000-000000000015'::uuid
    );
    PERFORM pg_temp.ok(
        (SELECT preference_value = '"dark"'::jsonb
         FROM public.preference_values
         WHERE preference_key = 'theme'
           AND subject_id = 'a0a0a0a0-0000-0000-0000-000000000015'
           AND layer = 'user'),
        'check 8: theme pref written and read back'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 9: org-level lock stored correctly
-- ═══════════════════════════════════════════════════════════════════════════
DO $$
DECLARE v_org uuid; v_ws uuid;
BEGIN
    SELECT v INTO v_ws FROM pg_temp.ctx_tbl WHERE k = 'ws';
    SELECT organization_id INTO v_org FROM public.workspaces WHERE id = v_ws;
    INSERT INTO public.preference_values(workspace_id, layer, subject_id, preference_key, preference_value, locked, updated_by)
    VALUES (v_ws, 'organization', v_org::text, 'theme', '"wise_green"'::jsonb, true, 'a0a0a0a0-0000-0000-0000-000000000015'::uuid);
    PERFORM pg_temp.ok(
        (SELECT locked = true FROM public.preference_values
         WHERE preference_key = 'theme' AND layer = 'organization' AND subject_id = v_org::text),
        'check 9: org locks theme preference'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 10: event catalog lockstep (>= 120)
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int >= 120 FROM platform.event_types),
        'check 10: event_types lockstep (>= 120)'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN RAISE NOTICE '✅ S1.5 design_system: all 10 checks passed'; END $$;
ROLLBACK;
