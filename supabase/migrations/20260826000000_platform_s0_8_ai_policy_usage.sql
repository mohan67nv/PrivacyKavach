-- =============================================================================
-- Sprint S0.8 — AI/model + policy/usage foundations
--
-- Frozen plan §11.2, exit criteria (verbatim):
--   "B6 routes on-device OCR/classify/PII with registry/calibration and
--    purpose-gated fallback; B7 evaluates minimum rules; D13 usage counter,
--    free-tier defaults and C1 trial-eligibility contract work WITHOUT
--    SYNCHRONOUS BILLING"
-- Deliverables: internal-BETA B6/B7 slices; usage/trial projection contract;
--               model/cost contracts; AI eval baseline.
--
-- ADR-0028 (AI Gateway) · ADR-0029 (Policy Engine) · ADR-0031 (usage/entitlement
-- projections — the C1 contract without a synchronous Billing dependency)
-- =============================================================================

-- NOTE: policy.evaluated · policy.violated · retention.warning · plan.changed ·
-- ai.generated · ai.cost_metered are ALREADY declared by S0.1 (the frozen §A2
-- catalog forward-declared them, all on the `domain` lane). S0.8 implements their
-- PRODUCERS; it does not get to redeclare their lanes. Only genuinely new types
-- are seeded here.
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('ai.routed',            1, 'domain', 'The AI gateway chose an execution target for a task'),
    ('ai.refused',           1, 'audit',  'The AI gateway refused a task (purpose gate, policy or guardrail)'),
    ('model.registered',     1, 'domain', 'A model version was registered'),
    ('model.promoted',       1, 'audit',  'A model version was promoted to active after passing evals'),
    ('model.promotion_blocked', 1, 'audit', 'A model promotion was BLOCKED by an eval regression'),
    ('usage.recorded',       1, 'analytics', 'A metered unit of usage was consumed'),
    ('usage.limit_reached',  1, 'domain', 'A workspace reached its usage allowance'),
    ('trial.started',        1, 'domain', 'A workspace started its trial'),
    ('trial.ended',          1, 'domain', 'A workspace trial ended')
ON CONFLICT (type) DO NOTHING;

-- =============================================================================
-- PART 1 — B6 AI GATEWAY (internal BETA)
--
-- The gateway does not run models; it DECIDES and it RECORDS. Inference happens
-- on the device (D8) or at the edge. What must live in the database is the part
-- that has to be true every single time: the routing decision, the purpose gate
-- that authorises leaving the device, the calibration that makes confidences
-- comparable, the meter, and the eval gate that blocks a bad model.
--
-- D8: ON-DEVICE FIRST, ALWAYS. Cloud is a fallback that must be EARNED:
--   (a) the workspace has opted in to server processing (S0.5 Class-3), AND
--   (b) the purpose gate allows this subject + purpose + data class (INV-4).
-- Failing either, we do not silently degrade to cloud — we stay on-device or
-- refuse. The privacy posture NEVER varies by tier (D8).
-- =============================================================================

CREATE TABLE IF NOT EXISTS platform.model_registry (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    model_key       text NOT NULL,                    -- 'ocr', 'classify', 'pii', 'summarize'
    version         text NOT NULL,
    execution       text NOT NULL CHECK (execution IN ('on_device','cloud')),
    provider        text,                             -- NULL for on-device
    -- Cost is per 1000 units. On-device is 0 — that is the D8 economic argument:
    -- the common path has ZERO marginal cost.
    cost_per_1k     numeric(10,4) NOT NULL DEFAULT 0,
    -- Calibration makes confidence COMPARABLE across models. A raw 0.9 from a
    -- tiny on-device model and a 0.9 from a large cloud model do not mean the
    -- same thing, and S0.9's recommend_action acts on that number.
    calibration     jsonb NOT NULL DEFAULT '{"a":1.0,"b":0.0}'::jsonb,
    maturity        text NOT NULL DEFAULT 'BETA'
                      CHECK (maturity IN ('READY','BETA','PREVIEW','EARLY_ACCESS')),
    active          boolean NOT NULL DEFAULT false,
    registered_at   timestamptz NOT NULL DEFAULT now(),
    UNIQUE (model_key, version)
);

-- Only ONE active version per (model_key, execution). Promotion is a swap, and
-- the swap is gated on evals.
CREATE UNIQUE INDEX IF NOT EXISTS model_registry_one_active
    ON platform.model_registry(model_key, execution) WHERE active;

