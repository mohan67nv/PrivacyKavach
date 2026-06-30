import numpy as np
import pytest

from server.model_registry import (
    get_current_promoted_version,
    get_version_history,
    load_checkpoint,
    rollback_to,
    save_checkpoint,
    validate_and_promote,
)


@pytest.fixture
def checkpoint_dir(tmp_path):
    return str(tmp_path / "checkpoints")


def _arrays():
    return [np.array([1.0, 2.0, 3.0]), np.array([[1.0, 2.0], [3.0, 4.0]])]


def test_save_checkpoint_persists_real_weights_that_round_trip(db, checkpoint_dir):
    arrays = _arrays()
    version = save_checkpoint(db, checkpoint_dir, arrays, round_num=1, accuracy=0.8)

    history = get_version_history(db)
    assert len(history) == 1
    assert history[0]["version"] == version
    assert history[0]["status"] == "pending"

    with db.cursor() as cur:
        cur.execute("SELECT checkpoint_path FROM model_versions WHERE version = ?", (version,))
        path = cur.fetchone()["checkpoint_path"]

    loaded = load_checkpoint(path)
    assert len(loaded) == len(arrays)
    for original, restored in zip(arrays, loaded):
        np.testing.assert_array_equal(original, restored)


def test_validate_and_promote_accepts_a_version_meeting_the_accuracy_floor(db, checkpoint_dir):
    version = save_checkpoint(db, checkpoint_dir, _arrays(), round_num=1, accuracy=0.85)
    result = validate_and_promote(db, version, min_accuracy=0.70, max_regression=0.02)

    assert result.promoted is True
    assert get_current_promoted_version(db) == version


def test_validate_and_promote_rejects_a_version_missing_an_accuracy_metric(db, checkpoint_dir):
    version = save_checkpoint(db, checkpoint_dir, _arrays(), round_num=1, accuracy=None)
    result = validate_and_promote(db, version, min_accuracy=0.70)

    assert result.promoted is False
    assert "no accuracy metric" in result.reason
    assert get_current_promoted_version(db) is None


def test_validate_and_promote_rejects_a_version_below_the_accuracy_floor(db, checkpoint_dir):
    version = save_checkpoint(db, checkpoint_dir, _arrays(), round_num=1, accuracy=0.5)
    result = validate_and_promote(db, version, min_accuracy=0.70)

    assert result.promoted is False
    assert "below minimum floor" in result.reason
    assert get_current_promoted_version(db) is None


def test_validate_and_promote_rejects_a_regression_versus_the_current_promoted_version(db, checkpoint_dir):
    v1 = save_checkpoint(db, checkpoint_dir, _arrays(), round_num=1, accuracy=0.90)
    validate_and_promote(db, v1, min_accuracy=0.70, max_regression=0.02)

    v2 = save_checkpoint(db, checkpoint_dir, _arrays(), round_num=2, accuracy=0.80)  # regresses 0.10
    result = validate_and_promote(db, v2, min_accuracy=0.70, max_regression=0.02)

    assert result.promoted is False
    assert "regresses" in result.reason
    assert get_current_promoted_version(db) == v1  # v1 stays promoted


def test_validate_and_promote_accepts_a_regression_within_the_allowed_tolerance(db, checkpoint_dir):
    v1 = save_checkpoint(db, checkpoint_dir, _arrays(), round_num=1, accuracy=0.90)
    validate_and_promote(db, v1, min_accuracy=0.70, max_regression=0.05)

    v2 = save_checkpoint(db, checkpoint_dir, _arrays(), round_num=2, accuracy=0.87)  # regresses 0.03, within 0.05
    result = validate_and_promote(db, v2, min_accuracy=0.70, max_regression=0.05)

    assert result.promoted is True
    assert get_current_promoted_version(db) == v2


def test_validate_and_promote_demotes_the_previously_promoted_version_so_only_one_stays_promoted(db, checkpoint_dir):
    """Regression test for a real bug: a prior version of this function
    promoted the new version without ever changing the old promoted
    version's status, so two rows could carry status='promoted'
    simultaneously -- masked by get_current_promoted_version()'s LIMIT 1
    but a real correctness bug in the registry's invariants."""
    v1 = save_checkpoint(db, checkpoint_dir, _arrays(), round_num=1, accuracy=0.80)
    validate_and_promote(db, v1, min_accuracy=0.70, max_regression=0.02)

    v2 = save_checkpoint(db, checkpoint_dir, _arrays(), round_num=2, accuracy=0.81)
    validate_and_promote(db, v2, min_accuracy=0.70, max_regression=0.02)

    with db.cursor() as cur:
        cur.execute("SELECT version, status FROM model_versions WHERE status = 'promoted'")
        promoted_rows = cur.fetchall()

    assert len(promoted_rows) == 1
    assert promoted_rows[0]["version"] == v2

    with db.cursor() as cur:
        cur.execute("SELECT status FROM model_versions WHERE version = ?", (v1,))
        assert cur.fetchone()["status"] == "rolled_back"


def test_validate_and_promote_rejects_a_version_that_is_not_pending(db, checkpoint_dir):
    version = save_checkpoint(db, checkpoint_dir, _arrays(), round_num=1, accuracy=0.9)
    validate_and_promote(db, version, min_accuracy=0.70)

    with pytest.raises(ValueError, match="not pending"):
        validate_and_promote(db, version, min_accuracy=0.70)


def test_validate_and_promote_rejects_an_unknown_version(db, checkpoint_dir):
    with pytest.raises(ValueError, match="Unknown model version"):
        validate_and_promote(db, "v9999", min_accuracy=0.70)


def test_rollback_to_restores_a_previously_promoted_version(db, checkpoint_dir):
    v1 = save_checkpoint(db, checkpoint_dir, _arrays(), round_num=1, accuracy=0.85)
    validate_and_promote(db, v1, min_accuracy=0.70, max_regression=0.02)

    v2 = save_checkpoint(db, checkpoint_dir, _arrays(), round_num=2, accuracy=0.86)
    validate_and_promote(db, v2, min_accuracy=0.70, max_regression=0.02)
    assert get_current_promoted_version(db) == v2

    result = rollback_to(db, v1)
    assert result.promoted is True
    assert get_current_promoted_version(db) == v1

    with db.cursor() as cur:
        cur.execute("SELECT status FROM model_versions WHERE version = ?", (v2,))
        assert cur.fetchone()["status"] == "rolled_back"


def test_rollback_to_rejects_a_version_that_never_passed_validation(db, checkpoint_dir):
    version = save_checkpoint(db, checkpoint_dir, _arrays(), round_num=1, accuracy=None)
    with pytest.raises(ValueError, match="only a version that has previously passed validation"):
        rollback_to(db, version)


def test_rollback_to_rejects_an_unknown_version(db, checkpoint_dir):
    with pytest.raises(ValueError, match="Unknown model version"):
        rollback_to(db, "v9999")


def test_get_version_history_orders_newest_round_first(db, checkpoint_dir):
    save_checkpoint(db, checkpoint_dir, _arrays(), round_num=1, accuracy=0.8)
    save_checkpoint(db, checkpoint_dir, _arrays(), round_num=2, accuracy=0.81)
    save_checkpoint(db, checkpoint_dir, _arrays(), round_num=3, accuracy=0.82)

    history = get_version_history(db)
    assert [h["round_num"] for h in history] == [3, 2, 1]
