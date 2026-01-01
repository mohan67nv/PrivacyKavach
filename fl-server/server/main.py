"""
KAVACH FEDERATED LEARNING SERVER
Main FastAPI server for Flower FL server management
"""

import os
from contextlib import asynccontextmanager
from typing import Optional

import uvicorn
from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .config import Settings
from .fl_server import start_fl_server, stop_fl_server, get_fl_status

settings = Settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    print("🚀 Kavach FL Server starting...")
    yield
    print("👋 Kavach FL Server shutting down...")
    stop_fl_server()


app = FastAPI(
    title="Kavach FL Server",
    description="Federated Learning server for PII classification model training",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Models
class TrainingConfig(BaseModel):
    min_clients: int = 3
    num_rounds: int = 10
    fraction_fit: float = 0.5
    fraction_evaluate: float = 0.5
    fedprox_mu: float = 0.1


class TrainingStatus(BaseModel):
    is_running: bool
    current_round: int
    total_rounds: int
    connected_clients: int
    last_accuracy: Optional[float] = None
    model_version: Optional[str] = None


# Routes
@app.get("/")
async def root():
    return {
        "service": "Kavach FL Server",
        "status": "running",
        "version": "1.0.0",
    }


@app.get("/health")
async def health_check():
    return {"status": "healthy"}


@app.get("/status", response_model=TrainingStatus)
async def get_status():
    """Get current FL training status"""
    status = get_fl_status()
    return TrainingStatus(**status)


@app.post("/training/start")
async def start_training(
    config: TrainingConfig,
    background_tasks: BackgroundTasks,
):
    """Start a new FL training session"""
    status = get_fl_status()
    if status["is_running"]:
        raise HTTPException(
            status_code=400,
            detail="Training already in progress",
        )
    
    background_tasks.add_task(
        start_fl_server,
        min_clients=config.min_clients,
        num_rounds=config.num_rounds,
        fraction_fit=config.fraction_fit,
        fraction_evaluate=config.fraction_evaluate,
        fedprox_mu=config.fedprox_mu,
    )
    
    return {"message": "Training started", "config": config.model_dump()}


@app.post("/training/stop")
async def stop_training():
    """Stop current FL training"""
    stop_fl_server()
    return {"message": "Training stopped"}


@app.get("/model/latest")
async def get_latest_model():
    """Get latest model info"""
    # Check for latest checkpoint
    checkpoint_dir = "models/checkpoints"
    if not os.path.exists(checkpoint_dir):
        raise HTTPException(status_code=404, detail="No model available")
    
    checkpoints = sorted(os.listdir(checkpoint_dir))
    if not checkpoints:
        raise HTTPException(status_code=404, detail="No model available")
    
    latest = checkpoints[-1]
    return {
        "model_version": latest,
        "path": f"{checkpoint_dir}/{latest}",
        "format": "tflite",
    }


@app.get("/model/download/{version}")
async def download_model(version: str):
    """Download a specific model version"""
    model_path = f"models/checkpoints/{version}"
    if not os.path.exists(model_path):
        raise HTTPException(status_code=404, detail="Model not found")
    
    # In production, return presigned URL or stream file
    return {"download_url": f"/static/{model_path}"}


if __name__ == "__main__":
    uvicorn.run(
        "server.main:app",
        host=settings.host,
        port=settings.api_port,
        reload=settings.debug,
    )
