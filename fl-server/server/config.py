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
    
    # Supabase (for model versioning)
    supabase_url: str = os.getenv("SUPABASE_URL", "")
    supabase_key: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
    
    class Config:
        env_file = ".env"
