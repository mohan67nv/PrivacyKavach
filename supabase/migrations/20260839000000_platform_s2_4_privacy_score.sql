-- =============================================================================
-- Platform Sprint S2.4 — Privacy Score + Privacy Center (B8)
--
-- Event-driven privacy posture scoring. Each signal evaluates a privacy
-- dimension and produces a subscore with attribution. Scores recompute from
-- domain events — never from polling. Three scopes: personal, workspace, org.
--
-- Tables:
--   1. score_snapshots         — the scored state (total + grade + trend)
--   2. score_signals           — per-signal subscore for a snapshot
--   3. signal_weights          — per-workspace weight overrides
--   4. privacy_recommendations — actionable improvement suggestions
--   5. score_methodology       — methodology documentation records
--   6. privacy_risks           — identified privacy risk entries
--   7. score_analytics         — aggregated analytics for privacy center
--   8. score_recompute_log     — audit trail of recomputation triggers
-- =============================================================================

-- =============================================================================
-- 1. SCORE SNAPSHOTS — the scored state
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.score_snapshots (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    scope           text NOT NULL CHECK (scope IN ('personal','workspace','organization')),
    total_score     numeric(5,2) NOT NULL CHECK (total_score >= 0 AND total_score <= 100),
    grade           text NOT NULL CHECK (grade IN ('A','B','C','D','F')),
    previous_score  numeric(5,2) CHECK (previous_score IS NULL OR (previous_score >= 0 AND previous_score <= 100)),
    previous_grade  text CHECK (previous_grade IS NULL OR previous_grade IN ('A','B','C','D','F')),
    trend           text NOT NULL DEFAULT 'stable' CHECK (trend IN ('improving','stable','declining')),
    computed_at     timestamptz NOT NULL DEFAULT now(),
    triggered_by    text,
    created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_score_snapshots_workspace
    ON platform.score_snapshots(workspace_id, scope, computed_at DESC);

CREATE INDEX IF NOT EXISTS idx_score_snapshots_latest
    ON platform.score_snapshots(workspace_id, scope, created_at DESC);

-- =============================================================================
-- 2. SCORE SIGNALS — per-signal subscore for each snapshot
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.score_signals (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    snapshot_id     uuid NOT NULL REFERENCES platform.score_snapshots(id) ON DELETE CASCADE,
    signal          text NOT NULL CHECK (signal IN (
                        'consent_coverage','consent_expiry','retention_compliance',
                        'sharing_exposure','encryption_coverage','system_exposure',
                        'document_classification','pii_protection','access_control',
                        'audit_completeness','policy_compliance','data_minimization')),
    category        text NOT NULL CHECK (category IN (
                        'consent','retention','sharing','encryption',
                        'classification','access','compliance')),
    subscore        numeric(5,2) NOT NULL CHECK (subscore >= 0 AND subscore <= 100),
    weight          numeric(5,2) NOT NULL CHECK (weight > 0),
    weighted_score  numeric(7,4) NOT NULL,
    attribution     text NOT NULL CHECK (btrim(attribution) <> ''),
    recommendation  text,
    risk_level      text NOT NULL DEFAULT 'low' CHECK (risk_level IN ('low','medium','high','critical')),
    created_at      timestamptz NOT NULL DEFAULT now(),
    UNIQUE (snapshot_id, signal)
);

CREATE INDEX IF NOT EXISTS idx_score_signals_snapshot
    ON platform.score_signals(snapshot_id);

-- =============================================================================
-- 3. SIGNAL WEIGHTS — per-workspace weight overrides
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.signal_weights (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    signal          text NOT NULL CHECK (signal IN (
                        'consent_coverage','consent_expiry','retention_compliance',
                        'sharing_exposure','encryption_coverage','system_exposure',
                        'document_classification','pii_protection','access_control',
                        'audit_completeness','policy_compliance','data_minimization')),
    weight          numeric(5,2) NOT NULL CHECK (weight > 0 AND weight <= 100),
    updated_by      uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, signal)
);

