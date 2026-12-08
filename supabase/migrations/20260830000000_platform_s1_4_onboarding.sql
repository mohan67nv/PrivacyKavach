-- =============================================================================
-- Sprint S1.4 — Onboarding
--
-- Frozen plan §11.2, exit criteria (verbatim):
--   "First-run, personal workspace, CA setup, template choice, invite
--    acceptance, privacy/E2EE explanation, role/permission explanation,
--    accessibility choice, trial eligibility and resume/failure paths pass E2E"
-- Deliverables: Onboarding feature on both surfaces; activation events
--               respecting D15.
--
-- FROZEN OWNERSHIP (PFA §B2): Organization Lifecycle owns Onboarding.
-- D15: activation events carry event name + workspace_id + step_key ONLY.
--       Never content, never PII, never behavioral properties.
--
-- ADR-0026 (onboarding, template descriptors, activation events)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- EVENTS (D15-compliant: no content-derived properties)
-- ---------------------------------------------------------------------------
INSERT INTO platform.event_types(type, version, lane, description) VALUES
    ('onboarding.started',        1, 'domain',    'A user started the onboarding flow'),
    ('onboarding.step_completed', 1, 'analytics', 'A user completed an onboarding step (D15: step_key only)'),
    ('onboarding.step_skipped',   1, 'analytics', 'A user skipped an optional onboarding step (D15: step_key only)'),
    ('onboarding.completed',      1, 'domain',    'A user completed all required onboarding steps'),
    ('onboarding.resumed',        1, 'analytics', 'A user resumed an in-progress onboarding flow'),
    ('onboarding.abandoned',      1, 'analytics', 'A user abandoned onboarding (timed out or explicit)'),
    ('activation.first_value',    1, 'domain',    'A user reached their first-value moment (template-specific)')
ON CONFLICT (type) DO NOTHING;

-- ---------------------------------------------------------------------------
-- PART 1 — TEMPLATE DESCRIPTORS
--
-- The canonical org templates from §20.7.1. A descriptor is DATA — it defines
-- which capabilities are enabled, which roles exist, default layouts, nav,
-- widgets, terminology, onboarding steps, and known limitations.
-- Template instantiation copies defaults into the workspace (D3: later template
-- changes don't stomp customizations).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.template_descriptors (
    id            text PRIMARY KEY CHECK (id ~ '^[a-z_]+$'),
    version       integer NOT NULL DEFAULT 1,
    name          text NOT NULL,
    maturity      text NOT NULL CHECK (maturity IN ('ready','beta','preview','early_access','coming_soon')),
    selectable    boolean NOT NULL DEFAULT true,
    description   text NOT NULL DEFAULT '',

    -- What this template seeds
    roles         jsonb NOT NULL DEFAULT '[]'::jsonb,
    capabilities  jsonb NOT NULL DEFAULT '[]'::jsonb,
    terminology   jsonb NOT NULL DEFAULT '{}'::jsonb,
    default_widgets jsonb NOT NULL DEFAULT '[]'::jsonb,
    policy_defaults jsonb NOT NULL DEFAULT '{}'::jsonb,

    -- Onboarding flow for this template (ordered step keys)
    onboarding_steps jsonb NOT NULL DEFAULT '[]'::jsonb,

    -- Trial eligibility
    trial_eligible boolean NOT NULL DEFAULT false,
    trial_plan     text,
    trial_days     smallint DEFAULT 14,

    created_at    timestamptz NOT NULL DEFAULT now(),
    updated_at    timestamptz NOT NULL DEFAULT now()
);

