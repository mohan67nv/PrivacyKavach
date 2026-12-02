-- =============================================================================
-- S3.1 — AI Gateway + Knowledge Graph Completion
-- Sprint: S3.1  |  Bounded context: B6 (AI Gateway) + KG projections
--
-- Completes B6 from S0.8 internal-BETA:
--   All AI calls through gateway, guardrails, calibration by dimension,
--   cost metering, response cache, cloud deletion attestation, KG rebuild.
-- =============================================================================

-- =============================================================================
-- TABLE 1: gateway_requests — audit trail for all AI routing decisions
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.gateway_requests (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    requester_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    task            text NOT NULL,
    execution       text NOT NULL CHECK (execution IN ('on_device','cloud','refused')),
    model_key       text,
    model_version   text,
    input_hash      text NOT NULL,
    purpose_id      uuid,
    calibrated_confidence float,
    raw_confidence  float,
    cached          boolean NOT NULL DEFAULT false,
    cost_units      float NOT NULL DEFAULT 0,
    latency_ms      int,
    created_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE platform.gateway_requests ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_gateway_requests_workspace
    ON platform.gateway_requests(workspace_id, created_at DESC);

-- =============================================================================
-- TABLE 2: guardrail_results — per-request guardrail evaluations
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.guardrail_results (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id      uuid NOT NULL REFERENCES platform.gateway_requests(id) ON DELETE CASCADE,
    type            text NOT NULL CHECK (type IN ('injection_detection','hallucination_flag','pii_leak_prevention','content_policy','purpose_scope_check','cost_limit_check')),
    verdict         text NOT NULL CHECK (verdict IN ('pass','warn','block')),
    reason          text,
    created_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE platform.guardrail_results ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_guardrail_results_request
    ON platform.guardrail_results(request_id);

-- =============================================================================
-- TABLE 3: calibration_profiles — per-dimension calibration parameters
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.calibration_profiles (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    model_key       text NOT NULL,
    dimension       text NOT NULL CHECK (dimension IN ('language','document_class','device_tier','model_version')),
    dimension_value text NOT NULL,
    param_a         float NOT NULL DEFAULT 1.0,
    param_b         float NOT NULL DEFAULT 0.0,
    sample_count    int NOT NULL DEFAULT 0,
    last_calibrated timestamptz NOT NULL DEFAULT now(),
    UNIQUE(model_key, dimension, dimension_value)
);

ALTER TABLE platform.calibration_profiles ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- TABLE 4: response_cache — deduplicates identical inference requests
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.response_cache (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    input_hash      text NOT NULL,
    task            text NOT NULL,
    model_key       text NOT NULL,
    response        jsonb NOT NULL,
    hit_count       int NOT NULL DEFAULT 0,
    created_at      timestamptz NOT NULL DEFAULT now(),
    expires_at      timestamptz NOT NULL,
    UNIQUE(workspace_id, input_hash, task, model_key)
);

ALTER TABLE platform.response_cache ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_response_cache_lookup
    ON platform.response_cache(workspace_id, input_hash, task);

-- =============================================================================
-- TABLE 5: cost_budgets — per-workspace AI cost tracking
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.cost_budgets (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    metric          text NOT NULL CHECK (metric IN ('inference_count','token_count','compute_seconds')),
    budget_limit    float NOT NULL,
    current_usage   float NOT NULL DEFAULT 0,
    period_start    timestamptz NOT NULL,
    period_end      timestamptz NOT NULL,
    UNIQUE(workspace_id, metric, period_start)
);

ALTER TABLE platform.cost_budgets ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- TABLE 6: deletion_attestations — cloud artifact deletion proof
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.deletion_attestations (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    artifact_id     text NOT NULL,
    artifact_type   text NOT NULL,
    status          text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','attested','failed','expired')),
    requested_at    timestamptz NOT NULL DEFAULT now(),
    attested_at     timestamptz,
    attestation_hash text,
    expires_at      timestamptz
);

ALTER TABLE platform.deletion_attestations ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- TABLE 7: kg_nodes — knowledge graph nodes (event-projected)
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.kg_nodes (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    type            text NOT NULL CHECK (type IN ('person','document','organization','consent','purpose','device')),
    entity_id       uuid NOT NULL,
    properties      jsonb NOT NULL DEFAULT '{}'::jsonb,
    projected_from_event text NOT NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    UNIQUE(workspace_id, type, entity_id)
);

ALTER TABLE platform.kg_nodes ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_kg_nodes_workspace_type
    ON platform.kg_nodes(workspace_id, type);

-- =============================================================================
-- TABLE 8: kg_edges — knowledge graph edges (event-projected)
-- =============================================================================
CREATE TABLE IF NOT EXISTS platform.kg_edges (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    type            text NOT NULL CHECK (type IN ('owns','shared_with','consented_to','classified_as','member_of','scanned_by','requested_by','related_to')),
    source_node_id  uuid NOT NULL REFERENCES platform.kg_nodes(id) ON DELETE CASCADE,
    target_node_id  uuid NOT NULL REFERENCES platform.kg_nodes(id) ON DELETE CASCADE,
    sensitive       boolean NOT NULL DEFAULT false,
    projected_from_event text NOT NULL,
    created_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE platform.kg_edges ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_kg_edges_source
    ON platform.kg_edges(source_node_id);
CREATE INDEX IF NOT EXISTS idx_kg_edges_target
    ON platform.kg_edges(target_node_id);

-- =============================================================================
-- PREFERENCES — 4 new keys
-- =============================================================================
INSERT INTO public.preference_definitions(key, description, value_type, default_value, category, lockable) VALUES
    ('ai_cloud_opt_in',         'Whether workspace has opted into cloud AI processing', 'boolean', 'false', 'privacy',      true),
    ('ai_cost_budget_monthly',  'Monthly AI cost budget in units',                       'number',  '1000',  'advanced',     false),
    ('ai_cache_ttl_hours',      'Hours to cache AI responses',                           'number',  '24',    'advanced',     false),
    ('kg_auto_rebuild',         'Auto-rebuild KG from event log on divergence',          'boolean', 'true',  'advanced',     true)
ON CONFLICT (key) DO NOTHING;

-- =============================================================================
-- EVENTS — 12 new event types
-- =============================================================================
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('gateway.request_routed',       1, 'domain',    'An AI request was routed through the gateway'),
    ('gateway.request_refused',      1, 'audit',     'An AI request was refused by the gateway'),
    ('gateway.guardrail_triggered',  1, 'audit',     'A guardrail blocked or warned on an AI request'),
    ('gateway.cache_hit',            1, 'analytics', 'An AI response was served from cache'),
    ('gateway.cost_limit_reached',   1, 'audit',     'An AI cost budget limit was reached'),
    ('gateway.calibration_updated',  1, 'domain',    'A calibration profile was updated'),
    ('gateway.deletion_attested',    1, 'audit',     'A cloud artifact deletion was attested'),
    ('gateway.deletion_failed',      1, 'audit',     'A cloud artifact deletion attestation failed'),
    ('kg.node_projected',            1, 'domain',    'A knowledge graph node was projected from events'),
    ('kg.edge_projected',            1, 'domain',    'A knowledge graph edge was projected from events'),
    ('kg.rebuild_started',           1, 'domain',    'A knowledge graph rebuild was started'),
    ('kg.rebuild_completed',         1, 'domain',    'A knowledge graph rebuild completed')
ON CONFLICT (type) DO NOTHING;
