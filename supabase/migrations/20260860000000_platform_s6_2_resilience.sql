-- =============================================================================
-- Platform S6.2 — Resilience + Disaster Recovery
-- AI/R2/realtime/connector/job degradation drills; Postgres/R2/event-log/
-- key-boundary backup policy meets approved RPO/RTO; full restore and every
-- rebuildable projection equivalence drill pass.
-- =============================================================================

BEGIN;

-- ─── 1. degradation_states (global — no workspace_id) ───────────────────────

CREATE TABLE IF NOT EXISTS platform.degradation_states (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target        text NOT NULL CHECK (target IN ('ai_gateway','r2_storage','realtime_ws','connector_sync','job_queue')),
  mode          text NOT NULL DEFAULT 'healthy' CHECK (mode IN ('healthy','degraded','circuit_open','failover','manual_bypass')),
  reason        text,
  detected_at   timestamptz NOT NULL DEFAULT now(),
  resolved_at   timestamptz,
  acknowledged_by uuid,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.degradation_states ENABLE ROW LEVEL SECURITY;

-- ─── 2. drill_executions ────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.drill_executions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid REFERENCES public.workspaces(id),
  drill_type      text NOT NULL CHECK (drill_type IN ('failover','degradation','restore','projection_rebuild','chaos')),
  target          text NOT NULL,
  status          text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','running','passed','failed','cancelled')),
  started_at      timestamptz,
  completed_at    timestamptz,
  result_summary  text,
  initiated_by    uuid NOT NULL,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.drill_executions ENABLE ROW LEVEL SECURITY;

-- ─── 3. backup_policies ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.backup_policies (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target          text NOT NULL CHECK (target IN ('postgres','r2_objects','event_log','key_boundary','vault_metadata')),
  rpo_rto_class   text NOT NULL CHECK (rpo_rto_class IN ('critical_1h','standard_4h','relaxed_24h','archival_72h')),
  schedule_cron   text NOT NULL,
  retention_days  integer NOT NULL DEFAULT 30,
  enabled         boolean NOT NULL DEFAULT true,
  last_successful_at timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (target)
);
ALTER TABLE platform.backup_policies ENABLE ROW LEVEL SECURITY;

-- ─── 4. backup_records ──────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.backup_records (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  policy_id       uuid NOT NULL REFERENCES platform.backup_policies(id),
  target          text NOT NULL CHECK (target IN ('postgres','r2_objects','event_log','key_boundary','vault_metadata')),
  status          text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','in_progress','completed','failed','verified')),
  size_bytes      bigint,
  started_at      timestamptz NOT NULL DEFAULT now(),
  completed_at    timestamptz,
  verified_at     timestamptz,
  error_message   text,
  created_at      timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.backup_records ENABLE ROW LEVEL SECURITY;

-- ─── 5. restore_processes ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.restore_processes (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_record_id  uuid NOT NULL REFERENCES platform.backup_records(id),
  target            text NOT NULL CHECK (target IN ('postgres','r2_objects','event_log','key_boundary','vault_metadata')),
  stage             text NOT NULL DEFAULT 'initiated' CHECK (stage IN ('initiated','validating','restoring','verifying','completed','failed')),
  initiated_by      uuid NOT NULL,
  started_at        timestamptz NOT NULL DEFAULT now(),
  completed_at      timestamptz,
  error_message     text,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.restore_processes ENABLE ROW LEVEL SECURITY;

-- ─── Preferences ────────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('resilience_auto_drill_frequency', 'How often automated resilience drills run (e.g. daily, weekly)', 'text', 'weekly', 'advanced'),
  ('resilience_backup_retention_days', 'Number of days to retain backup records', 'number', '30', 'advanced'),
  ('resilience_rpo_class_default', 'Default RPO/RTO class for new backup policies', 'text', 'standard_4h', 'advanced'),
  ('resilience_notify_on_degradation', 'Notify workspace admins when degradation is detected', 'boolean', 'true', 'notification')
ON CONFLICT (key) DO NOTHING;

-- ─── Events ─────────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description)
VALUES
  ('resilience.degradation_detected', 1, 'domain', 'A degradation was detected on a target'),
  ('resilience.degradation_resolved', 1, 'domain', 'A degradation was resolved on a target'),
  ('resilience.circuit_opened', 1, 'audit', 'A circuit breaker was opened for a target'),
  ('resilience.circuit_closed', 1, 'audit', 'A circuit breaker was closed for a target'),
  ('resilience.drill_started', 1, 'domain', 'A resilience drill was started'),
  ('resilience.drill_passed', 1, 'domain', 'A resilience drill passed'),
  ('resilience.drill_failed', 1, 'audit', 'A resilience drill failed'),
  ('resilience.backup_started', 1, 'domain', 'A backup was started'),
  ('resilience.backup_completed', 1, 'domain', 'A backup completed successfully'),
  ('resilience.backup_failed', 1, 'audit', 'A backup failed'),
  ('resilience.restore_initiated', 1, 'audit', 'A restore process was initiated'),
  ('resilience.restore_completed', 1, 'audit', 'A restore process completed'),
  ('resilience.projection_verified', 1, 'audit', 'A projection equivalence was verified'),
  ('resilience.rpo_breached', 1, 'audit', 'An RPO/RTO target was breached')
ON CONFLICT (type) DO NOTHING;

COMMIT;