-- Seed the 11 canonical entries (§20.7.1)
INSERT INTO platform.template_descriptors(id, name, maturity, selectable, description, roles, onboarding_steps, trial_eligible, trial_plan, trial_days) VALUES
(
    'individual', 'Individual', 'ready', true,
    'Personal vault, privacy/security/settings, personal role, default five widgets',
    '["owner"]'::jsonb,
    '["welcome","privacy_explanation","e2ee_explanation","accessibility_choice","personal_workspace_setup","first_value"]'::jsonb,
    false, NULL, NULL
),
(
    'chartered_accountant', 'Chartered Accountant', 'ready', true,
    'Owner/admin/staff/assistant/client roles, assignments, requests/approvals, tax deadlines, client reports',
    '["owner","admin","staff","assistant","client"]'::jsonb,
    '["welcome","template_choice","ca_workspace_setup","privacy_explanation","e2ee_explanation","role_permission_explanation","invite_team","accessibility_choice","trial_eligibility","first_value"]'::jsonb,
    true, 'pro', 14
),
(
    'lawyer', 'Lawyer', 'beta', true,
    'Cases/clients/evidence/contracts/deadlines; e-sign is clearly labeled EA waitlist',
    '["owner","admin","associate","paralegal","client"]'::jsonb,
    '["welcome","template_choice","workspace_setup","privacy_explanation","e2ee_explanation","role_permission_explanation","invite_team","accessibility_choice","trial_eligibility","first_value"]'::jsonb,
    true, 'pro', 14
),
(
    'financial_advisor', 'Financial Advisor', 'beta', true,
    'Clients/KYC/investment/tax/insurance/reminders and scoped advisor roles',
    '["owner","admin","advisor","associate","client"]'::jsonb,
    '["welcome","template_choice","workspace_setup","privacy_explanation","e2ee_explanation","role_permission_explanation","invite_team","accessibility_choice","trial_eligibility","first_value"]'::jsonb,
    true, 'pro', 14
),
(
    'sme', 'SME', 'beta', true,
    'SME/MSME/Startup terminology packs; employees/HR/finance/vendors/policies/compliance',
    '["owner","admin","manager","employee","vendor"]'::jsonb,
    '["welcome","template_choice","workspace_setup","privacy_explanation","e2ee_explanation","role_permission_explanation","invite_team","accessibility_choice","trial_eligibility","first_value"]'::jsonb,
    true, 'pro', 14
),
(
    'hospital', 'Hospital', 'preview', true,
    'Patient/doctor/nurse/reception/billing/lab roles; medical consent/retention; sector-content limitations shown',
    '["owner","admin","doctor","nurse","receptionist","billing","lab","patient"]'::jsonb,
    '["welcome","template_choice","workspace_setup","privacy_explanation","e2ee_explanation","role_permission_explanation","invite_team","accessibility_choice","sector_limitations","first_value"]'::jsonb,
    false, NULL, NULL
),
(
    'school', 'School', 'preview', true,
    'Admin/teacher/parent/student roles; certificates/consent; sector-content limitations shown',
    '["owner","admin","teacher","parent","student"]'::jsonb,
    '["welcome","template_choice","workspace_setup","privacy_explanation","e2ee_explanation","role_permission_explanation","invite_team","accessibility_choice","sector_limitations","first_value"]'::jsonb,
    false, NULL, NULL
),
(
    'enterprise', 'Enterprise', 'early_access', false,
    'Departments/teams/DPO/security/compliance roles; policies/incidents/heatmap; SSO/SCIM/private deployment honestly unavailable until cohort',
    '["owner","admin","dpo","security","compliance","manager","employee"]'::jsonb,
    '["welcome","template_choice","workspace_setup","privacy_explanation","e2ee_explanation","role_permission_explanation","accessibility_choice","first_value"]'::jsonb,
    false, NULL, NULL
),
(
    'government', 'Government', 'early_access', false,
    'Security-review and procurement intake; air-gapped/private deployment remains explicit post-GA external-dependency work',
    '["owner","admin","officer","clerk"]'::jsonb,
    '["welcome","template_choice","workspace_setup","privacy_explanation","e2ee_explanation","role_permission_explanation","accessibility_choice","first_value"]'::jsonb,
    false, NULL, NULL
),
(
    'custom_organization', 'Custom Organization', 'beta', true,
    'Configurable terminology, roles, permissions, widgets, navigation, reports and workflows',
    '["owner","admin","member","viewer","external"]'::jsonb,
    '["welcome","template_choice","workspace_setup","privacy_explanation","e2ee_explanation","role_permission_explanation","invite_team","accessibility_choice","trial_eligibility","first_value"]'::jsonb,
    true, 'pro', 14
),
(
    'family', 'Family', 'coming_soon', false,
    'Demand card only; no hollow shared-vault software; V2 per D14 after shared-key/child-safety work',
    '[]'::jsonb,
    '[]'::jsonb,
    false, NULL, NULL
)
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------------
-- PART 2 — ONBOARDING STEP CATALOG
--
-- Each step has metadata: whether it's required or optional, its position
-- in a generic flow (templates override ordering via onboarding_steps).
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.onboarding_steps (
    key          text PRIMARY KEY CHECK (key ~ '^[a-z0-9_]+$'),
    name         text NOT NULL,
    description  text NOT NULL DEFAULT '',
    required     boolean NOT NULL DEFAULT true,
    category     text NOT NULL DEFAULT 'setup'
                   CHECK (category IN ('setup','explanation','choice','activation'))
);

