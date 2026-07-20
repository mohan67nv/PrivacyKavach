-- ═══════════════════════════════════════════════════════════════════════════════
-- S1.7 Widget Engine — SQL Contract Test Suite
-- ═══════════════════════════════════════════════════════════════════════════════
BEGIN;

SET LOCAL search_path = platform, public, extensions, pg_catalog;

-- ─── helpers ────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION pg_temp.ok(cond boolean, msg text) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT cond THEN RAISE EXCEPTION 'FAIL — %', msg; END IF;
    RAISE NOTICE 'OK — %', msg;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 1: widget_registry has 15 first-party widgets
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int = 15 FROM public.widget_registry),
        'check 1: 15 first-party widgets in registry'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 2: 6 categories represented
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(DISTINCT category)::int = 6 FROM public.widget_registry),
        'check 2: 6 widget categories'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 3: maturity distribution (12 ready, 3 beta)
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int FROM public.widget_registry WHERE maturity = 'ready') = 12,
        'check 3: 12 READY widgets'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 4: widget_favorites table with RLS
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT relrowsecurity FROM pg_class WHERE relname = 'widget_favorites' AND relnamespace = 'public'::regnamespace),
        'check 4: widget_favorites has RLS enabled'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 5: 3 widget preference keys defined
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int >= 3 FROM public.preference_definitions
         WHERE key IN ('dashboard_layout', 'widget_favorites', 'widget_show_beta')),
        'check 5: 3 widget preference keys'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 6: widget_show_beta is lockable
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT lockable FROM public.preference_definitions WHERE key = 'widget_show_beta'),
        'check 6: widget_show_beta is lockable by admins'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 7: 6 widget events registered
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int = 6 FROM platform.event_types
         WHERE type LIKE 'widget.%' OR type LIKE 'dashboard.%'),
        'check 7: 6 widget/dashboard events'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 8: widget events on correct lanes (analytics or audit)
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT bool_and(lane IN ('analytics', 'audit'))
         FROM platform.event_types
         WHERE type LIKE 'widget.%' OR type LIKE 'dashboard.%'),
        'check 8: widget events on analytics or audit lanes'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 9: all widgets have valid sizes
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT bool_and(
            s = ANY(ARRAY['S','M','L'])
        ) FROM public.widget_registry, unnest(sizes) AS s),
        'check 9: all widget sizes are S/M/L'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 10: event catalog lockstep (>= 130)
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int >= 130 FROM platform.event_types),
        'check 10: event_types lockstep (>= 130)'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN RAISE NOTICE '✅ S1.7 widgets: all 10 checks passed'; END $$;

ROLLBACK;
