-- =============================================================================
-- Platform S5.1 — Billing + Entitlements
-- Razorpay/e-mandates/web checkout/GST; 14-day no-card Pro trial; full lifecycle.
-- D13: meters AI/connectors/reports — NEVER documents.
-- =============================================================================

-- ─── subscriptions ───────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.subscriptions (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  plan          text NOT NULL DEFAULT 'free',
  period        text NOT NULL DEFAULT 'monthly'
                  CHECK (period IN ('monthly','annual')),
  status        text NOT NULL DEFAULT 'trialing'
                  CHECK (status IN ('trialing','active','past_due','cancelled','suspended','paused','expired')),
  checkout_mode text NOT NULL DEFAULT 'web'
                  CHECK (checkout_mode IN ('web','e_mandate','upi_autopay')),
  trial_ends_at   timestamptz,
  current_period_start timestamptz NOT NULL DEFAULT now(),
  current_period_end   timestamptz NOT NULL DEFAULT now() + interval '30 days',
  cancelled_at  timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_workspace ON platform.subscriptions(workspace_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON platform.subscriptions(status);

ALTER TABLE platform.subscriptions ENABLE ROW LEVEL SECURITY;

-- ─── payments ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.payments (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id         uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  subscription_id      uuid NOT NULL REFERENCES platform.subscriptions(id) ON DELETE CASCADE,
  amount_paise         bigint NOT NULL DEFAULT 0,
  currency             text NOT NULL DEFAULT 'INR',
  status               text NOT NULL DEFAULT 'pending'
                         CHECK (status IN ('pending','authorized','captured','failed','refunded','partially_refunded')),
  razorpay_payment_id  text,
  razorpay_order_id    text,
  refund_reason        text CHECK (refund_reason IS NULL OR refund_reason IN ('cancellation','billing_error','service_issue','duplicate_charge','other')),
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payments_workspace ON platform.payments(workspace_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON platform.payments(status);

ALTER TABLE platform.payments ENABLE ROW LEVEL SECURITY;

-- ─── invoices ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.invoices (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  subscription_id uuid NOT NULL REFERENCES platform.subscriptions(id) ON DELETE CASCADE,
  payment_id      uuid REFERENCES platform.payments(id),
  amount_paise    bigint NOT NULL DEFAULT 0,
  gst_gstin       text,
  gst_category    text CHECK (gst_category IS NULL OR gst_category IN ('cgst','sgst','igst','exempt')),
  gst_cgst_paise  bigint NOT NULL DEFAULT 0,
  gst_sgst_paise  bigint NOT NULL DEFAULT 0,
  gst_igst_paise  bigint NOT NULL DEFAULT 0,
  gst_total_tax_paise bigint NOT NULL DEFAULT 0,
  period_start    timestamptz NOT NULL,
  period_end      timestamptz NOT NULL,
  due_date        timestamptz NOT NULL,
  paid_at         timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_invoices_workspace ON platform.invoices(workspace_id);

ALTER TABLE platform.invoices ENABLE ROW LEVEL SECURITY;

-- ─── dunning_states ──────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.dunning_states (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  subscription_id uuid NOT NULL REFERENCES platform.subscriptions(id) ON DELETE CASCADE,
  stage           text NOT NULL DEFAULT 'grace_period'
                    CHECK (stage IN ('grace_period','first_reminder','second_reminder','final_notice','suspended')),
  attempts        int NOT NULL DEFAULT 0,
  next_retry_at   timestamptz,
  started_at      timestamptz NOT NULL DEFAULT now(),
  resolved_at     timestamptz
);

CREATE INDEX IF NOT EXISTS idx_dunning_workspace ON platform.dunning_states(workspace_id);
CREATE INDEX IF NOT EXISTS idx_dunning_stage ON platform.dunning_states(stage);

ALTER TABLE platform.dunning_states ENABLE ROW LEVEL SECURITY;

-- ─── meter_warnings ──────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.meter_warnings (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  metric        text NOT NULL CHECK (metric IN ('ai_analysis','reports','connectors')),
  level         text NOT NULL CHECK (level IN ('approaching_limit','at_limit','over_limit','reset')),
  current_usage bigint NOT NULL DEFAULT 0,
  limit_value   bigint NOT NULL DEFAULT 0,
  acknowledged  boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_meter_warnings_workspace ON platform.meter_warnings(workspace_id);

ALTER TABLE platform.meter_warnings ENABLE ROW LEVEL SECURITY;

-- ─── org_trial_requests ──────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS platform.org_trial_requests (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
  requested_by  uuid NOT NULL,
  org_name      text NOT NULL,
  org_size      int NOT NULL DEFAULT 1,
  status        text NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending','approved','rejected')),
  requested_at  timestamptz NOT NULL DEFAULT now(),
  decided_at    timestamptz
);

CREATE INDEX IF NOT EXISTS idx_org_trial_workspace ON platform.org_trial_requests(workspace_id);

ALTER TABLE platform.org_trial_requests ENABLE ROW LEVEL SECURITY;

-- ─── Preferences ─────────────────────────────────────────────────────────────

INSERT INTO public.preference_definitions (key, description, value_type, default_value, category)
VALUES
  ('billing_currency', 'Preferred billing currency (ISO 4217)', 'text', 'INR', 'advanced'),
  ('billing_auto_retry', 'Auto-retry failed payments', 'boolean', 'true', 'advanced'),
  ('billing_dunning_grace_days', 'Grace period days before dunning escalation', 'number', '3', 'advanced'),
  ('billing_meter_warning_threshold', 'Percentage of limit that triggers meter warning', 'number', '80', 'advanced')
ON CONFLICT (key) DO NOTHING;

-- ─── Event types ─────────────────────────────────────────────────────────────

INSERT INTO platform.event_types (type, version, lane, description)
VALUES
  ('billing.subscription_created', 1, 'domain', 'A billing subscription was created'),
  ('billing.subscription_activated', 1, 'domain', 'A billing subscription was activated'),
  ('billing.subscription_cancelled', 1, 'domain', 'A billing subscription was cancelled'),
  ('billing.subscription_suspended', 1, 'audit', 'A billing subscription was suspended'),
  ('billing.payment_captured', 1, 'domain', 'A payment was captured successfully'),
  ('billing.payment_failed', 1, 'domain', 'A payment failed'),
  ('billing.refund_issued', 1, 'audit', 'A refund was issued'),
  ('billing.dunning_started', 1, 'domain', 'Dunning process started for a subscription'),
  ('billing.dunning_escalated', 1, 'domain', 'Dunning escalated to next stage'),
  ('billing.dunning_resolved', 1, 'domain', 'Dunning resolved (payment received)'),
  ('billing.invoice_generated', 1, 'domain', 'An invoice was generated'),
  ('billing.meter_warning_issued', 1, 'domain', 'A meter usage warning was issued'),
  ('billing.meter_reset', 1, 'domain', 'Meter usage was reset for a new period'),
  ('billing.org_trial_requested', 1, 'domain', 'An organization trial was requested')
ON CONFLICT (type) DO NOTHING;
