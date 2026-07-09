/**
 * Function: compute-daily-trend-snapshot
 * Description: Sprint 6 (Predictive Compliance Risk Scoring). Meant to run
 * once daily via a Supabase Dashboard Cron Trigger (Edge Functions ->
 * compute-daily-trend-snapshot -> Add Cron Trigger, e.g. "0 2 * * *"), not
 * invoked by any user action. Not scheduled automatically by this
 * migration/deploy -- see docs/security/SECRETS_ROTATION_LOG.md for the
 * one manual setup step this needs (CRON_SECRET + the trigger itself).
 *
 * For every tenant:
 *   1. Snapshots three real, currently-trackable metrics (consent expiry,
 *      retention overdue, SLA breach counts) into compliance_snapshot_history.
 *   2. Runs a plain least-squares linear regression (_shared/trend_forecast.ts
 *      -- genuine statistics, not an ML model, nothing to train) over each
 *      metric's recent history.
 *   3. Only creates a compliance_risk_alerts row (and sends a push) if a
 *      deterministic threshold is crossed (evaluateRiskThreshold) --
 *      "rules decide, AI explains": no notification is ever fired from a
 *      free-form AI judgment call, only from this fixed numeric gate.
 *   4. Backfills accuracy (actual_value_at_target_date) for any alert whose
 *      forecast window has now elapsed, so forecast accuracy is measurable
 *      over time rather than just asserted.
 */
import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { createLogger } from "../_shared/logger.ts";
import { sendFCMNotification } from "../_shared/fcm.ts";
import {
  linearRegressionForecast,
  evaluateRiskThreshold,
  type SnapshotPoint,
} from "../_shared/trend_forecast.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-secret',
};

const FORECAST_DAYS = 30;
const RE_ALERT_COOLDOWN_DAYS = 7;

type MetricKey = 'consent_expiry' | 'retention_overdue' | 'sla_breach';

