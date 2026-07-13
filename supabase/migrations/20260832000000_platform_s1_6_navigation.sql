-- =============================================================================
-- Sprint S1.6 — Navigation, shells + responsive web
--
-- Frozen plan §11.2, exit criteria (verbatim):
--   "Grouped drawer, top/bottom bars, contextual FAB and non-AI Cmd-K
--    commands render capability/maturity filtered; responsive dashboard
--    viewport/browser matrix and workspace switch under 300 ms pass"
-- Deliverables: B1 mobile/dashboard shells; responsive grid;
--               deep-link/context safeguards.
--
-- DB impact is MINIMAL — navigation is client-resolved from the capability
-- manifest. This migration:
--   1. Registers navigation telemetry events (D15)
--   2. Adds nav customization preference keys (drawer order/visibility)
--   3. Creates a workspace_switch_log for latency tracking
-- =============================================================================

-- ---------------------------------------------------------------------------
-- EVENTS
-- ---------------------------------------------------------------------------
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('navigation.item_opened',      1, 'analytics', 'User navigated to an item (D15: item_id + workspace_id only)'),
    ('navigation.command_executed',  1, 'analytics', 'User executed a command from the palette (D15: command_id only)'),
    ('navigation.workspace_switched', 1, 'analytics', 'User switched workspace (D15: from/to workspace_id only)'),
    ('navigation.drawer_reordered', 1, 'analytics', 'User customized drawer order (D15: no content)')
ON CONFLICT (type) DO NOTHING;

-- ---------------------------------------------------------------------------
-- PREFERENCE KEYS — drawer/nav customization
-- ---------------------------------------------------------------------------
INSERT INTO public.preference_definitions(key, description, value_type, default_value, category, lockable)
VALUES
    ('nav_drawer_order',  'Custom drawer item ordering (JSON array of item IDs)', 'json', '[]', 'appearance', false),
    ('nav_hidden_items',  'Hidden nav items (JSON array of item IDs)',            'json', '[]', 'appearance', false),
    ('nav_show_preview',  'Show preview-maturity nav items',                       'boolean', 'false', 'advanced', false)
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------
-- WORKSPACE SWITCH LOG — performance tracking (target: <300ms)
-- Used by monitoring, not by the nav engine itself.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.workspace_switch_log (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         uuid NOT NULL REFERENCES auth.users(id),
    from_workspace  uuid REFERENCES public.workspaces(id),
    to_workspace    uuid NOT NULL REFERENCES public.workspaces(id),
    duration_ms     integer NOT NULL CHECK (duration_ms >= 0),
    created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ws_switch_user_time
    ON platform.workspace_switch_log(user_id, created_at DESC);

ALTER TABLE platform.workspace_switch_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY ws_switch_own ON platform.workspace_switch_log
    FOR SELECT TO authenticated
    USING (user_id = auth.uid());
CREATE POLICY ws_switch_insert ON platform.workspace_switch_log
    FOR INSERT TO authenticated
    WITH CHECK (user_id = auth.uid());

GRANT SELECT, INSERT ON platform.workspace_switch_log TO authenticated;
GRANT ALL ON platform.workspace_switch_log TO service_role;