INSERT INTO platform.onboarding_steps(key, name, description, required, category) VALUES
    ('welcome',                   'Welcome',                    'First-run welcome screen',           true,  'setup'),
    ('template_choice',           'Template Choice',            'Choose organization template',       true,  'setup'),
    ('personal_workspace_setup',  'Personal Workspace',         'Configure personal vault workspace', true,  'setup'),
    ('ca_workspace_setup',        'CA Firm Setup',              'Configure CA firm workspace',        true,  'setup'),
    ('workspace_setup',           'Workspace Setup',            'Configure workspace name and basics',true,  'setup'),
    ('privacy_explanation',       'Privacy Explanation',        'How Surety protects your data',      true,  'explanation'),
    ('e2ee_explanation',          'E2EE Explanation',           'End-to-end encryption explained',    true,  'explanation'),
    ('role_permission_explanation','Roles & Permissions',        'How roles and access control work',  true,  'explanation'),
    ('invite_team',               'Invite Team',                'Invite team members (skippable)',    false, 'setup'),
    ('accessibility_choice',      'Accessibility',              'Choose accessibility preferences',   false, 'choice'),
    ('trial_eligibility',         'Trial Eligibility',          'Pro trial offer (if eligible)',      false, 'choice'),
    ('sector_limitations',        'Sector Limitations',         'Preview/known limitations notice',   true,  'explanation'),
    ('first_value',               'First Value',                'Reach first meaningful action',      true,  'activation')
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------
-- PART 3 — ONBOARDING PROGRESS (per-user state machine)
--
-- State: not_started → in_progress → completed | abandoned
-- Supports RESUME: if the user leaves, they restart from the last incomplete step.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform.onboarding_progress (
    id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    workspace_id    uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    template_id     text NOT NULL REFERENCES platform.template_descriptors(id),

    status          text NOT NULL DEFAULT 'not_started'
                      CHECK (status IN ('not_started','in_progress','completed','abandoned')),

    -- Step progress: {"step_key": {"status": "completed"|"skipped"|"pending", "at": "..."}}
    steps           jsonb NOT NULL DEFAULT '{}'::jsonb,
    current_step    text,

    started_at      timestamptz,
    completed_at    timestamptz,
    abandoned_at    timestamptz,
    last_active_at  timestamptz,
    created_at      timestamptz NOT NULL DEFAULT now(),
    updated_at      timestamptz NOT NULL DEFAULT now(),

    UNIQUE(user_id, workspace_id)
);

CREATE INDEX onboarding_progress_status ON platform.onboarding_progress(status)
    WHERE status = 'in_progress';

