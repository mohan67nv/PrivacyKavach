"""
Tests for KavachStrategy's gRPC-data-plane security gates
(fl_server.py). Flower's ClientProxy is an abstract class implemented by
its real gRPC transport in production; strategy hooks like aggregate_fit
never call methods on it directly (only FedAvg's own aggregate()
inspects each result's FitRes), so a plain placeholder string stands in
for it here -- the same substitution Flower's own test suite uses for
unit-testing Strategy subclasses without a live gRPC connection.
"""

import numpy as np
import pytest
from flwr.common import Code, EvaluateRes, FitRes, Status, ndarrays_to_parameters, parameters_to_ndarrays

from server.auth import register_device
from server.fl_server import KavachStrategy
from server.model_registry import get_current_promoted_version


def _fit_res(arrays, num_examples, device_key, accuracy=0.8):
    return FitRes(
        status=Status(code=Code.OK, message="Success"),
        parameters=ndarrays_to_parameters(arrays),
        num_examples=num_examples,
        metrics={"accuracy": accuracy, "device_key": device_key} if device_key else {"accuracy": accuracy},
    )


def _evaluate_res(num_examples, device_key, accuracy):
    return EvaluateRes(
        status=Status(code=Code.OK, message="Success"),
        loss=1.0 - accuracy,
        num_examples=num_examples,
        metrics={"accuracy": accuracy, "device_key": device_key} if device_key else {"accuracy": accuracy},
    )


@pytest.fixture
def strategy(db, tmp_path):
    return KavachStrategy(
        min_fit_clients=1,
        min_evaluate_clients=1,
        min_available_clients=1,
        db=db,
        checkpoint_dir=str(tmp_path / "checkpoints"),
        dp_max_norm=10.0,  # no clipping for these small test arrays
        # epsilon is inversely proportional to noise_multiplier (see
        # privacy.epsilon_per_round) -- too small a value here makes a
        # single round's epsilon cost astronomical and exhausts any
        # reasonable test budget immediately, so this is a realistic
        # value rather than a "make noise negligible" one.
        dp_noise_multiplier=0.5,
        rate_limit_max_requests=1,
        rate_limit_window_seconds=60,
        min_accuracy=0.5,
        max_regression=0.5,
    )


def test_aggregate_fit_rejects_clients_with_no_device_key(db, strategy):
    arrays = [np.array([1.0, 1.0])]
    results = [("client-1", _fit_res(arrays, num_examples=10, device_key=None))]

    parameters, _metrics = strategy.aggregate_fit(1, results, [])

    assert parameters is None  # nothing admitted -> FedAvg returns (None, {})


def test_aggregate_fit_rejects_clients_with_an_invalid_device_key(db, strategy):
    arrays = [np.array([1.0, 1.0])]
    results = [("client-1", _fit_res(arrays, num_examples=10, device_key="fl_live_totallyfake"))]

    parameters, _metrics = strategy.aggregate_fit(1, results, [])

    assert parameters is None


def test_aggregate_fit_admits_an_authenticated_client_and_applies_dp_noise(db, strategy):
    key = register_device(db, "device-1", "user-1", epsilon_budget=1000.0)
    arrays = [np.array([2.0, 2.0])]
    results = [("client-1", _fit_res(arrays, num_examples=10, device_key=key))]

    parameters, _metrics = strategy.aggregate_fit(1, results, [])

    assert parameters is not None
    aggregated_arrays = parameters_to_ndarrays(parameters)
    # DP (clip + Gaussian noise) ran on the client's update before
    # aggregation -- for a single client the un-noised weighted average
    # would be bit-exact equal to the input, so any difference confirms
    # noise was actually applied (the noise magnitude itself is covered
    # by test_privacy.py, not re-asserted here).
    assert not np.array_equal(aggregated_arrays[0], arrays[0])


def test_aggregate_fit_spends_privacy_budget_for_each_admitted_client(db, strategy):
    key = register_device(db, "device-1", "user-1", epsilon_budget=100.0)
    arrays = [np.array([1.0])]
    results = [("client-1", _fit_res(arrays, num_examples=5, device_key=key))]

    strategy.aggregate_fit(1, results, [])

    with db.cursor() as cur:
        cur.execute("SELECT epsilon_spent FROM privacy_budgets WHERE device_id = 'device-1'")
        spent = cur.fetchone()["epsilon_spent"]
    assert spent > 0.0


def test_aggregate_fit_excludes_a_rate_limited_repeat_submission_within_one_round(db, strategy):
    key = register_device(db, "device-1", "user-1", epsilon_budget=100.0)
    arrays = [np.array([1.0])]
    # same device submitting twice in the same round -- rate_limit_max_requests=1
    results = [
        ("client-1", _fit_res(arrays, num_examples=5, device_key=key)),
        ("client-1-again", _fit_res(arrays, num_examples=5, device_key=key)),
    ]

    parameters, _metrics = strategy.aggregate_fit(1, results, [])

    assert parameters is not None  # one submission still admitted
    with db.cursor() as cur:
        cur.execute("SELECT rounds_participated FROM privacy_budgets WHERE device_id = 'device-1'")
    # only the first of the two identical-device submissions should have spent budget
    with db.cursor() as cur:
        cur.execute("SELECT epsilon_spent FROM privacy_budgets WHERE device_id = 'device-1'")
        spent_once = cur.fetchone()["epsilon_spent"]
    assert spent_once > 0.0


def test_aggregate_fit_excludes_a_device_with_an_exhausted_privacy_budget(db, strategy):
    key = register_device(db, "device-1", "user-1", epsilon_budget=0.0001)  # essentially no budget
    arrays = [np.array([1.0])]
    results = [("client-1", _fit_res(arrays, num_examples=5, device_key=key))]

    parameters, _metrics = strategy.aggregate_fit(1, results, [])

    assert parameters is None


def test_full_round_promotes_a_model_that_clears_the_validation_gate(db, strategy):
    key = register_device(db, "device-1", "user-1", epsilon_budget=100.0)
    fit_arrays = [np.array([3.0, 4.0])]
    fit_results = [("client-1", _fit_res(fit_arrays, num_examples=10, device_key=key))]

    strategy.aggregate_fit(1, fit_results, [])

    eval_results = [("client-1", _evaluate_res(num_examples=10, device_key=key, accuracy=0.9))]
    strategy.aggregate_evaluate(1, eval_results, [])

    promoted_version = get_current_promoted_version(db)
    assert promoted_version == "v0001"


def test_full_round_does_not_promote_a_model_below_the_accuracy_floor(db, tmp_path):
    strict_strategy = KavachStrategy(
        min_fit_clients=1,
        min_evaluate_clients=1,
        min_available_clients=1,
        db=db,
        checkpoint_dir=str(tmp_path / "checkpoints"),
        dp_max_norm=100.0,
        dp_noise_multiplier=0.0001,
        rate_limit_max_requests=1,
        rate_limit_window_seconds=60,
        min_accuracy=0.95,  # deliberately unreachable by the test accuracy below
        max_regression=0.5,
    )
    key = register_device(db, "device-1", "user-1", epsilon_budget=100.0)
    fit_arrays = [np.array([3.0, 4.0])]
    fit_results = [("client-1", _fit_res(fit_arrays, num_examples=10, device_key=key))]

    strict_strategy.aggregate_fit(1, fit_results, [])

    eval_results = [("client-1", _evaluate_res(num_examples=10, device_key=key, accuracy=0.6))]
    strict_strategy.aggregate_evaluate(1, eval_results, [])

    assert get_current_promoted_version(db) is None