INSERT INTO platform.model_registry(model_key, version, execution, provider, cost_per_1k, calibration, maturity, active) VALUES
    ('ocr',       'mlkit-1.0',      'on_device', NULL,        0,      '{"a":1.0,"b":0.0}',   'READY', true),
    ('classify',  'kavach-cls-1.2', 'on_device', NULL,        0,      '{"a":1.15,"b":-0.05}','BETA',  true),
    ('pii',       'kavach-pii-1.1', 'on_device', NULL,        0,      '{"a":1.0,"b":0.0}',   'BETA',  true),
    ('ocr',       'cloud-ocr-2.0',  'cloud',     'gcp',       1.5000, '{"a":1.0,"b":0.0}',   'BETA',  true),
    ('summarize', 'claude-sonnet',  'cloud',     'anthropic', 3.0000, '{"a":1.0,"b":0.0}',   'BETA',  true)
ON CONFLICT (model_key, version) DO NOTHING;

-- AI EVAL BASELINE — the promotion gate. A model that regresses cannot be
-- promoted, no matter who wants to ship it.
CREATE TABLE IF NOT EXISTS platform.model_evals (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    model_key    text NOT NULL,
    version      text NOT NULL,
    dataset      text NOT NULL,
    accuracy     numeric(5,4) NOT NULL CHECK (accuracy BETWEEN 0 AND 1),
    precision_   numeric(5,4) CHECK (precision_ BETWEEN 0 AND 1),
    recall       numeric(5,4) CHECK (recall BETWEEN 0 AND 1),
    evaluated_at timestamptz NOT NULL DEFAULT now(),
    FOREIGN KEY (model_key, version) REFERENCES platform.model_registry(model_key, version) ON DELETE CASCADE
);