-- =============================================================================
-- 4. PRIVACY RECOMMENDATIONS — actionable improvement suggestions
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.privacy_recommendations (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    signal          text NOT NULL CHECK (signal IN (
                        'consent_coverage','consent_expiry','retention_compliance',
                        'sharing_exposure','encryption_coverage','system_exposure',
                        'document_classification','pii_protection','access_control',
                        'audit_completeness','policy_compliance','data_minimization')),
    priority        text NOT NULL DEFAULT 'suggested' CHECK (priority IN ('urgent','important','suggested')),
    title           text NOT NULL CHECK (btrim(title) <> ''),
    description     text NOT NULL CHECK (btrim(description) <> ''),
    impact          numeric(5,2) NOT NULL CHECK (impact >= 0 AND impact <= 100),
    action_url      text,
    dismissed       boolean NOT NULL DEFAULT false,
    dismissed_at    timestamptz,
    dismissed_by    uuid REFERENCES auth.users(id) ON DELETE SET NULL,
    snapshot_id     uuid REFERENCES platform.score_snapshots(id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_privacy_recommendations_workspace
    ON platform.privacy_recommendations(workspace_id, dismissed, priority);

-- =============================================================================
-- 5. SCORE METHODOLOGY — methodology documentation records
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.score_methodology (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    version         int NOT NULL DEFAULT 1 CHECK (version >= 1),
    signal          text NOT NULL CHECK (signal IN (
                        'consent_coverage','consent_expiry','retention_compliance',
                        'sharing_exposure','encryption_coverage','system_exposure',
                        'document_classification','pii_protection','access_control',
                        'audit_completeness','policy_compliance','data_minimization')),
    title           text NOT NULL CHECK (btrim(title) <> ''),
    description     text NOT NULL CHECK (btrim(description) <> ''),
    formula         text NOT NULL CHECK (btrim(formula) <> ''),
    default_weight  numeric(5,2) NOT NULL CHECK (default_weight > 0),
    data_sources    text[] NOT NULL DEFAULT '{}',
    active          boolean NOT NULL DEFAULT true,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now(),
    UNIQUE (version, signal)
);

-- =============================================================================
-- 6. PRIVACY RISKS — identified privacy risk entries
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.privacy_risks (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    signal          text NOT NULL CHECK (signal IN (
                        'consent_coverage','consent_expiry','retention_compliance',
                        'sharing_exposure','encryption_coverage','system_exposure',
                        'document_classification','pii_protection','access_control',
                        'audit_completeness','policy_compliance','data_minimization')),
    risk_level      text NOT NULL CHECK (risk_level IN ('low','medium','high','critical')),
    title           text NOT NULL CHECK (btrim(title) <> ''),
    description     text NOT NULL CHECK (btrim(description) <> ''),
    affected_items  int NOT NULL DEFAULT 0 CHECK (affected_items >= 0),
    mitigated       boolean NOT NULL DEFAULT false,
    mitigated_at    timestamptz,
    snapshot_id     uuid REFERENCES platform.score_snapshots(id) ON DELETE SET NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_privacy_risks_workspace
    ON platform.privacy_risks(workspace_id, mitigated, risk_level);

-- =============================================================================
-- 7. SCORE ANALYTICS — aggregated analytics for privacy center
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.score_analytics (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    scope           text NOT NULL CHECK (scope IN ('personal','workspace','organization')),
    period          text NOT NULL CHECK (period IN ('daily','weekly','monthly','quarterly')),
    period_start    date NOT NULL,
    period_end      date NOT NULL CHECK (period_end >= period_start),
    avg_score       numeric(5,2) NOT NULL CHECK (avg_score >= 0 AND avg_score <= 100),
    min_score       numeric(5,2) NOT NULL CHECK (min_score >= 0 AND min_score <= 100),
    max_score       numeric(5,2) NOT NULL CHECK (max_score >= 0 AND max_score <= 100),
    snapshot_count  int NOT NULL DEFAULT 0 CHECK (snapshot_count >= 0),
    top_signal      text CHECK (top_signal IS NULL OR top_signal IN (
                        'consent_coverage','consent_expiry','retention_compliance',
                        'sharing_exposure','encryption_coverage','system_exposure',
                        'document_classification','pii_protection','access_control',
                        'audit_completeness','policy_compliance','data_minimization')),
    bottom_signal   text CHECK (bottom_signal IS NULL OR bottom_signal IN (
                        'consent_coverage','consent_expiry','retention_compliance',
                        'sharing_exposure','encryption_coverage','system_exposure',
                        'document_classification','pii_protection','access_control',
                        'audit_completeness','policy_compliance','data_minimization')),
    created_at      timestamptz NOT NULL DEFAULT now(),
    UNIQUE (workspace_id, scope, period, period_start)
);

-- =============================================================================
-- 8. SCORE RECOMPUTE LOG — audit trail of recomputation triggers
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.score_recompute_log (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    scope           text NOT NULL CHECK (scope IN ('personal','workspace','organization')),
    trigger_event   text NOT NULL CHECK (btrim(trigger_event) <> ''),
    snapshot_id     uuid REFERENCES platform.score_snapshots(id) ON DELETE SET NULL,
    previous_score  numeric(5,2),
    new_score       numeric(5,2),
    duration_ms     int CHECK (duration_ms IS NULL OR duration_ms >= 0),
    created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_score_recompute_log_workspace
    ON platform.score_recompute_log(workspace_id, created_at DESC);

-- =============================================================================
-- ROW-LEVEL SECURITY — all 8 tables
-- =============================================================================
ALTER TABLE platform.score_snapshots         ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.score_signals           ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.signal_weights          ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.privacy_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.score_methodology       ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.privacy_risks           ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.score_analytics         ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.score_recompute_log     ENABLE ROW LEVEL SECURITY;

-- Service-role full access (application server)
CREATE POLICY srv_score_snapshots         ON platform.score_snapshots         FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_score_signals           ON platform.score_signals           FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_signal_weights          ON platform.signal_weights          FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_privacy_recommendations ON platform.privacy_recommendations FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_score_methodology       ON platform.score_methodology       FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_privacy_risks           ON platform.privacy_risks           FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_score_analytics         ON platform.score_analytics         FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_score_recompute_log     ON platform.score_recompute_log     FOR ALL TO service_role USING (true) WITH CHECK (true);

-- =============================================================================
-- PREFERENCE DEFINITIONS — 4 keys
-- =============================================================================
INSERT INTO public.preference_definitions(key, description, value_type, default_value, category, lockable) VALUES
    ('privacy_score_visible',      'Show privacy score on dashboard',            'boolean', 'true',        'privacy',  false),
    ('score_notification_enabled', 'Notify on score changes',                    'boolean', 'true',        'notification', false),
    ('score_recompute_frequency',  'How often to recompute (on_event/hourly/daily)', 'text', '"on_event"', 'privacy',  true),
    ('score_methodology_version',  'Active methodology version',                 'number',  '1',          'advanced', true)
ON CONFLICT (key) DO NOTHING;

-- =============================================================================
-- EVENTS — 10 new event types
-- =============================================================================
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('score.computed',              1, 'domain',    'A privacy score was computed'),
    ('score.grade_changed',         1, 'domain',    'Privacy score grade changed'),
    ('score.trend_changed',         1, 'domain',    'Privacy score trend direction changed'),
    ('score.signal_evaluated',      1, 'analytics', 'A score signal was evaluated'),
    ('score.recommendation_created',1, 'domain',    'A privacy recommendation was created'),
    ('score.recommendation_dismissed',1,'audit',    'A privacy recommendation was dismissed'),
    ('score.risk_identified',       1, 'domain',    'A privacy risk was identified'),
    ('score.risk_mitigated',        1, 'audit',     'A privacy risk was mitigated'),
    ('score.weights_updated',       1, 'audit',     'Signal weights were updated'),
    ('score.recompute_triggered',   1, 'domain',    'A score recomputation was triggered')
ON CONFLICT (type) DO NOTHING;
