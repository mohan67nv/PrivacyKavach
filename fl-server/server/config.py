"""
Configuration settings for FL server
"""

import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Server
    host: str = "0.0.0.0"
    api_port: int = 8080
    fl_port: int = 8081
    debug: bool = False

    # Flower FL
    min_clients: int = 3
    num_rounds: int = 10
    fraction_fit: float = 0.5
    fraction_evaluate: float = 0.5

    # FedProx
    fedprox_mu: float = 0.1

    # Model
    model_name: str = "mobilenetv3_small"
    num_classes: int = 12  # PII document types

    # Storage
    checkpoint_dir: str = "models/checkpoints"

    # Local persistence (device keys, privacy budgets, model registry --
    # see db.py's module docstring for why SQLite rather than Supabase)
    db_path: str = "fl_server.db"

    # Supabase (for device registration -- verify_supabase_token exchanges
    # a mobile client's existing Supabase access token for a device API key)
    supabase_url: str = os.getenv("SUPABASE_URL", "")
    supabase_key: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")

    # CORS -- Sprint 11: the original allow_origins=["*"] + allow_credentials=True
    # is an invalid/dangerous combination (browsers reject wildcard origin with
    # credentialed requests, and even where accepted it's an open CSRF surface).
    # Comma-separated list of exact origins allowed to call the HTTP control plane.
    allowed_origins: str = os.getenv("FL_ALLOWED_ORIGINS", "http://localhost:3000")

    # Differential privacy (DP-SGD) -- see privacy.py for the mechanics.
    # max_norm bounds each client update's L2 norm before noising;
    # noise_multiplier calibrates the Gaussian mechanism (higher = more
    # privacy, less utility). Defaults chosen as a conservative starting
    # point, not empirically tuned against a real training run.
    dp_max_norm: float = 1.0
    dp_noise_multiplier: float = 1.1
    dp_delta: float = 1e-5

    # Per-device privacy budget (epsilon) issued at registration.
    default_epsilon_budget: float = 10.0

    # Model validation gate (model_registry.validate_and_promote)
    min_accuracy: float = 0.70
    max_regression: float = 0.02

    # Rate limiting -- gRPC data-plane, per device, per round window
    fl_round_max_requests: int = 1
    fl_round_window_seconds: int = 60

    @property
    def allowed_origins_list(self) -> list[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]

    class Config:
        env_file = ".env"