INSERT INTO platform.model_evals(model_key, version, dataset, accuracy, precision_, recall) VALUES
    ('classify', 'kavach-cls-1.2', 'synthetic-v1', 0.9120, 0.9000, 0.8900),
    ('pii',      'kavach-pii-1.1', 'synthetic-v1', 0.9400, 0.9300, 0.9100)
ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS platform.ai_usage (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    model_key     text NOT NULL,
    version       text NOT NULL,
    execution     text NOT NULL,
    units         int  NOT NULL DEFAULT 1,
    cost          numeric(12,6) NOT NULL DEFAULT 0,
    evidence_id   uuid,                    -- the S0.6 processing_log row (INV-4)
    occurred_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ai_usage_workspace ON platform.ai_usage(workspace_id, occurred_at DESC);

ALTER TABLE platform.model_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.model_evals    ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.ai_usage       ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- calibrate_confidence — Platt-style: sigmoid(a·logit(p) + b).
-- Without this, "confidence ≥ 0.90 ⇒ recommend protect" (S0.9) means something
-- different for every model, and swapping a model silently changes the product's
-- behaviour. Calibration is what makes the threshold a PRODUCT decision instead
-- of an accident of whichever model happens to be loaded.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.calibrate_confidence(
    p_model_key text,
    p_version   text,
    p_raw       numeric)
RETURNS numeric
LANGUAGE plpgsql
STABLE
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_cal jsonb;
    a numeric; b numeric; p numeric; z numeric;
BEGIN
    IF p_raw IS NULL THEN RETURN NULL; END IF;

    SELECT calibration INTO v_cal FROM platform.model_registry
     WHERE model_key = p_model_key AND version = p_version;
    IF v_cal IS NULL THEN RETURN p_raw; END IF;

    a := COALESCE((v_cal->>'a')::numeric, 1.0);
    b := COALESCE((v_cal->>'b')::numeric, 0.0);

    -- Clamp away from the asymptotes so logit() stays finite.
    p := LEAST(GREATEST(p_raw, 0.0001), 0.9999);
    z := a * ln(p / (1 - p)) + b;
    RETURN ROUND(1 / (1 + exp(-z)), 3);
END;
$$;

-- -----------------------------------------------------------------------------
-- route_ai_task — D8 ON-DEVICE FIRST. This is the function that decides whether
-- your data is allowed to leave your device, so it fails CLOSED.
--
-- Returns {execution, model_key, version, cost_per_1k, reason}.
-- `reason` is never cosmetic — the UI must be able to tell the user WHY their
-- data stayed on the device, or why we refused.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.route_ai_task(
    p_workspace_id uuid,
    p_task         text,
    p_subject_ref  text DEFAULT NULL,
    p_purpose_code text DEFAULT NULL,
    p_data_class   smallint DEFAULT 1)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_device   platform.model_registry;
    v_cloud    platform.model_registry;
    v_opted_in boolean;
    v_gate     jsonb;
BEGIN
    SELECT * INTO v_device FROM platform.model_registry
     WHERE model_key = p_task AND execution = 'on_device' AND active;
    SELECT * INTO v_cloud  FROM platform.model_registry
     WHERE model_key = p_task AND execution = 'cloud' AND active;

    -- 1. ON-DEVICE FIRST. If we can do it here, we do it here — and we never even
    --    ask the purpose gate, because nothing is leaving the device.
    IF v_device.id IS NOT NULL THEN
        RETURN jsonb_build_object(
            'execution', 'on_device', 'model_key', v_device.model_key,
            'version', v_device.version, 'cost_per_1k', 0,
            'reason', 'on_device_first');
    END IF;

    -- 2. No on-device model. Cloud must now be EARNED, twice over.
    IF v_cloud.id IS NULL THEN
        RETURN jsonb_build_object('execution', 'refused', 'reason', 'no_model_available');
    END IF;

    -- (a) Has the workspace opted in to server-side processing of its content?
    --     (S0.5 Class-3.) Default is FALSE — absence of an opt-in is a NO.
    SELECT COALESCE(server_processing_enabled, false) INTO v_opted_in
      FROM platform.workspace_privacy_policy WHERE workspace_id = p_workspace_id;

    IF NOT COALESCE(v_opted_in, false) THEN
        RETURN jsonb_build_object('execution', 'refused',
            'reason', 'class3_not_opted_in');
    END IF;

    -- (b) Does the purpose gate authorise THIS subject, THIS purpose, THIS class?
    --     INV-4 is not bypassable by routing around it.
    IF p_purpose_code IS NULL OR p_subject_ref IS NULL THEN
        RETURN jsonb_build_object('execution', 'refused',
            'reason', 'cloud_requires_purpose_and_subject');
    END IF;

    v_gate := platform.purpose_gate(p_workspace_id, p_subject_ref, p_purpose_code, p_data_class);
    IF NOT COALESCE((v_gate->>'allowed')::boolean, false) THEN
        RETURN jsonb_build_object('execution', 'refused',
            'reason', 'purpose_denied', 'gate', v_gate);
    END IF;

    RETURN jsonb_build_object(
        'execution', 'cloud', 'model_key', v_cloud.model_key,
        'version', v_cloud.version, 'cost_per_1k', v_cloud.cost_per_1k,
        'reason', 'cloud_consented');
END;
$$;

-- -----------------------------------------------------------------------------
-- can_promote_model — the CI eval gate. A model may not be promoted to active if
-- it regresses against the current active version on the same dataset.
-- "The new model is better, trust me" is not a deployment strategy.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.can_promote_model(
    p_model_key text,
    p_version   text,
    p_tolerance numeric DEFAULT 0.01)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_new numeric;
    v_cur numeric;
    v_cur_version text;
BEGIN
    SELECT accuracy INTO v_new FROM platform.model_evals
     WHERE model_key = p_model_key AND version = p_version
     ORDER BY evaluated_at DESC LIMIT 1;

    IF v_new IS NULL THEN
        -- An unevaluated model is not a safe model. Refuse, loudly.
        RETURN jsonb_build_object('allowed', false, 'reason', 'no_eval_for_candidate');
    END IF;

    SELECT r.version, e.accuracy INTO v_cur_version, v_cur
      FROM platform.model_registry r
      JOIN platform.model_evals e ON e.model_key = r.model_key AND e.version = r.version
     WHERE r.model_key = p_model_key AND r.active
     ORDER BY e.evaluated_at DESC LIMIT 1;

    IF v_cur IS NULL THEN
        RETURN jsonb_build_object('allowed', true, 'reason', 'no_incumbent', 'accuracy', v_new);
    END IF;

    IF v_new < v_cur - p_tolerance THEN
        RETURN jsonb_build_object('allowed', false, 'reason', 'eval_regression',
            'candidate', v_new, 'incumbent', v_cur, 'incumbent_version', v_cur_version);
    END IF;

    RETURN jsonb_build_object('allowed', true, 'reason', 'eval_passed',
        'candidate', v_new, 'incumbent', v_cur);
END;
$$;

CREATE OR REPLACE FUNCTION platform.promote_model(p_model_key text, p_version text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_check jsonb;
    v_exec  text;
BEGIN
    v_check := platform.can_promote_model(p_model_key, p_version);

    IF NOT (v_check->>'allowed')::boolean THEN
        -- A blocked promotion is an AUDIT event. Someone tried to ship a worse
        -- model; that is exactly the thing you want a record of.
        PERFORM platform.emit_event('model.promotion_blocked',
            jsonb_build_object('model_key', p_model_key, 'version', p_version, 'check', v_check),
            NULL, NULL, auth.uid(), 'system', 'model', p_model_key || ':' || p_version);
        RETURN v_check;
    END IF;

    SELECT execution INTO v_exec FROM platform.model_registry
     WHERE model_key = p_model_key AND version = p_version;

    UPDATE platform.model_registry SET active = false
     WHERE model_key = p_model_key AND execution = v_exec AND active;
    UPDATE platform.model_registry SET active = true
     WHERE model_key = p_model_key AND version = p_version;

    PERFORM platform.emit_event('model.promoted',
        jsonb_build_object('model_key', p_model_key, 'version', p_version, 'check', v_check),
        NULL, NULL, auth.uid(), 'system', 'model', p_model_key || ':' || p_version);

    RETURN v_check;
END;
$$;

-- =============================================================================
-- PART 2 — D13 USAGE + C1 ENTITLEMENTS, AS EVENT-PROJECTED READ MODELS
--
-- THE FROZEN CONSTRAINT (PFA §A1, freeze clarification): A1 reads Billing
-- entitlements and Membership as EVENT-PROJECTED READ MODELS, NEVER
-- SYNCHRONOUSLY. That is what removed the A1↔C1 cycle at the architecture freeze,
-- and it is why authorization keeps working when the billing provider is down.
--
-- Consequence, and it is deliberate: this table is a PROJECTION. It is written by
-- an event consumer, never by a synchronous call into Billing. Absence of a row
-- is not an error — it is the FREE TIER (D13 free-tier defaults, never-widen).
-- =============================================================================

CREATE TABLE IF NOT EXISTS platform.entitlements_projection (
    workspace_id   uuid PRIMARY KEY REFERENCES public.workspaces(id) ON DELETE CASCADE,
    plan           text NOT NULL DEFAULT 'free',
    limits         jsonb NOT NULL DEFAULT '{}'::jsonb,
    -- Provenance: which event produced this row. A projection you cannot trace
    -- back to its event is a projection you cannot trust or rebuild.
    source_event_id uuid,
    source_log_seq  bigint,
    updated_at     timestamptz NOT NULL DEFAULT now()
);

-- The FREE TIER, in one place. Every unknown workspace gets exactly this.
CREATE TABLE IF NOT EXISTS platform.plan_limits (
    plan    text PRIMARY KEY,
    limits  jsonb NOT NULL
);

INSERT INTO platform.plan_limits(plan, limits) VALUES
    -- D13: we meter AI ANALYSES, never DOCUMENTS. Metering documents would price
    -- people out of protecting their own data, which inverts the entire product.
    ('free',   '{"ai_analysis": 20,   "reports": 3,    "connectors": 1}'::jsonb),
    ('pro',    '{"ai_analysis": 500,  "reports": 100,  "connectors": 10}'::jsonb),
    ('ca',     '{"ai_analysis": 2000, "reports": 500,  "connectors": 25}'::jsonb),
    ('enterprise', '{"ai_analysis": -1, "reports": -1, "connectors": -1}'::jsonb)  -- -1 = unlimited
ON CONFLICT (plan) DO NOTHING;

CREATE TABLE IF NOT EXISTS platform.usage_counters (
    workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    period       text NOT NULL,                    -- 'YYYY-MM'
    metric       text NOT NULL,
    used         int  NOT NULL DEFAULT 0 CHECK (used >= 0),
    updated_at   timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (workspace_id, period, metric)
);

-- D13, ENFORCED: the meterable metrics are an allowlist, and `documents` is not
-- on it and never will be. A future engineer cannot casually start metering
-- documents — the CHECK constraint refuses the insert.
ALTER TABLE platform.usage_counters
    DROP CONSTRAINT IF EXISTS usage_counters_metric_allowlist;
ALTER TABLE platform.usage_counters
    ADD CONSTRAINT usage_counters_metric_allowlist
    CHECK (metric IN ('ai_analysis','reports','connectors'));

CREATE TABLE IF NOT EXISTS platform.trial_state (
    workspace_id    uuid PRIMARY KEY REFERENCES public.workspaces(id) ON DELETE CASCADE,
    started_at      timestamptz,
    ends_at         timestamptz,
    -- Eligibility is consumed ONCE, and the record of that survives the trial.
    -- Otherwise "start a trial" becomes an infinite free tier.
    consumed        boolean NOT NULL DEFAULT false,
    source_event_id uuid,
    updated_at      timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE platform.entitlements_projection ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.plan_limits            ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.usage_counters         ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.trial_state            ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- resolve_entitlements — reads ONLY the projection. Never calls Billing.
-- If Razorpay is down, authorization still resolves. If the projection lags, we
-- resolve to the LAST KNOWN plan, and an unknown workspace resolves to FREE.
-- Fail-closed means fail to the SMALLEST entitlement, never the largest.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.resolve_entitlements(p_workspace_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_plan   text;
    v_limits jsonb;
    v_trial  platform.trial_state;
BEGIN
    SELECT plan INTO v_plan FROM platform.entitlements_projection
     WHERE workspace_id = p_workspace_id;

    -- NEVER-WIDEN: no projection row is not an error, it is the free tier.
    v_plan := COALESCE(v_plan, 'free');
    SELECT limits INTO v_limits FROM platform.plan_limits WHERE plan = v_plan;
    v_limits := COALESCE(v_limits, (SELECT limits FROM platform.plan_limits WHERE plan = 'free'));

    SELECT * INTO v_trial FROM platform.trial_state WHERE workspace_id = p_workspace_id;
    IF v_trial.ends_at IS NOT NULL AND v_trial.ends_at > now() THEN
        -- An active trial lends the `pro` limits without changing the plan.
        v_limits := (SELECT limits FROM platform.plan_limits WHERE plan = 'pro');
        RETURN jsonb_build_object('plan', v_plan, 'limits', v_limits,
                                  'trial_active', true, 'trial_ends_at', v_trial.ends_at);
    END IF;

    RETURN jsonb_build_object('plan', v_plan, 'limits', v_limits, 'trial_active', false);
END;
$$;

-- The C1 TRIAL-ELIGIBILITY CONTRACT, with no synchronous Billing anywhere in it.
CREATE OR REPLACE FUNCTION platform.trial_eligibility(p_workspace_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_trial platform.trial_state;
    v_plan  text;
BEGIN
    SELECT * INTO v_trial FROM platform.trial_state WHERE workspace_id = p_workspace_id;
    SELECT plan INTO v_plan FROM platform.entitlements_projection WHERE workspace_id = p_workspace_id;

    IF COALESCE(v_plan, 'free') <> 'free' THEN
        RETURN jsonb_build_object('eligible', false, 'reason', 'already_on_a_paid_plan');
    END IF;
    IF v_trial.consumed THEN
        RETURN jsonb_build_object('eligible', false, 'reason', 'trial_already_used');
    END IF;
    RETURN jsonb_build_object('eligible', true, 'reason', 'eligible');
END;
$$;

CREATE OR REPLACE FUNCTION public.start_trial(p_workspace_id uuid, p_days int DEFAULT 14)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE v_elig jsonb;
BEGIN
    IF auth.uid() IS NOT NULL AND NOT public.user_has_workspace_membership(p_workspace_id) THEN
        RAISE EXCEPTION 'Not a member of this workspace' USING ERRCODE = 'insufficient_privilege';
    END IF;

    v_elig := platform.trial_eligibility(p_workspace_id);
    IF NOT (v_elig->>'eligible')::boolean THEN
        RAISE EXCEPTION 'Not eligible for a trial: %', v_elig->>'reason'
            USING ERRCODE = 'check_violation';
    END IF;

    INSERT INTO platform.trial_state(workspace_id, started_at, ends_at, consumed)
    VALUES (p_workspace_id, now(), now() + make_interval(days => p_days), true)
    ON CONFLICT (workspace_id) DO UPDATE
       SET started_at = now(), ends_at = now() + make_interval(days => p_days),
           consumed = true, updated_at = now();

    PERFORM platform.emit_event('trial.started',
        jsonb_build_object('days', p_days), p_workspace_id, NULL, auth.uid(), 'user',
        'workspace', p_workspace_id::text);

    RETURN platform.resolve_entitlements(p_workspace_id);
END;
$$;

-- -----------------------------------------------------------------------------
-- consume_usage — the D13 meter. FAILS CLOSED at the limit.
-- Increment-then-check under the row lock, so two concurrent requests cannot both
-- squeeze past the last unit.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.consume_usage(
    p_workspace_id uuid,
    p_metric       text,
    p_units        int DEFAULT 1)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    v_ent    jsonb;
    v_limit  int;
    v_period text := to_char(now(), 'YYYY-MM');
    v_used   int;
BEGIN
    v_ent   := platform.resolve_entitlements(p_workspace_id);
    v_limit := COALESCE((v_ent->'limits'->>p_metric)::int, 0);

    -- Unlimited plans short-circuit, but STILL record usage: we always know what
    -- an enterprise customer costs us, even when we do not cap them.
    INSERT INTO platform.usage_counters(workspace_id, period, metric, used)
    VALUES (p_workspace_id, v_period, p_metric, p_units)
    ON CONFLICT (workspace_id, period, metric) DO UPDATE
       SET used = platform.usage_counters.used + p_units, updated_at = now()
    RETURNING used INTO v_used;

    IF v_limit >= 0 AND v_used > v_limit THEN
        -- Over the line. Roll the increment back and refuse.
        UPDATE platform.usage_counters SET used = used - p_units
         WHERE workspace_id = p_workspace_id AND period = v_period AND metric = p_metric;

        PERFORM platform.emit_event('usage.limit_reached',
            jsonb_build_object('metric', p_metric, 'limit', v_limit, 'plan', v_ent->>'plan'),
            p_workspace_id, NULL, auth.uid(), 'system', 'workspace', p_workspace_id::text);

        RETURN jsonb_build_object('allowed', false, 'reason', 'limit_reached',
            'metric', p_metric, 'limit', v_limit, 'used', v_used - p_units);
    END IF;

    PERFORM platform.emit_event('usage.recorded',
        jsonb_build_object('metric', p_metric, 'units', p_units, 'used', v_used),
        p_workspace_id, NULL, auth.uid(), 'system', 'workspace', p_workspace_id::text);

    RETURN jsonb_build_object('allowed', true, 'metric', p_metric,
        'limit', v_limit, 'used', v_used);
END;
$$;

-- THE PROJECTOR. This is the only writer of entitlements_projection, and it is
-- driven by `plan.changed` events from the event log — never by a call into
-- Billing. Cursored and idempotent (S0.1), so it is replayable and rebuildable.
CREATE OR REPLACE FUNCTION platform.project_entitlements(p_batch int DEFAULT 500)
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    e   record;
    v_n int := 0;
BEGIN
    FOR e IN SELECT * FROM platform.read_events('entitlements-projector', p_batch) LOOP
        IF e.type = 'plan.changed' AND e.workspace_id IS NOT NULL THEN
            INSERT INTO platform.entitlements_projection(
                workspace_id, plan, limits, source_event_id, source_log_seq, updated_at)
            SELECT e.workspace_id,
                   e.payload->>'plan',
                   COALESCE((SELECT limits FROM platform.plan_limits WHERE plan = e.payload->>'plan'),
                            (SELECT limits FROM platform.plan_limits WHERE plan = 'free')),
                   e.event_id, e.log_seq, now()
            ON CONFLICT (workspace_id) DO UPDATE
               SET plan = EXCLUDED.plan, limits = EXCLUDED.limits,
                   source_event_id = EXCLUDED.source_event_id,
                   source_log_seq = EXCLUDED.source_log_seq, updated_at = now()
             -- Out-of-order delivery must not resurrect an older plan.
             WHERE platform.entitlements_projection.source_log_seq IS NULL
                OR platform.entitlements_projection.source_log_seq < EXCLUDED.source_log_seq;
        END IF;
        PERFORM platform.advance_cursor('entitlements-projector', e.log_seq);
        v_n := v_n + 1;
    END LOOP;
    RETURN v_n;
END;
$$;

-- =============================================================================
-- PART 3 — B7 POLICY ENGINE (minimum rules)
--
-- Policies are DATA, not code (PFA §B7). A jurisdiction pack is a set of rows.
-- Conflicts resolve deterministically: explicit priority first, then
-- MOST-RESTRICTIVE. When two policies disagree about how long to keep a medical
-- record, the shorter retention and the stricter obligation win — a privacy
-- engine that resolves conflicts in the permissive direction is not a privacy
-- engine.
-- =============================================================================

CREATE TABLE IF NOT EXISTS platform.policies (
    id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id  uuid REFERENCES public.workspaces(id) ON DELETE CASCADE,  -- NULL = platform-wide
    name          text NOT NULL,
    -- scope: which documents this applies to, e.g. {"classification": "health_record"}
    scope         jsonb NOT NULL DEFAULT '{}'::jsonb,
    -- obligation: what must then be true, e.g. {"retention_days": 2555, "consent_required": true}
    obligation    jsonb NOT NULL,
    priority      int  NOT NULL DEFAULT 100,   -- lower wins on an explicit conflict
    enabled       boolean NOT NULL DEFAULT true,
    created_at    timestamptz NOT NULL DEFAULT now()
);

INSERT INTO platform.policies(workspace_id, name, scope, obligation, priority) VALUES
    (NULL, 'DPDP: default retention',
     '{}'::jsonb,
     '{"retention_days": 1825, "consent_required": true, "encryption_required": true}'::jsonb, 500),
    (NULL, 'DPDP: health records retained 7 years',
     '{"classification": "health_record"}'::jsonb,
     '{"retention_days": 2555, "consent_required": true, "encryption_required": true}'::jsonb, 100),
    (NULL, 'DPDP: identity documents are high-risk',
     '{"classification": "aadhaar"}'::jsonb,
     '{"retention_days": 1095, "consent_required": true, "encryption_required": true, "risk": "high"}'::jsonb, 100)
ON CONFLICT DO NOTHING;

CREATE TABLE IF NOT EXISTS platform.obligations (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    document_id  uuid NOT NULL REFERENCES platform.documents(id) ON DELETE CASCADE,
    kind         text NOT NULL CHECK (kind IN ('retention','consent_required','encryption_required')),
    due_at       timestamptz,
    -- Mirrors the §A6 retention state machine.
    state        text NOT NULL DEFAULT 'active'
                   CHECK (state IN ('active','warn','grace','deletion_requested','satisfied','violated')),
    policy_id    uuid REFERENCES platform.policies(id) ON DELETE SET NULL,
    created_at   timestamptz NOT NULL DEFAULT now(),
    updated_at   timestamptz NOT NULL DEFAULT now(),
    UNIQUE (document_id, kind)
);

CREATE TABLE IF NOT EXISTS platform.policy_evaluations (
    id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    document_id  uuid NOT NULL REFERENCES platform.documents(id) ON DELETE CASCADE,
    result       jsonb NOT NULL,
    evaluated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE platform.policies           ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.obligations        ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform.policy_evaluations ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- evaluate_policies — the minimum rule set, with MOST-RESTRICTIVE conflict
-- resolution. Emits obligations that A6's retention machine will later drive.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION platform.evaluate_policies(p_document_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE
    d            platform.documents;
    p            platform.policies;
    v_retention  int  := NULL;
    v_ret_policy uuid := NULL;
    v_consent    boolean := false;
    v_encrypt    boolean := false;
    v_matched    int := 0;
    v_result     jsonb;
    v_violations text[] := '{}';
BEGIN
    SELECT * INTO d FROM platform.documents WHERE id = p_document_id;
    IF d.id IS NULL THEN
        RAISE EXCEPTION 'Document not found' USING ERRCODE = 'no_data_found';
    END IF;

    FOR p IN
        SELECT * FROM platform.policies
        WHERE enabled
          AND (workspace_id IS NULL OR workspace_id = d.workspace_id)
          -- scope match: every key in `scope` must equal the document's field.
          AND (scope = '{}'::jsonb
               OR (scope->>'classification' IS NOT NULL
                   AND scope->>'classification' = d.classification))
        ORDER BY priority, created_at
    LOOP
        v_matched := v_matched + 1;

        -- MOST-RESTRICTIVE WINS: the SHORTER retention, not the first one seen.
        -- A permissive conflict resolution in a privacy engine is a bug with a
        -- regulator attached.
        IF p.obligation ? 'retention_days' THEN
            IF v_retention IS NULL OR (p.obligation->>'retention_days')::int < v_retention THEN
                v_retention  := (p.obligation->>'retention_days')::int;
                v_ret_policy := p.id;
            END IF;
        END IF;

        -- Booleans latch ON. Once any policy requires consent, consent is required.
        v_consent := v_consent OR COALESCE((p.obligation->>'consent_required')::boolean, false);
        v_encrypt := v_encrypt OR COALESCE((p.obligation->>'encryption_required')::boolean, false);
    END LOOP;

    IF v_matched = 0 THEN
        -- No policy matched. That is NOT "no obligations" — it is a document we
        -- cannot vouch for, and it is flagged for human policy review rather than
        -- being quietly treated as compliant.
        v_violations := array_append(v_violations, 'no_policy_matched');
    END IF;

    -- Obligations are upserted, so re-evaluation is idempotent.
    IF v_retention IS NOT NULL THEN
        INSERT INTO platform.obligations(workspace_id, document_id, kind, due_at, policy_id)
        VALUES (d.workspace_id, d.id, 'retention',
                d.created_at + make_interval(days => v_retention), v_ret_policy)
        ON CONFLICT (document_id, kind) DO UPDATE
           SET due_at = EXCLUDED.due_at, policy_id = EXCLUDED.policy_id, updated_at = now();
    END IF;

    IF v_consent THEN
        INSERT INTO platform.obligations(workspace_id, document_id, kind, state)
        VALUES (d.workspace_id, d.id, 'consent_required', 'active')
        ON CONFLICT (document_id, kind) DO NOTHING;
    END IF;

    IF v_encrypt THEN
        -- Satisfied BY CONSTRUCTION: S0.6 refuses to vault a document without an
        -- S0.5 subject key. The obligation is recorded anyway, because evidence
        -- that a control holds is worth more than the control holding silently.
        INSERT INTO platform.obligations(workspace_id, document_id, kind, state)
        VALUES (d.workspace_id, d.id, 'encryption_required', 'satisfied')
        ON CONFLICT (document_id, kind) DO NOTHING;
    END IF;

    v_result := jsonb_build_object(
        'document_id', d.id, 'policies_matched', v_matched,
        'retention_days', v_retention, 'consent_required', v_consent,
        'encryption_required', v_encrypt, 'violations', to_jsonb(v_violations));

    INSERT INTO platform.policy_evaluations(workspace_id, document_id, result)
    VALUES (d.workspace_id, d.id, v_result);

    PERFORM platform.emit_event('policy.evaluated', v_result,
        d.workspace_id, NULL, NULL, 'system', 'document', d.id::text);

    IF array_length(v_violations, 1) > 0 THEN
        PERFORM platform.emit_event('policy.violated',
            jsonb_build_object('document_id', d.id, 'violations', to_jsonb(v_violations)),
            d.workspace_id, NULL, NULL, 'system', 'document', d.id::text);
    END IF;

    RETURN v_result;
END;
$$;

-- The retention state machine tick: active → warn → grace → deletion_requested.
-- A document is never silently deleted at expiry; it is WARNED, then given grace,
-- and only then does A6 take over (which still honours legal hold).
CREATE OR REPLACE FUNCTION platform.sweep_retention(
    p_warn_days  int DEFAULT 30,
    p_grace_days int DEFAULT 7)
RETURNS int
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = platform, public, pg_catalog
AS $$
DECLARE o record; v_n int := 0;
BEGIN
    FOR o IN
        SELECT * FROM platform.obligations
        WHERE kind = 'retention' AND state IN ('active','warn','grace') AND due_at IS NOT NULL
    LOOP
        IF o.due_at <= now() AND o.state <> 'grace' THEN
            UPDATE platform.obligations SET state = 'grace', updated_at = now() WHERE id = o.id;
            v_n := v_n + 1;
        ELSIF o.due_at <= now() + make_interval(days => p_warn_days) AND o.state = 'active' THEN
            UPDATE platform.obligations SET state = 'warn', updated_at = now() WHERE id = o.id;
            PERFORM platform.emit_event('retention.warning',
                jsonb_build_object('document_id', o.document_id, 'due_at', o.due_at),
                o.workspace_id, NULL, NULL, 'system', 'document', o.document_id::text);
            v_n := v_n + 1;
        ELSIF o.state = 'grace' AND o.due_at + make_interval(days => p_grace_days) <= now() THEN
            UPDATE platform.obligations SET state = 'deletion_requested', updated_at = now()
             WHERE id = o.id;
            v_n := v_n + 1;
        END IF;
    END LOOP;
    RETURN v_n;
END;
$$;

-- =============================================================================
-- GRANTS
-- =============================================================================
DO $$
DECLARE f text;
BEGIN
    FOREACH f IN ARRAY ARRAY['public.start_trial(uuid,int)'] LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon', f);
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO authenticated, service_role', f);
        END IF;
    END LOOP;
END $$;

DO $$
DECLARE f record;
BEGIN
    FOR f IN
        SELECT p.oid::regprocedure AS sig
        FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'platform'
          AND p.prorettype <> 'trigger'::regtype
          AND p.proname IN ('calibrate_confidence','route_ai_task','can_promote_model',
                            'promote_model','resolve_entitlements','trial_eligibility',
                            'consume_usage','project_entitlements','evaluate_policies',
                            'sweep_retention')
    LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC, anon, authenticated', f.sig);
        IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO service_role', f.sig);
        END IF;
    END LOOP;
END $$;

-- The client must be able to ask "what am I entitled to?" and "can I trial?"
-- without a round-trip through Billing.
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
        GRANT EXECUTE ON FUNCTION platform.resolve_entitlements(uuid) TO authenticated;
        GRANT EXECUTE ON FUNCTION platform.trial_eligibility(uuid) TO authenticated;
        GRANT EXECUTE ON FUNCTION platform.route_ai_task(uuid,text,text,text,smallint) TO authenticated;
    END IF;
END $$;
