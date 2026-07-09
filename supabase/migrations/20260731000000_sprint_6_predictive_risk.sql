-- Migration: 20260731000000_sprint_6_predictive_risk.sql
-- Sprint 6: Predictive Compliance Risk Scoring. compliance_snapshot_history
-- already exists (20260718000000_sprint_12_snapshots.sql) but is only ever
-- written by the interactive, JWT-scoped compute-compliance-score function
-- (dead code today -- nothing calls it, see KNOWN_GAPS.md). This adds a
-- discriminator so a new, real, cron-driven daily snapshot job can write to
-- the same table without its rows being confused with the sparse/manual
-- ones, plus the table that stores the resulting rule-gated risk alerts.

ALTER TABLE public.compliance_snapshot_history
    ADD COLUMN IF NOT EXISTS snapshot_type TEXT NOT NULL DEFAULT 'manual'
        CHECK (snapshot_type IN ('manual', 'daily_trend'));

CREATE INDEX IF NOT EXISTS idx_compliance_snapshot_history_trend
    ON public.compliance_snapshot_history(tenant_id, snapshot_type, created_at DESC);

-- One row per (tenant, metric) rule-gated alert. "Rule-gated" means: this
-- row only ever gets created when a deterministic threshold check passes
-- (see _shared/trend_forecast.ts) -- never from a free-form AI decision.
CREATE TABLE IF NOT EXISTS public.compliance_risk_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
    metric TEXT NOT NULL CHECK (metric IN ('consent_expiry', 'retention_overdue', 'sla_breach')),
    current_value INT NOT NULL,
    projected_value INT NOT NULL,
    slope_per_day NUMERIC NOT NULL,
    forecast_days INT NOT NULL DEFAULT 30,
    data_point_count INT NOT NULL,
    message TEXT NOT NULL,
    action_href TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'acknowledged', 'resolved')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    acknowledged_at TIMESTAMPTZ,
    acknowledged_by UUID REFERENCES public.profiles(id),
    -- Accuracy tracking (Story 4): backfilled once forecast_days has
    -- elapsed, so forecast accuracy is measurable, not just asserted.
    target_date DATE NOT NULL,
    actual_value_at_target_date INT,
    actual_checked_at TIMESTAMPTZ
);

CREATE INDEX idx_compliance_risk_alerts_tenant_status
    ON public.compliance_risk_alerts(tenant_id, status, created_at DESC);
CREATE INDEX idx_compliance_risk_alerts_accuracy_pending
    ON public.compliance_risk_alerts(target_date) WHERE actual_checked_at IS NULL;

ALTER TABLE public.compliance_risk_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant admins view own risk alerts" ON public.compliance_risk_alerts
    FOR SELECT USING (
        tenant_id IN (
            SELECT tenant_id FROM public.profiles
            WHERE id = auth.uid() AND role IN ('enterprise_owner', 'enterprise_manager', 'solo_owner', 'super_admin')
        )
    );

-- Acknowledge/dismiss is the one tenant-side write -- everything else
-- (creation, accuracy backfill) is service-role only, from the cron job.
CREATE POLICY "Tenant admins acknowledge own risk alerts" ON public.compliance_risk_alerts
    FOR UPDATE USING (
        tenant_id IN (
            SELECT tenant_id FROM public.profiles
            WHERE id = auth.uid() AND role IN ('enterprise_owner', 'enterprise_manager', 'solo_owner', 'super_admin')
        )
    );

CREATE POLICY "Service role manages risk alerts" ON public.compliance_risk_alerts
    FOR ALL TO service_role USING (true) WITH CHECK (true);
