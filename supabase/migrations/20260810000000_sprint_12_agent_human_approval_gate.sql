-- Sprint 12: Autonomous Compliance Agent -- Secured & Human-Gated Rebuild
--
-- Two things this migration does:
--
-- 1. Seeds a real system service account (auth.users + profiles row, well-
--    known id 00000000-0000-0000-0000-000000000000). log_to_audit_ledger()
--    (017_security_triggers.sql) has always COALESCEd a NULL p_actor_id to
--    exactly this UUID, but no profiles row with that id has ever existed --
--    audit_ledger.actor_id is `NOT NULL REFERENCES profiles(id)`, so every
--    call with a NULL actor (process-access-request's every single
--    right-to-access call, actor_type 'end_customer') has always thrown a
--    foreign-key violation. Confirmed for real against a clean local replay:
--    `SELECT log_to_audit_ledger(NULL, 'end_customer', ...)` fails with
--    `Key (actor_id)=(00000000-0000-0000-0000-000000000000) is not present
--    in table "profiles"` -- and process-access-request never checked the
--    RPC's `.error`, so every access-fulfillment call has silently
--    "succeeded" while its own audit trail entry never actually wrote.
--    Seeding this row makes the COALESCE fallback -- which was clearly the
--    original intent -- actually work.
--
-- 2. Adds the columns and the enforcement trigger that make a genuine
--    human-approval gate real, not just a documented convention: no code
--    path (client-side dashboard update, a future edge function, a bug)
--    can move a rights_requests row from 'verified' to 'completed' without
--    reviewed_by being set -- and reviewed_by is only ever set by the new
--    approve-rights-request function, which requires a real authenticated
--    staff session. This is the DB-level backstop behind removing
--    autonomous-compliance-agent's and whatsapp-webhook's direct
--    process-erasure/process-access-request calls.

-- 1. System service account for audit-ledger system-attributed events.
INSERT INTO auth.users (
    instance_id, id, aud, role, email, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, is_super_admin, created_at, updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000000',
    '00000000-0000-0000-0000-000000000000',
    'authenticated',
    'authenticated',
    'system@internal.kavach',
    now(),
    '{"provider": "system", "providers": ["system"]}'::jsonb,
    '{}'::jsonb,
    false,
    now(),
    now()
) ON CONFLICT (id) DO NOTHING;

-- No encrypted_password is set -- this account cannot sign in through any
-- normal auth flow (password, OTP, OAuth). It exists solely to satisfy
-- audit_ledger.actor_id's FK for genuinely system-attributed events (e.g. a
-- data principal's own right-to-access request, which has no Kavach staff
-- actor at all).
INSERT INTO profiles (id, tenant_id, phone, full_name, role)
VALUES (
    '00000000-0000-0000-0000-000000000000',
    NULL,
    '0000000000',
    'System',
    'super_admin'
) ON CONFLICT (id) DO NOTHING;

-- 2. Human-approval audit trail columns on rights_requests.
ALTER TABLE rights_requests
    ADD COLUMN IF NOT EXISTS reviewed_by UUID REFERENCES profiles(id),
    ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS review_notes TEXT,
    ADD COLUMN IF NOT EXISTS intent_confidence NUMERIC,
    ADD COLUMN IF NOT EXISTS source_channel TEXT NOT NULL DEFAULT 'web'
        CHECK (source_channel IN ('web', 'whatsapp_agent', 'whatsapp_consent_reply'));

COMMENT ON COLUMN rights_requests.source_channel IS
    'whatsapp_consent_reply requests were never OTP-verified -- they were '
    'created from a keyword-matched reply to an unrelated consent-request '
    'WhatsApp message. Reviewers should treat these with extra scrutiny '
    'versus web/whatsapp_agent requests, which did complete OTP verification.';

-- 3. Enforcement trigger: verified -> completed requires reviewed_by, for
-- the three PRODUCT_OS-mandated destructive/rights-affecting types only
-- (access, correction, erasure). This is the actual, DB-level "no code
-- path bypasses this" guarantee -- not just an application-layer
-- convention every future caller has to remember. service_role (used
-- internally by process-erasure/process-access-request once
-- approve-rights-request has already set reviewed_by) is unaffected; a
-- direct client-side UPDATE via PostgREST (e.g. the old dashboard status
-- dropdown) cannot flip status to 'completed' without reviewed_by
-- already being set.
--
-- 'nomination' (DPDP S14) is deliberately excluded: process-nomination
-- registers a nominee contact the principal themselves supplied after
-- their own OTP verification -- no data is exposed or destroyed, so it
-- doesn't carry the same risk profile PRODUCT_OS's human-review
-- requirement exists for, and correctly auto-completes today. Scoping
-- the gate to right_type here (rather than gating nomination too) keeps
-- that a deliberate distinction instead of an accidental gap.
CREATE OR REPLACE FUNCTION enforce_rights_request_human_approval()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status = 'verified' AND NEW.status = 'completed' AND NEW.reviewed_by IS NULL
       AND OLD.right_type IN ('access', 'correction', 'erasure') THEN
        RAISE EXCEPTION 'rights_requests cannot move from verified to completed without a reviewed_by (human approval) -- use approve-rights-request'
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_enforce_rights_request_human_approval ON rights_requests;
CREATE TRIGGER trg_enforce_rights_request_human_approval
    BEFORE UPDATE ON rights_requests
    FOR EACH ROW
    EXECUTE FUNCTION enforce_rights_request_human_approval();

-- 4. Per-tenant opt-in flag for the WhatsApp agent, so the supervised
-- rollout plan (docs/product/AUTONOMOUS_AGENT_ROLLOUT_PLAN.md) has a real
-- mechanism to enable it for a small pilot subset of tenants first,
-- rather than being an unenforced paper plan. Defaults to false --
-- existing tenants are not silently opted in by this migration.
ALTER TABLE tenants
    ADD COLUMN IF NOT EXISTS agent_enabled BOOLEAN NOT NULL DEFAULT false;
