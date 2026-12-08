-- Human-approval gate test (Sprint 12).
--
-- Property under test: rights_requests can never move from 'verified' to
-- 'completed' without reviewed_by being set. This is the DB-level
-- backstop behind removing autonomous-compliance-agent's and
-- whatsapp-webhook's direct process-erasure/process-access-request
-- calls -- without it, "human approval" would only be an application-layer
-- convention every future caller has to remember to respect, exactly the
-- kind of gap the audit flagged in the first place.
--
-- Verified for real against a live local Postgres before this file was
-- written (see the Sprint 12 commit message) -- this codifies that same
-- check so it runs in CI on every future migration change, not just once
-- by hand.
--
-- Safety: runs inside one transaction, always rolled back at the end.
-- Only ever run against local/staging, never production.

BEGIN;

DO $$
DECLARE
    v_tenant_id UUID := gen_random_uuid();
    v_request_id UUID := gen_random_uuid();
    v_failed BOOLEAN := false;
BEGIN
    INSERT INTO tenants (id, business_name, industry, primary_phone, primary_email)
    VALUES (v_tenant_id, 'Gate Test Tenant', 'other', '9000000000', 'gate-test@example.com');

    INSERT INTO rights_requests (id, tenant_id, data_principal_phone, right_type, status)
    VALUES (v_request_id, v_tenant_id, '9000000000', 'erasure', 'verified');

    RAISE NOTICE 'ok 1 - fixture rights_request created in status verified';

    -- Attempt 1: bypass -- flip straight to completed with no reviewed_by.
    -- Must be rejected.
    BEGIN
        UPDATE rights_requests SET status = 'completed' WHERE id = v_request_id;
        RAISE NOTICE 'not ok 2 - bypass update to completed without reviewed_by was NOT rejected';
        v_failed := true;
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'ok 2 - bypass update to completed without reviewed_by was correctly rejected';
    END;

    -- Confirm status is still 'verified' after the rejected attempt.
    IF (SELECT status FROM rights_requests WHERE id = v_request_id) = 'verified' THEN
        RAISE NOTICE 'ok 3 - status remained verified after the rejected bypass attempt';
    ELSE
        RAISE NOTICE 'not ok 3 - status changed despite the trigger rejecting the update';
        v_failed := true;
    END IF;

    -- Attempt 2: legitimate approval -- set reviewed_by first (what
    -- approve-rights-request does), then complete. Must succeed.
    UPDATE rights_requests
    SET reviewed_by = '00000000-0000-0000-0000-000000000000', reviewed_at = now(), review_notes = 'test'
    WHERE id = v_request_id;

    BEGIN
        UPDATE rights_requests SET status = 'completed' WHERE id = v_request_id;
        RAISE NOTICE 'ok 4 - update to completed succeeded once reviewed_by was set';
    EXCEPTION WHEN check_violation THEN
        RAISE NOTICE 'not ok 4 - legitimate approve-then-complete was incorrectly rejected';
        v_failed := true;
    END;

    IF (SELECT status FROM rights_requests WHERE id = v_request_id) = 'completed' THEN
        RAISE NOTICE 'ok 5 - final status is completed';
    ELSE
        RAISE NOTICE 'not ok 5 - final status is not completed';
        v_failed := true;
    END IF;

    -- Attempt 3: 'nomination' is deliberately exempt from this gate (see
    -- the migration's own comment) -- process-nomination auto-completes
    -- after OTP verification, with no reviewed_by, and that must keep
    -- working.
    DECLARE
        v_nomination_id UUID := gen_random_uuid();
    BEGIN
        INSERT INTO rights_requests (id, tenant_id, data_principal_phone, right_type, status)
        VALUES (v_nomination_id, v_tenant_id, '9000000000', 'nomination', 'verified');

        BEGIN
            UPDATE rights_requests SET status = 'completed' WHERE id = v_nomination_id;
            RAISE NOTICE 'ok 6 - nomination auto-completes without reviewed_by (deliberately exempt)';
        EXCEPTION WHEN check_violation THEN
            RAISE NOTICE 'not ok 6 - nomination was incorrectly blocked by the human-approval gate';
            v_failed := true;
        END;
    END;

    IF v_failed THEN
        RAISE EXCEPTION 'rights_request_human_approval_gate test FAILED -- see NOTICE output above';
    END IF;

    RAISE NOTICE 'rights_request_human_approval_gate: all assertions passed';
END $$;

ROLLBACK;
