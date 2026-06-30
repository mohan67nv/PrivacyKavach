from server.auth import (
    KEY_PREFIX,
    generate_device_key,
    register_device,
    revoke_device,
    verify_client_key,
)


def test_generate_device_key_has_expected_prefix_and_is_hashed_not_stored_plaintext():
    plaintext, key_hash = generate_device_key()
    assert plaintext.startswith(KEY_PREFIX)
    assert key_hash != plaintext
    assert len(key_hash) == 64  # sha256 hex digest


def test_register_device_issues_a_key_that_verifies(db):
    plaintext = register_device(db, device_id="device-1", supabase_user_id="user-abc")
    device = verify_client_key(db, plaintext)
    assert device is not None
    assert device.device_id == "device-1"
    assert device.supabase_user_id == "user-abc"
    assert device.status == "active"


def test_register_device_seeds_a_privacy_budget_row(db):
    register_device(db, device_id="device-1", supabase_user_id="user-abc", epsilon_budget=5.0, delta=1e-6)
    with db.cursor() as cur:
        cur.execute("SELECT epsilon_budget, delta, epsilon_spent FROM privacy_budgets WHERE device_id = ?", ("device-1",))
        row = cur.fetchone()
    assert row["epsilon_budget"] == 5.0
    assert row["delta"] == 1e-6
    assert row["epsilon_spent"] == 0.0


def test_verify_client_key_rejects_unknown_key(db):
    assert verify_client_key(db, "fl_live_totallyfake") is None


def test_verify_client_key_rejects_malformed_key(db):
    assert verify_client_key(db, "not-even-the-right-prefix") is None
    assert verify_client_key(db, "") is None
    assert verify_client_key(db, None) is None


def test_revoked_device_key_no_longer_verifies(db):
    plaintext = register_device(db, device_id="device-1", supabase_user_id="user-abc")
    assert verify_client_key(db, plaintext) is not None

    revoked = revoke_device(db, "device-1")
    assert revoked is True
    assert verify_client_key(db, plaintext) is None


def test_revoke_nonexistent_device_returns_false(db):
    assert revoke_device(db, "nonexistent-device") is False


def test_reregistering_a_device_issues_a_new_key_and_invalidates_the_old_one(db):
    old_key = register_device(db, device_id="device-1", supabase_user_id="user-abc")
    new_key = register_device(db, device_id="device-1", supabase_user_id="user-abc")

    assert old_key != new_key
    assert verify_client_key(db, old_key) is None
    assert verify_client_key(db, new_key) is not None


def test_two_devices_cannot_verify_each_others_keys(db):
    key_a = register_device(db, device_id="device-a", supabase_user_id="user-a")
    key_b = register_device(db, device_id="device-b", supabase_user_id="user-b")

    device_a = verify_client_key(db, key_a)
    device_b = verify_client_key(db, key_b)

    assert device_a.device_id == "device-a"
    assert device_b.device_id == "device-b"
    assert key_a != key_b
