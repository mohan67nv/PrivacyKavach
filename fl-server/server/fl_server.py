"""
Flower Federated Learning Server with FedProx strategy.

Sprint 11: this is the gRPC data-plane enforcement point. FastAPI's
Depends() (main.py) only covers the HTTP control plane on port 8080 --
it has no visibility into the raw Flower gRPC traffic on port 8081,
where actual client model updates flow. Every security control that
needs to apply to real training traffic (auth, rate limiting, DP,
privacy budget, model validation) has to be enforced here, inside
KavachStrategy's aggregate_fit/aggregate_evaluate hooks, since those are
the only points in Flower's Strategy API that see each client's
submitted config/results before they're aggregated into the global
model.

Known, honestly-documented boundary: enforcing per-client auth at this
layer requires the client to present its device API key somewhere
Flower's Strategy can see it -- there's no equivalent of an HTTP
Authorization header on the gRPC data plane in this Flower version.
The mechanism implemented here expects each client to include its key
as `metrics["device_key"]` in its FitRes/EvaluateRes (Flower clients can
set arbitrary values in that dict). kavach_app's federated_learning
client is a disconnected mock (see KNOWN_GAPS.md) that doesn't send
this yet, so until it's wired up, no real client currently clears this
gate -- the gate itself is real and unit-tested against constructed
FitRes fixtures, but has not been exercised against a live distributed
training run from this environment.
"""

import threading
from typing import Dict, List, Optional, Tuple

import flwr as fl
from flwr.common import Metrics, NDArrays, Scalar, ndarrays_to_parameters, parameters_to_ndarrays
from flwr.server.strategy import FedProx
import numpy as np

from . import model_registry, monitoring
from .auth import verify_client_key
from .config import Settings
from .db import Database, get_db
from .privacy import PrivacyBudgetTracker, apply_dp, epsilon_per_round
from .rate_limit import ClientRoundRateLimiter

settings = Settings()

# Global state
_fl_server_thread: Optional[threading.Thread] = None
_fl_status = {
    "is_running": False,
    "current_round": 0,
    "total_rounds": 0,
    "connected_clients": 0,
    "last_accuracy": None,
    "model_version": None,
}


def weighted_average(metrics: List[Tuple[int, Metrics]]) -> Metrics:
    """Aggregate metrics from clients using weighted average"""
    accuracies = [num_examples * m["accuracy"] for num_examples, m in metrics]
    examples = [num_examples for num_examples, _ in metrics]

    return {"accuracy": sum(accuracies) / sum(examples)}


def fit_config(server_round: int) -> Dict[str, Scalar]:
    """Return training configuration for each round"""
    return {
        "server_round": server_round,
        "local_epochs": 1 if server_round < 3 else 2,
        "batch_size": 32,
        "learning_rate": 0.01 if server_round < 5 else 0.001,
    }


def evaluate_config(server_round: int) -> Dict[str, Scalar]:
    """Return evaluation configuration"""
    return {
        "server_round": server_round,
        "batch_size": 32,
    }


