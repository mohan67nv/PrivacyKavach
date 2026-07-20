-- =============================================================================
-- Platform S6.1 — Observability + Capacity
-- SLOs, performance budgets, crash reporting, lag metrics, load profiles,
-- and AI-cost-per-DAU observability.
-- =============================================================================

BEGIN;

-- ─── 1. slo_definitions ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.slo_definitions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id),
  name          text NOT NULL,
  slo_type      text NOT NULL CHECK (slo_type IN ('availability','latency_p50','latency_p99','error_rate','throughput')),
  target_value  numeric NOT NULL,
  window_hours  integer NOT NULL DEFAULT 24,
  enabled       boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.slo_definitions ENABLE ROW LEVEL SECURITY;

-- ─── 2. budget_entries ──────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.budget_entries (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id),
  domain        text NOT NULL CHECK (domain IN ('mobile_cold_start','mobile_frame','web_fcp','web_lcp','web_ttfb','bundle_size','ai_inference')),
  threshold_ms  numeric NOT NULL,
  status        text NOT NULL DEFAULT 'within' CHECK (status IN ('within','warning','breached','exempted')),
  current_value numeric NOT NULL DEFAULT 0,
  measured_at   timestamptz NOT NULL DEFAULT now(),
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.budget_entries ENABLE ROW LEVEL SECURITY;

-- ─── 3. crash_reports ───────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.crash_reports (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id),
  severity      text NOT NULL CHECK (severity IN ('low','medium','high','fatal')),
  error_class   text NOT NULL,
  message       text NOT NULL,
  stack_trace   text,
  device_info   text,
  resolved      boolean NOT NULL DEFAULT false,
  resolved_at   timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.crash_reports ENABLE ROW LEVEL SECURITY;

-- ─── 4. lag_metrics ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.lag_metrics (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id),
  source        text NOT NULL CHECK (source IN ('event_backbone','job_queue','search_index','hydration','rls_check')),
  lag_ms        numeric NOT NULL,
  threshold_ms  numeric NOT NULL,
  breached      boolean NOT NULL DEFAULT false,
  measured_at   timestamptz NOT NULL DEFAULT now(),
  created_at    timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.lag_metrics ENABLE ROW LEVEL SECURITY;

-- ─── 5. load_profiles ───────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.load_profiles (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id        uuid NOT NULL REFERENCES public.workspaces(id),
  tier                text NOT NULL CHECK (tier IN ('idle','normal','peak','stress','overload')),
  concurrent_users    integer NOT NULL DEFAULT 0,
  requests_per_second numeric NOT NULL DEFAULT 0,
  cpu_pct             numeric NOT NULL DEFAULT 0,
  memory_pct          numeric NOT NULL DEFAULT 0,
  measured_at         timestamptz NOT NULL DEFAULT now(),
  created_at          timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE platform.load_profiles ENABLE ROW LEVEL SECURITY;

-- ─── 6. Preferences ────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('observability_slo_window_hours', 'Default SLO evaluation window in hours', 'number', '24', 'advanced'),
  ('observability_budget_warning_pct', 'Budget warning threshold percentage', 'number', '80', 'advanced'),
  ('observability_lag_alert_ms', 'Lag alert threshold in milliseconds', 'number', '5000', 'notification'),
  ('observability_crash_notify', 'Notify on crash reports', 'boolean', 'true', 'notification')
ON CONFLICT (key) DO NOTHING;

-- ─── 7. Events ──────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description)
VALUES
  ('observability.slo_defined', 1, 'domain', 'An SLO was defined'),
  ('observability.slo_breached', 1, 'audit', 'An SLO target was breached'),
  ('observability.budget_set', 1, 'domain', 'A performance budget was set'),
  ('observability.budget_breached', 1, 'audit', 'A performance budget was breached'),
  ('observability.budget_warning', 1, 'domain', 'A performance budget is in warning state'),
  ('observability.trace_recorded', 1, 'analytics', 'A trace span was recorded'),
  ('observability.crash_reported', 1, 'audit', 'A crash was reported'),
  ('observability.crash_resolved', 1, 'domain', 'A crash was resolved'),
  ('observability.lag_detected', 1, 'audit', 'Event/job lag was detected'),
  ('observability.lag_resolved', 1, 'domain', 'Event/job lag was resolved'),
  ('observability.load_profile_changed', 1, 'domain', 'Load profile tier changed'),
  ('observability.ai_cost_recorded', 1, 'analytics', 'AI cost per DAU was recorded'),
  ('observability.capacity_alert', 1, 'audit', 'A capacity alert was raised'),
  ('observability.budget_exempted', 1, 'domain', 'A budget was exempted from enforcement')
ON CONFLICT (type) DO NOTHING;

COMMIT;
