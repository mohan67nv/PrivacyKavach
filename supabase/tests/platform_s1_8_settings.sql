-- ═══════════════════════════════════════════════════════════════════════════════
-- S1.8 Settings, Labs, Profile + Trust Center — SQL Contract Test Suite
-- ═══════════════════════════════════════════════════════════════════════════════
BEGIN;

SET LOCAL search_path = platform, public, extensions, pg_catalog;

CREATE OR REPLACE FUNCTION pg_temp.ok(cond boolean, msg text) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT cond THEN RAISE EXCEPTION 'FAIL — %', msg; END IF;
    RAISE NOTICE 'OK — %', msg;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 1: labs_features has 5 features
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int = 5 FROM public.labs_features),
        'check 1: 5 labs features seeded'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 2: labs_features RLS enabled
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT relrowsecurity FROM pg_class WHERE relname = 'labs_features' AND relnamespace = 'public'::regnamespace),
        'check 2: labs_features RLS enabled'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 3: labs_user_features RLS enabled
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT relrowsecurity FROM pg_class WHERE relname = 'labs_user_features' AND relnamespace = 'public'::regnamespace),
        'check 3: labs_user_features RLS enabled'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 4: api_keys table with RLS
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT relrowsecurity FROM pg_class WHERE relname = 'api_keys' AND relnamespace = 'public'::regnamespace),
        'check 4: api_keys RLS enabled'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 5: data_export_requests with RLS
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT relrowsecurity FROM pg_class WHERE relname = 'data_export_requests' AND relnamespace = 'public'::regnamespace),
        'check 5: data_export_requests RLS enabled'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 6: trust_center has seed data
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int = 1 FROM public.trust_center WHERE id = 'default'),
        'check 6: trust_center default data seeded'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 7: trust_center data has required sections
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT
            data ? 'processingLocations'
            AND data ? 'encryption'
            AND data ? 'uptime'
            AND data ? 'processors'
            AND data ? 'retentionPolicies'
            AND data ? 'incidents'
        FROM public.trust_center WHERE id = 'default'),
        'check 7: trust_center has all required sections'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 8: 5 settings preference keys defined
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int >= 5 FROM public.preference_definitions
         WHERE key IN ('notification_quiet_start','notification_quiet_end','notification_digest','ai_cloud_consent','labs_enabled')),
        'check 8: 5 settings preference keys'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 9: ai_cloud_consent is lockable
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT lockable FROM public.preference_definitions WHERE key = 'ai_cloud_consent'),
        'check 9: ai_cloud_consent is lockable'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 10: 8 settings/profile/trust events
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int = 8 FROM platform.event_types
         WHERE type LIKE 'settings.%' OR type LIKE 'profile.%' OR type = 'trust_center.viewed'),
        'check 10: 8 settings/profile/trust events'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 11: events on correct lanes
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT bool_and(lane IN ('analytics', 'audit'))
         FROM platform.event_types
         WHERE type LIKE 'settings.%' OR type LIKE 'profile.%' OR type = 'trust_center.viewed'),
        'check 11: settings events on analytics or audit lanes'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
-- CHECK 12: event catalog lockstep (>= 138)
-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN
    PERFORM pg_temp.ok(
        (SELECT count(*)::int >= 138 FROM platform.event_types),
        'check 12: event_types lockstep (>= 138)'
    );
END $$;

-- ═══════════════════════════════════════════════════════════════════════════
DO $$ BEGIN RAISE NOTICE '✅ S1.8 settings: all 12 checks passed'; END $$;

ROLLBACK;