class KavachStrategy(FedProx):
    """Custom FedProx strategy for Kavach PII classification.

    Sprint 11: this now also gates every round on device authentication,
    per-round rate limiting, and remaining differential-privacy budget
    (all enforced here, per-client, before a result is ever aggregated
    into the global model), applies DP clipping+noising to each accepted
    client update before aggregation, and -- after the paired evaluate
    round reports an accuracy -- runs the aggregated model through the
    validation gate and versioned checkpointing in model_registry.py.
    """

    def __init__(
        self,
        min_fit_clients: int = 3,
        min_evaluate_clients: int = 3,
        min_available_clients: int = 3,
        fraction_fit: float = 0.5,
        fraction_evaluate: float = 0.5,
        proximal_mu: float = 0.1,
        on_round_end=None,
        db: Optional[Database] = None,
        checkpoint_dir: str = "models/checkpoints",
        dp_max_norm: float = 1.0,
        dp_noise_multiplier: float = 1.1,
        dp_delta: float = 1e-5,
        rate_limit_max_requests: int = 1,
        rate_limit_window_seconds: int = 60,
        min_accuracy: float = 0.70,
        max_regression: float = 0.02,
    ):
        super().__init__(
            min_fit_clients=min_fit_clients,
            min_evaluate_clients=min_evaluate_clients,
            min_available_clients=min_available_clients,
            fraction_fit=fraction_fit,
            fraction_evaluate=fraction_evaluate,
            proximal_mu=proximal_mu,
            on_fit_config_fn=fit_config,
            on_evaluate_config_fn=evaluate_config,
            fit_metrics_aggregation_fn=weighted_average,
            evaluate_metrics_aggregation_fn=weighted_average,
        )
        self.on_round_end = on_round_end
        self.db = db or get_db(settings.db_path)
        self.checkpoint_dir = checkpoint_dir
        self.dp_max_norm = dp_max_norm
        self.dp_noise_multiplier = dp_noise_multiplier
        self.dp_delta = dp_delta
        self.rate_limit_max_requests = rate_limit_max_requests
        self.rate_limit_window_seconds = rate_limit_window_seconds
        self.min_accuracy = min_accuracy
        self.max_regression = max_regression

        self._budget_tracker = PrivacyBudgetTracker(self.db)
        self._rate_limiter = ClientRoundRateLimiter(self.db)

        # Bridges aggregate_fit -> aggregate_evaluate: the aggregated
        # model parameters exist after fit, but real accuracy only
        # arrives via the paired evaluate round, so checkpointing +
        # validation happen there, using parameters stashed here.
        self._pending_parameters = None
        self._current_round_id: Optional[int] = None

    def _admit_clients(self, results, phase: str):
        """Filters `results` (from either fit or evaluate) down to only
        those whose device_key metric verifies, isn't rate-limited, and
        has remaining DP privacy budget. Returns (accepted, rejected_count).

        `phase` ("fit" or "evaluate") keys the rate limiter separately per
        phase: a device legitimately submits once to aggregate_fit and
        once to aggregate_evaluate within the same round, so limiting on
        device_id alone would reject every evaluate submission as a
        "repeat" of that round's fit submission."""
        accepted = []
        rejected = 0
        for client_proxy, res in results:
            device_key = (res.metrics or {}).get("device_key")
            device = verify_client_key(self.db, device_key) if isinstance(device_key, str) else None
            if device is None:
                monitoring.log_auth_failure(
                    device_id_attempted=str(device_key)[:32] if device_key else None,
                    reason="missing or invalid device_key in round metrics",
                )
                rejected += 1
                continue

            if not self._rate_limiter.check_and_record(
                f"{device.device_id}:{phase}", self.rate_limit_max_requests, self.rate_limit_window_seconds
            ):
                monitoring.log_rate_limit_triggered(device.device_id)
                rejected += 1
                continue

            if self._budget_tracker.is_exhausted(device.device_id):
                monitoring.log_privacy_budget_exhausted(device.device_id)
                rejected += 1
                continue

            accepted.append((client_proxy, res, device))
        return accepted, rejected

    def aggregate_fit(
        self,
        server_round: int,
        results,
        failures,
    ):
        """Admits only authenticated, non-rate-limited, budget-remaining
        clients; applies DP clip+noise to each admitted client's update
        before it's ever averaged into the global model; spends that
        client's per-round epsilon on acceptance."""
        global _fl_status

        admitted, rejected = self._admit_clients(results, phase="fit")

        accepted_results = []
        for client_proxy, fit_res, device in admitted:
            eps_this_round = epsilon_per_round(self.dp_noise_multiplier, self.dp_delta)
            if not self._budget_tracker.spend(device.device_id, eps_this_round):
                # is_exhausted() in _admit_clients only catches budgets already
                # spent to zero by prior rounds -- this catches the case where
                # *this* round's cost would newly push the device over budget.
                monitoring.log_privacy_budget_exhausted(device.device_id)
                rejected += 1
                continue

            arrays = parameters_to_ndarrays(fit_res.parameters)
            noised_arrays, _clip_result = apply_dp(
                arrays, self.dp_max_norm, self.dp_noise_multiplier
            )
            fit_res.parameters = ndarrays_to_parameters(noised_arrays)

            accepted_results.append((client_proxy, fit_res))

        aggregated = super().aggregate_fit(server_round, accepted_results, failures)

        _fl_status["current_round"] = server_round
        _fl_status["connected_clients"] = len(accepted_results)

        self._pending_parameters = aggregated[0] if aggregated else None
        self._current_round_id = monitoring.start_round(
            self.db, round_num=server_round, participating_clients=len(accepted_results)
        )

        if self.on_round_end:
            self.on_round_end(server_round, aggregated)

        return aggregated

    def aggregate_evaluate(
        self,
        server_round: int,
        results,
        failures,
    ):
        """Aggregates evaluation results (subject to the same
        auth/rate-limit/budget admission as fit), then -- now that a real
        accuracy figure exists for this round -- checkpoints the model
        aggregated during aggregate_fit and runs it through the
        validation gate before it can ever become the promoted/served
        version."""
        global _fl_status

        admitted, rejected = self._admit_clients(results, phase="evaluate")
        accepted_results = [(client_proxy, res) for client_proxy, res, _device in admitted]

        aggregated = super().aggregate_evaluate(server_round, accepted_results, failures)

        accuracy = None
        if aggregated and len(aggregated) > 1:
            metrics = aggregated[1]
            if "accuracy" in metrics:
                accuracy = metrics["accuracy"]
                _fl_status["last_accuracy"] = accuracy

        if self._pending_parameters is not None:
            arrays = parameters_to_ndarrays(self._pending_parameters)
            version = model_registry.save_checkpoint(
                self.db, self.checkpoint_dir, arrays, server_round, accuracy
            )
            validation = model_registry.validate_and_promote(
                self.db, version, self.min_accuracy, self.max_regression
            )
            monitoring.log_model_validation(version, validation.promoted, validation.reason)
            if validation.promoted:
                _fl_status["model_version"] = version
            self._pending_parameters = None

        if self._current_round_id is not None:
            monitoring.complete_round(
                self.db, self._current_round_id, failed_clients=len(failures) + rejected, accuracy=accuracy
            )
            self._current_round_id = None

        return aggregated


