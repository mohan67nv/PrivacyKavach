-- =============================================================================
-- Sprint S1.5 — Design system + incremental a11y
--
-- Frozen plan §11.2, exit criteria (verbatim):
--   "Tokens generate Flutter/CSS; three READY themes pass contrast; High
--    Contrast meets its declared AAA token target; dynamic type, reduced
--    motion, 44×44 targets, screen-reader semantics and keyboard/focus pass
--    component tests"
-- Deliverables: Token pipeline; component/state/motion library;
--               no-hardcoded-color check.
--
-- DB impact is MINIMAL for this sprint — the design system is primarily
-- client-side. This migration:
--   1. Registers the theme/a11y preference keys in the §A4 cascade
--   2. Registers the canonical themes as preference options
--   3. Adds design-system-related events
-- =============================================================================

-- ---------------------------------------------------------------------------
-- EVENTS
-- ---------------------------------------------------------------------------
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('preference.theme_changed',        1, 'analytics', 'User changed their theme preference (D15: theme_id only)'),
    ('preference.a11y_changed',         1, 'analytics', 'User changed an accessibility preference (D15: key only)'),
    ('design_system.token_generated',   1, 'audit',     'Design tokens were generated/exported for a theme')
ON CONFLICT (type) DO NOTHING;

-- ---------------------------------------------------------------------------
-- PREFERENCE DEFINITIONS — schema for typed preference keys.
-- The §A4 cascade (preference_values) stores values; this table defines what
-- keys exist, their types, defaults, and whether org admins can lock them.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.preference_definitions (
    key         text PRIMARY KEY CHECK (key ~ '^[a-z_]+$'),
    description text NOT NULL,
    value_type  text NOT NULL CHECK (value_type IN ('text','number','boolean','json')),
    default_value text NOT NULL,
    category    text NOT NULL CHECK (category IN ('appearance','accessibility','privacy','notification','advanced')),
    lockable    boolean NOT NULL DEFAULT false,
    created_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.preference_definitions ENABLE ROW LEVEL SECURITY;
CREATE POLICY preference_definitions_read ON public.preference_definitions FOR SELECT TO authenticated USING (true);
GRANT SELECT ON public.preference_definitions TO authenticated, service_role;

INSERT INTO public.preference_definitions(key, description, value_type, default_value, category, lockable)
VALUES
    ('theme',           'Active color theme',                'text',    '"light"',              'appearance', true),
    ('dynamic_type',    'Dynamic type scale factor',         'number',  '1.0',                 'accessibility', false),
    ('reduced_motion',  'Reduce motion and animations',      'boolean', 'false',               'accessibility', false),
    ('high_contrast',   'Force high-contrast mode',          'boolean', 'false',               'accessibility', false),
    ('color_blind_mode','Color-blind palette adjustments',   'text',    '"none"',              'accessibility', false),
    ('focus_visible',   'Always show focus indicators',      'boolean', 'false',               'accessibility', false),
    ('screen_reader',   'Screen reader optimizations active','boolean', 'false',               'accessibility', false)
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------
-- THEME REGISTRY — canonical themes as preference options (not a separate table;
-- the token contract package is the source of truth; this just lets the cascade
-- validate the theme value server-side).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.design_themes (
    id          text PRIMARY KEY CHECK (id ~ '^[a-z_]+$'),
    name        text NOT NULL,
    maturity    text NOT NULL CHECK (maturity IN ('ready','preview')),
    brightness  text NOT NULL CHECK (brightness IN ('light','dark')),
    contrast_target text NOT NULL CHECK (contrast_target IN ('AA','AAA')),
    created_at  timestamptz NOT NULL DEFAULT now()
);

INSERT INTO platform.design_themes(id, name, maturity, brightness, contrast_target) VALUES
    ('light',         'Light',         'ready',   'light', 'AA'),
    ('dark',          'Dark',          'ready',   'dark',  'AA'),
    ('wise_green',    'Wise Green',    'ready',   'light', 'AA'),
    ('high_contrast', 'High Contrast', 'ready',   'light', 'AAA'),
    ('obsidian',      'Obsidian',      'preview', 'dark',  'AA')
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- GRANTS
-- ---------------------------------------------------------------------------
GRANT SELECT ON platform.design_themes TO authenticated, service_role;
