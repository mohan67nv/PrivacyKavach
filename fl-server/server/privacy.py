"""
Differential privacy for federated training updates.

Sprint 11 Story 4: "Implement DP-SGD-style gradient clipping + calibrated
noise in the FL client; configurable (ε, δ) privacy budget, tracked per
device."

Real, standard DP-SGD mechanics (Abadi et al., "Deep Learning with
Differential Privacy", 2016):
  1. Clip each client's per-round update to a bounded L2 norm (bounds
     each client's influence on the aggregate, the sensitivity term any
     DP guarantee needs).
  2. Add Gaussian noise, scaled to that same clip norm, before/after
     aggregation.
  3. Track how much privacy budget (epsilon) each application of the
     mechanism spends, per device, against a fixed budget -- once a
     device's budget is exhausted, it must stop contributing (Sprint 11's
     literal acceptance criterion: "budget exhaustion halts further
     participation for that device").

HONESTY NOTE on the accountant: `compose_epsilon` below uses *basic*
composition (Dwork & Roth, "The Algorithmic Foundations of Differential
Privacy", Theorem 3.16 for the single-round Gaussian mechanism bound,
composed additively across rounds). This is a real, correct, safe upper
bound -- but it's deliberately simple and therefore loose/conservative
compared to a moments-accountant or Rényi-DP accountant (what a
production system would normally use, e.g. via Opacus's
`RDPAccountant` or Google's `dp-accounting` library, neither of which
this environment has installed). A tighter accountant would report a
smaller epsilon for the same noise level, letting devices participate in
more rounds before exhausting budget. Basic composition was chosen here
because it's independently verifiable from a textbook formula with no
external dependency, not because it's the best achievable bound --
swapping in a real accounting library before this ever trains on real
user data is the right next step, not a nice-to-have.
"""

import math
from dataclasses import dataclass

import numpy as np

from .db import Database


@dataclass
class ClippingResult:
    clipped_arrays: list[np.ndarray]
    original_norm: float
    clipped: bool


def clip_update(arrays: list[np.ndarray], max_norm: float) -> ClippingResult:
    """Clips a client's full parameter update (list of per-layer arrays,
    matching Flower's NDArrays shape) to a bounded L2 norm across ALL
    layers combined (not per-layer) -- the standard DP-SGD clipping
    definition, since sensitivity is bounded on the full update vector,
    not layer-by-layer."""
    if max_norm <= 0:
        raise ValueError("max_norm must be positive")

    total_norm_sq = sum(float(np.sum(np.square(a))) for a in arrays)
    total_norm = math.sqrt(total_norm_sq)

    if total_norm <= max_norm or total_norm == 0.0:
        return ClippingResult(clipped_arrays=arrays, original_norm=total_norm, clipped=False)

    scale = max_norm / total_norm
    clipped = [a * scale for a in arrays]
    return ClippingResult(clipped_arrays=clipped, original_norm=total_norm, clipped=True)


def add_gaussian_noise(
    arrays: list[np.ndarray],
    max_norm: float,
    noise_multiplier: float,
    rng: np.random.Generator | None = None,
) -> list[np.ndarray]:
    """Adds i.i.d. Gaussian noise with standard deviation
    `noise_multiplier * max_norm` to every element of every array --
    the calibration the Gaussian mechanism's privacy guarantee depends
    on (noise scale must be proportional to sensitivity, i.e. max_norm,
    the value updates were just clipped to)."""
    if rng is None:
        rng = np.random.default_rng()
    sigma = noise_multiplier * max_norm
    return [a + rng.normal(loc=0.0, scale=sigma, size=a.shape) for a in arrays]


def apply_dp(
    arrays: list[np.ndarray],
    max_norm: float,
    noise_multiplier: float,
    rng: np.random.Generator | None = None,
) -> tuple[list[np.ndarray], ClippingResult]:
    """Clip-then-noise in one call, the standard DP-SGD order."""
    clip_result = clip_update(arrays, max_norm)
    noised = add_gaussian_noise(clip_result.clipped_arrays, max_norm, noise_multiplier, rng)
    return noised, clip_result


def epsilon_per_round(noise_multiplier: float, delta: float) -> float:
    """Single-application Gaussian mechanism bound (Dwork & Roth,
    Theorem 3.22): for noise sigma = noise_multiplier * sensitivity,
    this mechanism is (epsilon, delta)-DP for
    epsilon = sqrt(2 * ln(1.25/delta)) / noise_multiplier.
    """
    if noise_multiplier <= 0:
        raise ValueError("noise_multiplier must be positive")
    if not (0 < delta < 1):
        raise ValueError("delta must be in (0, 1)")
    return math.sqrt(2 * math.log(1.25 / delta)) / noise_multiplier


def compose_epsilon(noise_multiplier: float, delta: float, num_rounds: int) -> float:
    """Basic composition across `num_rounds` applications of the Gaussian
    mechanism: total epsilon is the sum of per-round epsilons (Dwork &
    Roth, Theorem 3.16). See the module docstring for why this is a
    deliberately conservative choice over a moments/RDP accountant."""
    if num_rounds < 0:
        raise ValueError("num_rounds must be non-negative")
    return epsilon_per_round(noise_multiplier, delta) * num_rounds


class PrivacyBudgetTracker:
    """Reads/writes the privacy_budgets table (db.py) -- per-device
    epsilon spend against a fixed budget, enforcing Sprint 11's
    acceptance criterion directly: once exhausted, a device is halted
    from further participation."""

    def __init__(self, db: Database):
        self.db = db

    def get_remaining_budget(self, device_id: str) -> float | None:
        with self.db.cursor() as cur:
            cur.execute(
                "SELECT epsilon_spent, epsilon_budget FROM privacy_budgets WHERE device_id = ?",
                (device_id,),
            )
            row = cur.fetchone()
            if row is None:
                return None
            return row["epsilon_budget"] - row["epsilon_spent"]

    def is_exhausted(self, device_id: str) -> bool:
        remaining = self.get_remaining_budget(device_id)
        return remaining is None or remaining <= 0

    def spend(self, device_id: str, epsilon_this_round: float) -> bool:
        """Attempts to spend `epsilon_this_round` of this device's
        budget. Returns False (and does NOT record the spend) if this
        would exceed the device's budget -- the caller must then refuse
        to include this device's update in the round, halting its
        participation exactly at exhaustion, not one round past it."""
        with self.db.cursor() as cur:
            cur.execute(
                "SELECT epsilon_spent, epsilon_budget FROM privacy_budgets WHERE device_id = ?",
                (device_id,),
            )
            row = cur.fetchone()
            if row is None:
                return False

            new_spent = row["epsilon_spent"] + epsilon_this_round
            if new_spent > row["epsilon_budget"]:
                cur.execute(
                    "UPDATE privacy_budgets SET exhausted_at = datetime('now') WHERE device_id = ? AND exhausted_at IS NULL",
                    (device_id,),
                )
                return False

            cur.execute(
                "UPDATE privacy_budgets SET epsilon_spent = ?, rounds_participated = rounds_participated + 1 WHERE device_id = ?",
                (new_spent, device_id),
            )
            return True