-- ---------------------------------------------------------------------------
-- PART 4 — START ONBOARDING
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.start_onboarding(
    p_workspace_id uuid,
    p_template_id text DEFAULT NULL
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_template_id text;
    v_template platform.template_descriptors%ROWTYPE;
    v_steps jsonb := '{}'::jsonb;
    v_first_step text;
    v_progress_id uuid;
    v_existing platform.onboarding_progress%ROWTYPE;
BEGIN
    IF v_actor IS NULL THEN
        RAISE EXCEPTION 'authentication required' USING ERRCODE = 'insufficient_privilege';
    END IF;

    -- Check for existing progress (resume path)
    SELECT * INTO v_existing FROM platform.onboarding_progress
    WHERE user_id = v_actor AND workspace_id = p_workspace_id;

    IF FOUND AND v_existing.status = 'in_progress' THEN
        -- RESUME: return current state
        UPDATE platform.onboarding_progress SET last_active_at = now(), updated_at = now()
        WHERE id = v_existing.id;

        PERFORM platform.emit_event(
            'onboarding.resumed',
            jsonb_build_object('workspace_id', p_workspace_id, 'step', v_existing.current_step),
            p_workspace_id, NULL, v_actor, 'user', 'analytics',
            v_existing.id::text, NULL,
            'onboarding.resumed:' || v_existing.id::text, NULL, NULL, NULL, now()
        );

        RETURN jsonb_build_object(
            'progress_id', v_existing.id,
            'status', v_existing.status,
            'current_step', v_existing.current_step,
            'steps', v_existing.steps,
            'resumed', true
        );
    END IF;

    IF FOUND AND v_existing.status = 'completed' THEN
        RETURN jsonb_build_object('already_completed', true, 'completed_at', v_existing.completed_at);
    END IF;

    -- Determine template
    v_template_id := COALESCE(p_template_id, 'individual');
    SELECT * INTO v_template FROM platform.template_descriptors WHERE id = v_template_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'unknown template: %', v_template_id USING ERRCODE = 'check_violation';
    END IF;

    -- Build initial step progress
    FOR v_first_step IN SELECT jsonb_array_elements_text(v_template.onboarding_steps) LOOP
        v_steps := v_steps || jsonb_build_object(v_first_step, jsonb_build_object('status', 'pending'));
    END LOOP;

    -- First step
    SELECT jsonb_array_elements_text(v_template.onboarding_steps) INTO v_first_step LIMIT 1;

    -- Create or update progress record
    IF FOUND AND v_existing.status = 'abandoned' THEN
        UPDATE platform.onboarding_progress SET
            template_id = v_template_id,
            status = 'in_progress',
            steps = v_steps,
            current_step = v_first_step,
            started_at = now(),
            completed_at = NULL,
            abandoned_at = NULL,
            last_active_at = now(),
            updated_at = now()
        WHERE id = v_existing.id
        RETURNING id INTO v_progress_id;
    ELSE
        INSERT INTO platform.onboarding_progress(
            user_id, workspace_id, template_id, status,
            steps, current_step, started_at, last_active_at
        ) VALUES (
            v_actor, p_workspace_id, v_template_id, 'in_progress',
            v_steps, v_first_step, now(), now()
        ) RETURNING id INTO v_progress_id;
    END IF;

    PERFORM platform.emit_event(
        'onboarding.started',
        jsonb_build_object('workspace_id', p_workspace_id, 'template', v_template_id),
        p_workspace_id, NULL, v_actor, 'user', 'domain',
        v_progress_id::text, NULL,
        'onboarding.started:' || v_progress_id::text, NULL, NULL, NULL, now()
    );

    RETURN jsonb_build_object(
        'progress_id', v_progress_id,
        'template_id', v_template_id,
        'status', 'in_progress',
        'current_step', v_first_step,
        'steps', v_steps
    );
END;
$$;

-- ---------------------------------------------------------------------------
-- PART 5 — COMPLETE ONBOARDING STEP
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.complete_onboarding_step(
    p_workspace_id uuid,
    p_step_key text,
    p_action text DEFAULT 'complete' -- 'complete' or 'skip'
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_progress platform.onboarding_progress%ROWTYPE;
    v_step_info platform.onboarding_steps%ROWTYPE;
    v_template platform.template_descriptors%ROWTYPE;
    v_steps jsonb;
    v_next_step text;
    v_all_required_done boolean;
    v_step_list text[];
    v_idx int;
BEGIN
    IF v_actor IS NULL THEN
        RAISE EXCEPTION 'authentication required' USING ERRCODE = 'insufficient_privilege';
    END IF;

    -- Validate action
    IF p_action NOT IN ('complete', 'skip') THEN
        RAISE EXCEPTION 'action must be complete or skip' USING ERRCODE = 'check_violation';
    END IF;

    -- Get current progress
    SELECT * INTO v_progress FROM platform.onboarding_progress
    WHERE user_id = v_actor AND workspace_id = p_workspace_id AND status = 'in_progress'
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'no active onboarding for this workspace' USING ERRCODE = 'no_data_found';
    END IF;

    -- Validate step exists in this flow
    SELECT * INTO v_template FROM platform.template_descriptors WHERE id = v_progress.template_id;
    IF NOT v_template.onboarding_steps ? p_step_key THEN
        -- Check if step_key is in the array
        IF NOT EXISTS (
            SELECT 1 FROM jsonb_array_elements_text(v_template.onboarding_steps) s WHERE s = p_step_key
        ) THEN
            RAISE EXCEPTION 'step % is not part of this onboarding flow', p_step_key
                USING ERRCODE = 'check_violation';
        END IF;
    END IF;

    -- Check if step is skippable (if action is skip)
    SELECT * INTO v_step_info FROM platform.onboarding_steps WHERE key = p_step_key;
    IF p_action = 'skip' AND v_step_info.required THEN
        RAISE EXCEPTION 'step % is required and cannot be skipped', p_step_key
            USING ERRCODE = 'check_violation';
    END IF;

    -- Update step status
    v_steps := v_progress.steps || jsonb_build_object(
        p_step_key, jsonb_build_object(
            'status', CASE WHEN p_action = 'skip' THEN 'skipped' ELSE 'completed' END,
            'at', now()::text
        )
    );

    -- Find next pending step
    v_next_step := NULL;
    SELECT array_agg(s) INTO v_step_list
    FROM jsonb_array_elements_text(v_template.onboarding_steps) s;

    FOR v_idx IN 1..array_length(v_step_list, 1) LOOP
        IF (v_steps->v_step_list[v_idx]->>'status') = 'pending' THEN
            v_next_step := v_step_list[v_idx];
            EXIT;
        END IF;
    END LOOP;

    -- Check if all required steps are done
    v_all_required_done := true;
    FOR v_idx IN 1..array_length(v_step_list, 1) LOOP
        IF EXISTS (SELECT 1 FROM platform.onboarding_steps WHERE key = v_step_list[v_idx] AND required) THEN
            IF (v_steps->v_step_list[v_idx]->>'status') = 'pending' THEN
                v_all_required_done := false;
                EXIT;
            END IF;
        END IF;
    END LOOP;

    -- Update progress
    IF v_next_step IS NULL OR v_all_required_done THEN
        -- All steps done (or all required steps done)
        UPDATE platform.onboarding_progress SET
            steps = v_steps, current_step = NULL,
            status = 'completed', completed_at = now(),
            last_active_at = now(), updated_at = now()
        WHERE id = v_progress.id;

        PERFORM platform.emit_event(
            'onboarding.completed',
            jsonb_build_object('workspace_id', p_workspace_id, 'template', v_progress.template_id),
            p_workspace_id, NULL, v_actor, 'user', 'domain',
            v_progress.id::text, NULL,
            'onboarding.completed:' || v_progress.id::text, NULL, NULL, NULL, now()
        );
    ELSE
        UPDATE platform.onboarding_progress SET
            steps = v_steps, current_step = v_next_step,
            last_active_at = now(), updated_at = now()
        WHERE id = v_progress.id;
    END IF;

    -- Emit step event (D15: only step_key, no content)
    PERFORM platform.emit_event(
        CASE WHEN p_action = 'skip' THEN 'onboarding.step_skipped'
             ELSE 'onboarding.step_completed' END,
        jsonb_build_object('workspace_id', p_workspace_id, 'step', p_step_key),
        p_workspace_id, NULL, v_actor, 'user', 'analytics',
        v_progress.id::text, NULL,
        'onboarding.step:' || v_progress.id::text || ':' || p_step_key,
        NULL, NULL, NULL, now()
    );

    -- If step is first_value, emit activation event
    IF p_step_key = 'first_value' AND p_action = 'complete' THEN
        PERFORM platform.emit_event(
            'activation.first_value',
            jsonb_build_object('workspace_id', p_workspace_id, 'template', v_progress.template_id),
            p_workspace_id, NULL, v_actor, 'user', 'domain',
            v_progress.id::text, NULL,
            'activation.first_value:' || p_workspace_id::text || ':' || v_actor::text,
            NULL, NULL, NULL, now()
        );
    END IF;

    RETURN jsonb_build_object(
        'step', p_step_key,
        'action', p_action,
        'next_step', v_next_step,
        'completed', (v_next_step IS NULL OR v_all_required_done)
    );
END;
$$;

-- ---------------------------------------------------------------------------
-- PART 6 — GET ONBOARDING PROGRESS
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_onboarding_progress(
    p_workspace_id uuid
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_progress platform.onboarding_progress%ROWTYPE;
    v_template platform.template_descriptors%ROWTYPE;
BEGIN
    IF v_actor IS NULL THEN
        RAISE EXCEPTION 'authentication required' USING ERRCODE = 'insufficient_privilege';
    END IF;

    SELECT * INTO v_progress FROM platform.onboarding_progress
    WHERE user_id = v_actor AND workspace_id = p_workspace_id;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('status', 'not_started');
    END IF;

    SELECT * INTO v_template FROM platform.template_descriptors WHERE id = v_progress.template_id;

    RETURN jsonb_build_object(
        'progress_id', v_progress.id,
        'status', v_progress.status,
        'template_id', v_progress.template_id,
        'template_name', v_template.name,
        'current_step', v_progress.current_step,
        'steps', v_progress.steps,
        'started_at', v_progress.started_at,
        'completed_at', v_progress.completed_at
    );
END;
$$;

-- ---------------------------------------------------------------------------
-- PART 7 — CHECK TRIAL ELIGIBILITY
--
-- A workspace is eligible for a trial if:
--   1. Its template has trial_eligible = true
--   2. The workspace has not already consumed a trial (platform.trial_state.consumed = false or no row)
--   3. The workspace is on the free plan (entitlements_projection.plan = 'free' or no row)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.check_trial_eligibility(
    p_workspace_id uuid
) RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_progress platform.onboarding_progress%ROWTYPE;
    v_template platform.template_descriptors%ROWTYPE;
    v_trial platform.trial_state%ROWTYPE;
    v_entitlement platform.entitlements_projection%ROWTYPE;
    v_eligible boolean := true;
    v_reason text := 'eligible';
BEGIN
    IF v_actor IS NULL THEN
        RAISE EXCEPTION 'authentication required' USING ERRCODE = 'insufficient_privilege';
    END IF;

    -- Get template from onboarding progress or workspace
    SELECT * INTO v_progress FROM platform.onboarding_progress
    WHERE user_id = v_actor AND workspace_id = p_workspace_id;

    IF FOUND THEN
        SELECT * INTO v_template FROM platform.template_descriptors WHERE id = v_progress.template_id;
    ELSE
        -- Default: check if workspace has a template assigned via org creation
        SELECT * INTO v_template FROM platform.template_descriptors WHERE id = 'individual';
    END IF;

    -- Check 1: template eligible
    IF NOT v_template.trial_eligible THEN
        v_eligible := false;
        v_reason := 'template_not_eligible';
    END IF;

    -- Check 2: trial not already consumed
    IF v_eligible THEN
        SELECT * INTO v_trial FROM platform.trial_state WHERE workspace_id = p_workspace_id;
        IF FOUND AND v_trial.consumed THEN
            v_eligible := false;
            v_reason := 'trial_already_consumed';
        END IF;
    END IF;

    -- Check 3: currently on free plan
    IF v_eligible THEN
        SELECT * INTO v_entitlement FROM platform.entitlements_projection
        WHERE workspace_id = p_workspace_id;
        IF FOUND AND v_entitlement.plan <> 'free' THEN
            v_eligible := false;
            v_reason := 'already_on_paid_plan';
        END IF;
    END IF;

    RETURN jsonb_build_object(
        'eligible', v_eligible,
        'reason', v_reason,
        'trial_plan', v_template.trial_plan,
        'trial_days', v_template.trial_days
    );
END;
$$;

-- ---------------------------------------------------------------------------
-- PART 8 — ABANDON ONBOARDING (timeout or explicit)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.abandon_onboarding(
    p_workspace_id uuid
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, platform
AS $$
DECLARE
    v_actor uuid := auth.uid();
    v_progress_id uuid;
BEGIN
    IF v_actor IS NULL THEN
        RAISE EXCEPTION 'authentication required' USING ERRCODE = 'insufficient_privilege';
    END IF;

    UPDATE platform.onboarding_progress SET
        status = 'abandoned', abandoned_at = now(), updated_at = now()
    WHERE user_id = v_actor AND workspace_id = p_workspace_id AND status = 'in_progress'
    RETURNING id INTO v_progress_id;

    IF v_progress_id IS NULL THEN
        RAISE EXCEPTION 'no active onboarding to abandon' USING ERRCODE = 'no_data_found';
    END IF;

    PERFORM platform.emit_event(
        'onboarding.abandoned',
        jsonb_build_object('workspace_id', p_workspace_id),
        p_workspace_id, NULL, v_actor, 'user', 'analytics',
        v_progress_id::text, NULL,
        'onboarding.abandoned:' || v_progress_id::text, NULL, NULL, NULL, now()
    );
END;
$$;

-- ---------------------------------------------------------------------------
-- PART 9 — LINK TEMPLATE TO WORKSPACE (on org creation or template choice)
-- ---------------------------------------------------------------------------
ALTER TABLE public.workspaces ADD COLUMN IF NOT EXISTS template_id text
    REFERENCES platform.template_descriptors(id);

-- ---------------------------------------------------------------------------
-- PART 10 — GRANTS
-- ---------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.start_onboarding(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.complete_onboarding_step(uuid, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_onboarding_progress(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.check_trial_eligibility(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.abandon_onboarding(uuid) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.start_onboarding(uuid, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.complete_onboarding_step(uuid, text, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_onboarding_progress(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.check_trial_eligibility(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.abandon_onboarding(uuid) TO authenticated, service_role;