def _run_fl_server(
    min_clients: int,
    num_rounds: int,
    fraction_fit: float,
    fraction_evaluate: float,
    fedprox_mu: float,
):
    """Internal function to run FL server"""
    global _fl_status

    _fl_status["is_running"] = True
    _fl_status["total_rounds"] = num_rounds
    _fl_status["current_round"] = 0

    def on_round_end(round_num: int, aggregated):
        print(f"Round {round_num}/{num_rounds} completed")

    strategy = KavachStrategy(
        min_fit_clients=min_clients,
        min_evaluate_clients=min_clients,
        min_available_clients=min_clients,
        fraction_fit=fraction_fit,
        fraction_evaluate=fraction_evaluate,
        proximal_mu=fedprox_mu,
        on_round_end=on_round_end,
        db=get_db(settings.db_path),
        checkpoint_dir=settings.checkpoint_dir,
        dp_max_norm=settings.dp_max_norm,
        dp_noise_multiplier=settings.dp_noise_multiplier,
        dp_delta=settings.dp_delta,
        rate_limit_max_requests=settings.fl_round_max_requests,
        rate_limit_window_seconds=settings.fl_round_window_seconds,
        min_accuracy=settings.min_accuracy,
        max_regression=settings.max_regression,
    )

    try:
        fl.server.start_server(
            server_address=f"0.0.0.0:{settings.fl_port}",
            config=fl.server.ServerConfig(num_rounds=num_rounds),
            strategy=strategy,
        )
    except Exception as e:
        print(f"FL Server error: {e}")
    finally:
        _fl_status["is_running"] = False


def start_fl_server(
    min_clients: int = 3,
    num_rounds: int = 10,
    fraction_fit: float = 0.5,
    fraction_evaluate: float = 0.5,
    fedprox_mu: float = 0.1,
):
    """Start FL server in background thread"""
    global _fl_server_thread

    if _fl_server_thread and _fl_server_thread.is_alive():
        return

    _fl_server_thread = threading.Thread(
        target=_run_fl_server,
        args=(min_clients, num_rounds, fraction_fit, fraction_evaluate, fedprox_mu),
        daemon=True,
    )
    _fl_server_thread.start()

    print(f"FL Server started on port {settings.fl_port}")


def stop_fl_server():
    """Stop FL server"""
    global _fl_status
    _fl_status["is_running"] = False
    print("FL Server stop requested")


def get_fl_status() -> dict:
    """Get current FL server status"""
    return _fl_status.copy()
