import math

import numpy as np
import pytest

from server.privacy import (
    PrivacyBudgetTracker,
    add_gaussian_noise,
    apply_dp,
    clip_update,
    compose_epsilon,
    epsilon_per_round,
)
from server.auth import register_device


def test_clip_update_leaves_small_updates_unchanged():
    arrays = [np.array([1.0, 1.0]), np.array([1.0])]  # norm = sqrt(3) ~= 1.73
    result = clip_update(arrays, max_norm=10.0)
    assert result.clipped is False
    np.testing.assert_array_equal(result.clipped_arrays[0], arrays[0])
    np.testing.assert_array_equal(result.clipped_arrays[1], arrays[1])


def test_clip_update_scales_large_updates_to_exactly_max_norm():
    arrays = [np.array([3.0, 4.0])]  # norm = 5.0
    result = clip_update(arrays, max_norm=1.0)
    assert result.clipped is True
    assert result.original_norm == pytest.approx(5.0)

    clipped_norm = math.sqrt(sum(float(np.sum(np.square(a))) for a in result.clipped_arrays))
    assert clipped_norm == pytest.approx(1.0, abs=1e-9)


def test_clip_update_computes_norm_across_all_layers_combined_not_per_layer():
    # norm(3,4) combined with norm(0) still totals 5.0, not clipped per-array
    arrays = [np.array([3.0, 4.0]), np.array([0.0])]
    result = clip_update(arrays, max_norm=5.0)
    assert result.clipped is False  # exactly at the boundary, not over
    assert result.original_norm == pytest.approx(5.0)


def test_clip_update_rejects_non_positive_max_norm():
    with pytest.raises(ValueError):
        clip_update([np.array([1.0])], max_norm=0.0)
    with pytest.raises(ValueError):
        clip_update([np.array([1.0])], max_norm=-1.0)


def test_add_gaussian_noise_is_deterministic_with_a_seeded_rng():
    arrays = [np.zeros(1000)]
    rng1 = np.random.default_rng(42)
    rng2 = np.random.default_rng(42)

    noised1 = add_gaussian_noise(arrays, max_norm=1.0, noise_multiplier=1.0, rng=rng1)
    noised2 = add_gaussian_noise(arrays, max_norm=1.0, noise_multiplier=1.0, rng=rng2)

    np.testing.assert_array_equal(noised1[0], noised2[0])


def test_add_gaussian_noise_scales_with_noise_multiplier_and_max_norm():
    arrays = [np.zeros(100_000)]  # large n for a stable empirical std estimate
    rng = np.random.default_rng(0)

    noised = add_gaussian_noise(arrays, max_norm=2.0, noise_multiplier=3.0, rng=rng)
    empirical_std = float(np.std(noised[0]))

    # sigma = noise_multiplier * max_norm = 6.0
    assert empirical_std == pytest.approx(6.0, rel=0.05)


def test_apply_dp_clips_then_noises():
    arrays = [np.array([100.0, 0.0])]  # far over the clip norm
    rng = np.random.default_rng(1)

    noised, clip_result = apply_dp(arrays, max_norm=1.0, noise_multiplier=0.01, rng=rng)

    assert clip_result.clipped is True
    # after clipping to norm 1.0 and adding tiny noise, should be close to [1.0, 0.0]
    assert noised[0][0] == pytest.approx(1.0, abs=0.1)


def test_epsilon_per_round_decreases_as_noise_multiplier_increases():
    eps_low_noise = epsilon_per_round(noise_multiplier=1.0, delta=1e-5)
    eps_high_noise = epsilon_per_round(noise_multiplier=10.0, delta=1e-5)
    assert eps_high_noise < eps_low_noise
    assert eps_low_noise > 0
    assert eps_high_noise > 0


def test_epsilon_per_round_rejects_invalid_inputs():
    with pytest.raises(ValueError):
        epsilon_per_round(noise_multiplier=0, delta=1e-5)
    with pytest.raises(ValueError):
        epsilon_per_round(noise_multiplier=1.0, delta=0)
    with pytest.raises(ValueError):
        epsilon_per_round(noise_multiplier=1.0, delta=1.0)


def test_compose_epsilon_scales_linearly_with_round_count():
    single = epsilon_per_round(noise_multiplier=2.0, delta=1e-5)
    ten_rounds = compose_epsilon(noise_multiplier=2.0, delta=1e-5, num_rounds=10)
    assert ten_rounds == pytest.approx(single * 10)


def test_compose_epsilon_zero_rounds_is_zero():
    assert compose_epsilon(noise_multiplier=1.0, delta=1e-5, num_rounds=0) == 0.0


class TestPrivacyBudgetTracker:
    def test_spend_within_budget_succeeds_and_is_recorded(self, db):
        register_device(db, "device-1", "user-1", epsilon_budget=10.0, delta=1e-5)
        tracker = PrivacyBudgetTracker(db)

        assert tracker.spend("device-1", 3.0) is True
        assert tracker.get_remaining_budget("device-1") == pytest.approx(7.0)

    def test_spend_exceeding_budget_fails_and_does_not_record(self, db):
        register_device(db, "device-1", "user-1", epsilon_budget=5.0, delta=1e-5)
        tracker = PrivacyBudgetTracker(db)

        assert tracker.spend("device-1", 3.0) is True
        assert tracker.spend("device-1", 3.0) is False  # would total 6.0 > 5.0 budget
        # remaining should reflect only the first successful spend
        assert tracker.get_remaining_budget("device-1") == pytest.approx(2.0)

    def test_exhausted_device_halts_further_participation(self, db):
        register_device(db, "device-1", "user-1", epsilon_budget=1.0, delta=1e-5)
        tracker = PrivacyBudgetTracker(db)

        assert tracker.spend("device-1", 1.0) is True
        assert tracker.is_exhausted("device-1") is True
        assert tracker.spend("device-1", 0.01) is False

    def test_unregistered_device_cannot_spend(self, db):
        tracker = PrivacyBudgetTracker(db)
        assert tracker.spend("never-registered", 1.0) is False
        assert tracker.is_exhausted("never-registered") is True
