"""
Flower Federated Learning Server with FedProx strategy
"""

import threading
from typing import Dict, List, Optional, Tuple
import flwr as fl
from flwr.common import Metrics, NDArrays, Scalar
from flwr.server.strategy import FedProx
import numpy as np

from .config import Settings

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
    """Custom FedProx strategy for Kavach PII classification"""
    
    def __init__(
        self,
        min_fit_clients: int = 3,
        min_evaluate_clients: int = 3,
        min_available_clients: int = 3,
        fraction_fit: float = 0.5,
        fraction_evaluate: float = 0.5,
        proximal_mu: float = 0.1,
        on_round_end=None,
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
    
    def aggregate_fit(
        self,
        server_round: int,
        results,
        failures,
    ):
        """Aggregate fit results and update status"""
        global _fl_status
        
        aggregated = super().aggregate_fit(server_round, results, failures)
        
        _fl_status["current_round"] = server_round
        _fl_status["connected_clients"] = len(results)
        
        if self.on_round_end:
            self.on_round_end(server_round, aggregated)
        
        return aggregated
    
    def aggregate_evaluate(
        self,
        server_round: int,
        results,
        failures,
    ):
        """Aggregate evaluation results"""
        global _fl_status
        
        aggregated = super().aggregate_evaluate(server_round, results, failures)
        
        if aggregated and len(aggregated) > 1:
            metrics = aggregated[1]
            if "accuracy" in metrics:
                _fl_status["last_accuracy"] = metrics["accuracy"]
        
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
    
    def on_round_end(round_num: int, results):
        print(f"📊 Round {round_num}/{num_rounds} completed")
        # Save checkpoint every 5 rounds
        if round_num % 5 == 0:
            _save_checkpoint(round_num, results)
    
    strategy = KavachStrategy(
        min_fit_clients=min_clients,
        min_evaluate_clients=min_clients,
        min_available_clients=min_clients,
        fraction_fit=fraction_fit,
        fraction_evaluate=fraction_evaluate,
        proximal_mu=fedprox_mu,
        on_round_end=on_round_end,
    )
    
    try:
        fl.server.start_server(
            server_address=f"0.0.0.0:{settings.fl_port}",
            config=fl.server.ServerConfig(num_rounds=num_rounds),
            strategy=strategy,
        )
    except Exception as e:
        print(f"❌ FL Server error: {e}")
    finally:
        _fl_status["is_running"] = False


def _save_checkpoint(round_num: int, results):
    """Save model checkpoint"""
    import os
    
    checkpoint_dir = settings.checkpoint_dir
    os.makedirs(checkpoint_dir, exist_ok=True)
    
    version = f"v{round_num:04d}"
    checkpoint_path = f"{checkpoint_dir}/{version}"
    
    # In production, save actual model weights
    with open(f"{checkpoint_path}.txt", "w") as f:
        f.write(f"Round: {round_num}\n")
        f.write(f"Accuracy: {_fl_status.get('last_accuracy', 'N/A')}\n")
    
    global _fl_status
    _fl_status["model_version"] = version
    
    print(f"💾 Checkpoint saved: {version}")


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
    
    print(f"🌸 FL Server started on port {settings.fl_port}")


def stop_fl_server():
    """Stop FL server"""
    global _fl_status
    _fl_status["is_running"] = False
    print("🛑 FL Server stop requested")


def get_fl_status() -> dict:
    """Get current FL server status"""
    return _fl_status.copy()
