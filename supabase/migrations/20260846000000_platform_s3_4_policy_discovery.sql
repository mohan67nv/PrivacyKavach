-- =============================================================================
-- S3.4 — Policy Completion + Discovery
-- 8 policy families with cited evaluations, obligations, and on-device discovery.
-- =============================================================================

-- ─── Policy Rules ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.policy_rules (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL,
    family          text NOT NULL CHECK (family IN ('retention','consent','encryption','sharing','deletion','storage','audit','classification')),
    name            text NOT NULL,
    version         integer NOT NULL DEFAULT 1,
    status          text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','retired','superseded')),
    scope           jsonb NOT NULL DEFAULT '{}',
    conditions      jsonb NOT NULL DEFAULT '{}',
    obligations     text[] NOT NULL DEFAULT '{}',
    conflict_resolution text NOT NULL DEFAULT 'most_restrictive' CHECK (conflict_resolution IN ('most_restrictive','most_permissive','explicit_priority','newest_wins')),
    priority        integer NOT NULL DEFAULT 100,
    provenance      text NOT NULL DEFAULT 'workspace',
    cited_regulation text,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.policy_rules ENABLE ROW LEVEL SECURITY;

-- ─── Policy Evaluations ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.policy_evaluations (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_id       uuid NOT NULL REFERENCES platform.policy_rules(id) ON DELETE CASCADE,
    entity_type     text NOT NULL,
    entity_id       uuid NOT NULL,
    verdict         text NOT NULL CHECK (verdict IN ('compliant','warning','violated','not_applicable')),
    policy_version  integer NOT NULL,
    evaluated_at    timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.policy_evaluations ENABLE ROW LEVEL SECURITY;

-- ─── Evaluation Citations ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.evaluation_citations (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    evaluation_id   uuid NOT NULL REFERENCES platform.policy_evaluations(id) ON DELETE CASCADE,
    policy_id       uuid NOT NULL,
    policy_name     text NOT NULL,
    policy_version  integer NOT NULL,
    regulation      text,
    reason          text NOT NULL
);
ALTER TABLE platform.evaluation_citations ENABLE ROW LEVEL SECURITY;

-- ─── Obligations ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.obligations (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL,
    policy_id       uuid NOT NULL REFERENCES platform.policy_rules(id),
    evaluation_id   uuid REFERENCES platform.policy_evaluations(id),
    type            text NOT NULL CHECK (type IN ('retain_until','delete_after','encrypt','require_consent','restrict_sharing','audit_access','reclassify','notify_breach')),
    target          text NOT NULL CHECK (target IN ('document','score','recommendation','notification','deletion_request')),
    status          text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','fulfilled','violated','overdue','waived')),
    entity_id       uuid,
    due_date        timestamptz,
    metadata        jsonb DEFAULT '{}',
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.obligations ENABLE ROW LEVEL SECURITY;

-- ─── Discovery Configs ───────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.discovery_configs (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id    uuid NOT NULL,
    user_id         uuid NOT NULL,
    source          text NOT NULL CHECK (source IN ('photos_gallery','downloads_folder','documents_folder','custom_folder','screenshots')),
    path            text,
    cadence         text NOT NULL DEFAULT 'manual' CHECK (cadence IN ('manual','daily','weekly','on_change')),
    battery_mode    text NOT NULL DEFAULT 'above_50_percent' CHECK (battery_mode IN ('unrestricted','charging_only','above_50_percent')),
    permission_granted boolean NOT NULL DEFAULT false,
    enabled         boolean NOT NULL DEFAULT true,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.discovery_configs ENABLE ROW LEVEL SECURITY;

-- ─── Discovery Runs ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS platform.discovery_runs (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    config_id       uuid NOT NULL REFERENCES platform.discovery_configs(id) ON DELETE CASCADE,
    status          text NOT NULL DEFAULT 'idle' CHECK (status IN ('idle','scanning','paused','completed','error')),
    files_scanned   integer NOT NULL DEFAULT 0,
    pii_found       integer NOT NULL DEFAULT 0,
    started_at      timestamptz NOT NULL DEFAULT now(),
    completed_at    timestamptz,
    paused_reason   text
);
ALTER TABLE platform.discovery_runs ENABLE ROW LEVEL SECURITY;

-- ─── Preference keys ─────────────────────────────────────────────────────────
INSERT INTO public.preference_definitions (key, value_type, default_value, description, category) VALUES
    ('policy_conflict_resolution', 'text',    'most_restrictive', 'Default policy conflict resolution strategy', 'advanced'),
    ('discovery_battery_mode',     'text',    'above_50_percent', 'Battery mode for on-device discovery',        'advanced'),
    ('discovery_cadence_default',  'text',    'weekly',           'Default discovery scan cadence',               'privacy'),
    ('obligation_overdue_days',    'number',  '7',                'Days before obligation marked overdue',        'advanced')
ON CONFLICT (key) DO NOTHING;

-- ─── Events ──────────────────────────────────────────────────────────────────
INSERT INTO platform.event_types (type, lane, description) VALUES
    ('policy.rule_created',       'domain',    'A policy rule was created'),
    ('policy.rule_updated',       'domain',    'A policy rule was updated'),
    ('policy.rule_retired',       'audit',     'A policy rule was retired'),
    ('policy.evaluated',          'domain',    'A policy was evaluated against an entity'),
    ('policy.violation_detected', 'audit',     'A policy violation was detected'),
    ('obligation.created',        'domain',    'An obligation was created from policy evaluation'),
    ('obligation.fulfilled',      'domain',    'An obligation was fulfilled'),
    ('obligation.violated',       'audit',     'An obligation was violated (overdue)'),
    ('obligation.waived',         'audit',     'An obligation was waived'),
    ('discovery.scan_started',    'domain',    'A discovery scan was started'),
    ('discovery.scan_completed',  'domain',    'A discovery scan completed'),
    ('discovery.scan_paused',     'domain',    'A discovery scan was paused'),
    ('discovery.pii_found',       'domain',    'PII was found during discovery scan'),
    ('discovery.permission_denied','audit',    'Discovery permission was denied by user')
ON CONFLICT (type) DO NOTHING;