const METRIC_LABELS: Record<MetricKey, { noun: string; href: string | null }> = {
  consent_expiry: { noun: 'expired consents', href: null },
  retention_overdue: { noun: 'retention-overdue records', href: '/dashboard/vault' },
  sla_breach: { noun: 'overdue rights/grievance requests', href: '/dashboard/rights' },
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const logger = createLogger(req, 'system', 'cron');

  const cronSecret = Deno.env.get('CRON_SECRET');
  const providedSecret = req.headers.get('x-cron-secret');
  if (!cronSecret || providedSecret !== cronSecret) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: tenants, error: tenantsError } = await supabase
      .from('tenants')
      .select('id, compliance_score, business_name');
    if (tenantsError) throw tenantsError;

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();

    let snapshotsWritten = 0;
    let alertsCreated = 0;
    const errors: string[] = [];

    for (const tenant of tenants ?? []) {
      try {
        // Idempotency: skip if already snapshotted today for this tenant.
        const { count: existingToday } = await supabase
          .from('compliance_snapshot_history')
          .select('id', { count: 'exact', head: true })
          .eq('tenant_id', tenant.id)
          .eq('snapshot_type', 'daily_trend')
          .gte('created_at', todayStart);

        if (!existingToday || existingToday === 0) {
          const metrics = await computeMetrics(supabase, tenant.id);

          const { error: insertError } = await supabase.from('compliance_snapshot_history').insert({
            tenant_id: tenant.id,
            score: tenant.compliance_score ?? null,
            breakdown: metrics,
            snapshot_type: 'daily_trend',
          });
          if (insertError) throw insertError;
          snapshotsWritten++;
        }

        const created = await evaluateAndAlert(supabase, logger, tenant.id, tenant.business_name);
        alertsCreated += created;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        logger.error('trend_snapshot_tenant_failed', err, { tenant_id: tenant.id });
        errors.push(`${tenant.id}: ${message}`);
      }
    }

    const accuracyBackfilled = await backfillAccuracy(supabase, logger);

    logger.info('trend_snapshot_completed', { snapshotsWritten, alertsCreated, accuracyBackfilled, errorCount: errors.length });

    return new Response(JSON.stringify({
      success: true,
      tenantsProcessed: tenants?.length ?? 0,
      snapshotsWritten,
      alertsCreated,
      accuracyBackfilled,
      errors,
    }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    logger.error('trend_snapshot_failed', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

async function computeMetrics(supabase: any, tenantId: string): Promise<Record<MetricKey, number>> {
  const nowIso = new Date().toISOString();

  const [consentExpiry, retentionOverdue, rightsOverdue, grievanceOverdue] = await Promise.all([
    supabase.from('consent_artifacts').select('id', { count: 'exact', head: true })
      .eq('tenant_id', tenantId).eq('status', 'expired'),
    supabase.from('pii_inventory').select('id', { count: 'exact', head: true })
      .eq('tenant_id', tenantId).not('retention_until', 'is', null).lt('retention_until', nowIso).is('deleted_at', null),
    supabase.from('rights_requests').select('id', { count: 'exact', head: true })
      .eq('tenant_id', tenantId).eq('status', 'overdue'),
    supabase.from('grievance_tickets').select('id', { count: 'exact', head: true })
      .eq('tenant_id', tenantId).eq('status', 'OVERDUE'),
  ]);

  return {
    consent_expiry: consentExpiry.count ?? 0,
    retention_overdue: retentionOverdue.count ?? 0,
    sla_breach: (rightsOverdue.count ?? 0) + (grievanceOverdue.count ?? 0),
  };
}

async function evaluateAndAlert(supabase: any, logger: any, tenantId: string, businessName: string | null): Promise<number> {
  // 60 days of daily_trend history is plenty for a 30-day forecast without
  // an unbounded query on tenants with a long history.
  const sinceIso = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString();
  const { data: history } = await supabase
    .from('compliance_snapshot_history')
    .select('breakdown, created_at')
    .eq('tenant_id', tenantId)
    .eq('snapshot_type', 'daily_trend')
    .gte('created_at', sinceIso)
    .order('created_at', { ascending: true });

  if (!history || history.length === 0) return 0;

  const firstDate = new Date(history[0].created_at).getTime();
  let created = 0;

  for (const metric of Object.keys(METRIC_LABELS) as MetricKey[]) {
    const points: SnapshotPoint[] = history
      .filter((row: any) => typeof row.breakdown?.[metric] === 'number')
      .map((row: any) => ({
        dayOffset: Math.floor((new Date(row.created_at).getTime() - firstDate) / (24 * 60 * 60 * 1000)),
        value: row.breakdown[metric],
      }));

    const forecast = linearRegressionForecast(points, FORECAST_DAYS);
    const risk = evaluateRiskThreshold(forecast);
    if (!risk.triggered) continue;

    // Cooldown: don't re-alert on the same worsening trend every single day.
    const cooldownStart = new Date(Date.now() - RE_ALERT_COOLDOWN_DAYS * 24 * 60 * 60 * 1000).toISOString();
    const { count: recentAlert } = await supabase
      .from('compliance_risk_alerts')
      .select('id', { count: 'exact', head: true })
      .eq('tenant_id', tenantId)
      .eq('metric', metric)
      .eq('status', 'active')
      .gte('created_at', cooldownStart);

    if (recentAlert && recentAlert > 0) continue;

    const label = METRIC_LABELS[metric];
    const targetDate = new Date(Date.now() + FORECAST_DAYS * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const message = `You're on track for ${forecast.projectedValue} ${label.noun} in ${FORECAST_DAYS} days at this rate — fix the ${forecast.currentValue} already outstanding now.`;

    const { error: alertError } = await supabase.from('compliance_risk_alerts').insert({
      tenant_id: tenantId,
      metric,
      current_value: forecast.currentValue,
      projected_value: forecast.projectedValue,
      slope_per_day: forecast.slopePerDay,
      forecast_days: FORECAST_DAYS,
      data_point_count: forecast.dataPointCount,
      message,
      action_href: label.href,
      target_date: targetDate,
    });

    if (alertError) {
      logger.error('risk_alert_insert_failed', alertError, { tenant_id: tenantId, metric });
      continue;
    }
    created++;

    await notifyTenantAdmins(supabase, logger, tenantId, businessName, message);
  }

  return created;
}

async function notifyTenantAdmins(supabase: any, logger: any, tenantId: string, businessName: string | null, message: string) {
  const { data: admins } = await supabase
    .from('profiles')
    .select('fcm_token')
    .eq('tenant_id', tenantId)
    .in('role', ['enterprise_owner', 'enterprise_manager', 'solo_owner'])
    .not('fcm_token', 'is', null);

  for (const admin of admins ?? []) {
    const result = await sendFCMNotification(admin.fcm_token, {
      type: 'compliance_risk_alert',
      title: `Rising compliance risk${businessName ? ` — ${businessName}` : ''}`,
      body: message,
    });
    if (!result.success) {
      logger.warn('risk_alert_fcm_failed', { tenant_id: tenantId, error: result.error });
    }
  }
}

async function backfillAccuracy(supabase: any, logger: any): Promise<number> {
  const today = new Date().toISOString().slice(0, 10);
  const { data: dueAlerts } = await supabase
    .from('compliance_risk_alerts')
    .select('id, tenant_id, metric')
    .is('actual_checked_at', null)
    .lte('target_date', today);

  let backfilled = 0;
  for (const alert of dueAlerts ?? []) {
    try {
      const metrics = await computeMetrics(supabase, alert.tenant_id);
      const actual = metrics[alert.metric as MetricKey];
      const { error } = await supabase
        .from('compliance_risk_alerts')
        .update({ actual_value_at_target_date: actual, actual_checked_at: new Date().toISOString() })
        .eq('id', alert.id);
      if (error) throw error;
      backfilled++;
    } catch (err) {
      logger.error('accuracy_backfill_failed', err, { alert_id: alert.id });
    }
  }
  return backfilled;
}
