-- =============================================================================
-- S3.2 — Copilot + Insights
-- Scoped conversational AI with citations, insight feed, and eval harness.
-- =============================================================================

-- ─── Copilot Conversations ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.copilot_conversations (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL,
    user_id     uuid NOT NULL,
    scope       text NOT NULL CHECK (scope IN ('workspace','document','consent','score','policy','activity')),
    scope_entity_id uuid,
    title       text,
    created_at  timestamptz NOT NULL DEFAULT now(),
    updated_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.copilot_conversations ENABLE ROW LEVEL SECURITY;

-- ─── Copilot Messages ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.copilot_messages (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id uuid NOT NULL REFERENCES platform.copilot_conversations(id) ON DELETE CASCADE,
    role            text NOT NULL CHECK (role IN ('user','assistant','system')),
    content         text NOT NULL,
    status          text CHECK (status IN ('answered','abstained','partial','error')),
    confidence      numeric(4,3),
    abstention_reason text CHECK (abstention_reason IS NULL OR abstention_reason IN (
        'insufficient_context','out_of_scope','low_confidence',
        'purpose_denied','cost_exceeded','guardrail_blocked'
    )),
    cost_units      numeric(10,4) DEFAULT 0,
    latency_ms      integer DEFAULT 0,
    model_key       text,
    model_version   text,
    created_at      timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.copilot_messages ENABLE ROW LEVEL SECURITY;

-- ─── Citations ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.copilot_citations (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    message_id  uuid NOT NULL REFERENCES platform.copilot_messages(id) ON DELETE CASCADE,
    type        text NOT NULL CHECK (type IN ('document','event','policy','consent_record','score_signal','kg_node')),
    entity_id   text NOT NULL,
    snippet     text NOT NULL,
    confidence  numeric(4,3) NOT NULL DEFAULT 0.0,
    created_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.copilot_citations ENABLE ROW LEVEL SECURITY;

-- ─── Insights ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.insights (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL,
    type            text NOT NULL CHECK (type IN (
        'risk_detected','recommendation','compliance_gap','score_change',
        'consent_expiry','retention_due','anomaly','trend_alert'
    )),
    title           text NOT NULL,
    explanation     text NOT NULL,
    priority        text NOT NULL CHECK (priority IN ('critical','high','medium','low')),
    status          text NOT NULL DEFAULT 'active' CHECK (status IN ('active','acknowledged','fixed','ignored','expired')),
    action_taken    text CHECK (action_taken IS NULL OR action_taken IN ('fix','ignore','learn_more')),
    related_entity_type text,
    related_entity_id   uuid,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.insights ENABLE ROW LEVEL SECURITY;

-- ─── Insight Citations ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.insight_citations (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    insight_id  uuid NOT NULL REFERENCES platform.insights(id) ON DELETE CASCADE,
    type        text NOT NULL CHECK (type IN ('document','event','policy','consent_record','score_signal','kg_node')),
    entity_id   text NOT NULL,
    snippet     text NOT NULL,
    confidence  numeric(4,3) NOT NULL DEFAULT 0.0
);
ALTER TABLE platform.insight_citations ENABLE ROW LEVEL SECURITY;

-- ─── Eval Runs ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.eval_runs (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    model_key       text NOT NULL,
    model_version   text NOT NULL,
    dataset_id      text NOT NULL,
    metrics         jsonb NOT NULL DEFAULT '{}',
    verdict         text NOT NULL CHECK (verdict IN ('pass','fail','degraded')),
    thresholds      jsonb NOT NULL DEFAULT '{}',
    started_at      timestamptz NOT NULL DEFAULT now(),
    completed_at    timestamptz
);
ALTER TABLE platform.eval_runs ENABLE ROW LEVEL SECURITY;

-- ─── Eval Thresholds ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.eval_thresholds (
    id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    metric      text NOT NULL CHECK (metric IN (
        'accuracy','citation_recall','abstention_rate',
        'hallucination_rate','latency_p95','cost_per_query'
    )),
    min_value   numeric(10,4) NOT NULL,
    max_value   numeric(10,4),
    updated_at  timestamptz NOT NULL DEFAULT now(),
    UNIQUE (metric)
);
ALTER TABLE platform.eval_thresholds ENABLE ROW LEVEL SECURITY;

-- ─── Preference keys ─────────────────────────────────────────────────────────
INSERT INTO public.preference_definitions (key, value_type, default_value, description, category) VALUES
    ('copilot_enabled',           'boolean', 'true',      'Enable/disable copilot for workspace',         'advanced'),
    ('copilot_scope_default',     'text',    'workspace', 'Default copilot conversation scope',           'advanced'),
    ('insight_auto_dismiss_days', 'number',  '30',        'Days before auto-dismissing low-priority insights', 'advanced'),
    ('eval_auto_run',             'boolean', 'true',      'Auto-run eval on model version change',        'advanced')
ON CONFLICT (key) DO NOTHING;

-- ─── Events ──────────────────────────────────────────────────────────────────
INSERT INTO platform.event_types (type, lane, description) VALUES
    ('copilot.query_submitted',   'domain',    'User submitted a copilot query'),
    ('copilot.response_generated','domain',    'Copilot generated a response'),
    ('copilot.abstained',         'domain',    'Copilot abstained from answering'),
    ('copilot.conversation_deleted','audit',   'Copilot conversation deleted'),
    ('copilot.cost_metered',      'analytics', 'Copilot query cost recorded'),
    ('insight.generated',         'domain',    'New insight generated from analysis'),
    ('insight.acknowledged',      'domain',    'User acknowledged an insight'),
    ('insight.action_taken',      'domain',    'User took action on insight'),
    ('insight.dismissed',         'domain',    'User dismissed an insight'),
    ('insight.expired',           'analytics', 'Insight expired without action'),
    ('eval.run_started',          'domain',    'Eval harness run started'),
    ('eval.run_completed',        'domain',    'Eval harness run completed'),
    ('eval.threshold_breached',   'analytics', 'Eval metric breached threshold'),
    ('eval.model_blocked',        'domain',    'Model promotion blocked by eval')
ON CONFLICT (type) DO NOTHING;
