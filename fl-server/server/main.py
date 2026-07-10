"""
KAVACH FEDERATED LEARNING SERVER
Main FastAPI server for Flower FL server management
"""

import os
from contextlib import asynccontextmanager
from typing import Optional

import uvicorn
from fastapi import BackgroundTasks, Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

from .auth import DeviceInfo, register_device, require_api_key, verify_supabase_token
from .config import Settings
from .db import get_db
from .fl_server import get_fl_status, start_fl_server, stop_fl_server
from .model_registry import get_current_promoted_version, get_version_history
from .monitoring import get_metrics_summary
from .rate_limit import limiter

settings = Settings()

# Initialize the process-wide DB singleton with the configured path
# *before* any request handler calls get_db() with no argument (e.g.
# auth.require_api_key) -- otherwise that call would silently fall back
# to the default "fl_server.db" path instead of settings.db_path.
get_db(settings.db_path)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    print("Kavach FL Server starting...")
    yield
    print("Kavach FL Server shutting down...")
    stop_fl_server()


app = FastAPI(
    title="Kavach FL Server",
    description="Federated Learning server for PII classification model training",
    version="1.0.0",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_middleware(SlowAPIMiddleware)

# CORS -- Sprint 11: the original allow_origins=["*"] + allow_credentials=True
# was both an invalid combination (browsers reject wildcard-origin
# credentialed requests) and, where accepted by non-browser clients, an
# open CSRF surface with no real access control behind it. Locked down to
# an explicit allowlist (settings.allowed_origins, FL_ALLOWED_ORIGINS env var).
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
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


class RegisterDeviceRequest(BaseModel):
    device_id: str
    supabase_access_token: str


class RegisterDeviceResponse(BaseModel):
    device_id: str
    device_key: str
    epsilon_budget: float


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


@app.post("/auth/register-device", response_model=RegisterDeviceResponse)
@limiter.limit("5/minute")
async def register_device_route(request: Request, body: RegisterDeviceRequest):
    """Issues an FL-specific device API key. Not behind require_api_key --
    this IS the endpoint that issues that key. Instead it requires proof
    of an existing, real Supabase Auth session (the mobile app's normal
    login), matching Sprint 11's "per-device key issuance from the
    mobile app's existing auth flow" story."""
    try:
        supabase_user_id = await verify_supabase_token(settings.supabase_url, body.supabase_access_token)
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))

    device_key = register_device(
        get_db(),
        device_id=body.device_id,
        supabase_user_id=supabase_user_id,
        epsilon_budget=settings.default_epsilon_budget,
        delta=settings.dp_delta,
    )
    return RegisterDeviceResponse(
        device_id=body.device_id,
        device_key=device_key,
        epsilon_budget=settings.default_epsilon_budget,
    )


@app.get("/status", response_model=TrainingStatus)
@limiter.limit("60/minute")
async def get_status(request: Request, device: DeviceInfo = Depends(require_api_key)):
    """Get current FL training status"""
    status = get_fl_status()
    return TrainingStatus(**status)


@app.post("/training/start")
@limiter.limit("10/minute")
async def start_training(
    request: Request,
    config: TrainingConfig,
    background_tasks: BackgroundTasks,
    device: DeviceInfo = Depends(require_api_key),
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
@limiter.limit("10/minute")
async def stop_training(request: Request, device: DeviceInfo = Depends(require_api_key)):
    """Stop current FL training"""
    stop_fl_server()
    return {"message": "Training stopped"}


@app.get("/model/latest")
@limiter.limit("60/minute")
async def get_latest_model(request: Request, device: DeviceInfo = Depends(require_api_key)):
    """Get the currently promoted model version, from the versioned
    registry (model_registry.py) rather than an unvalidated directory
    listing -- so this only ever reports a version that passed the
    validation gate, not merely "the most recently saved checkpoint."""
    version = get_current_promoted_version(get_db())
    if version is None:
        raise HTTPException(status_code=404, detail="No promoted model available")

    entry = next((v for v in get_version_history(get_db(), limit=1000) if v["version"] == version), None)
    return {
        "model_version": version,
        "accuracy": entry["accuracy"] if entry else None,
        "round_num": entry["round_num"] if entry else None,
        "validated_at": entry["validated_at"] if entry else None,
    }


@app.get("/model/download/{version}")
@limiter.limit("30/minute")
async def download_model(request: Request, version: str, device: DeviceInfo = Depends(require_api_key)):
    """Download a specific model version. Validates the version is a
    real, known entry in the registry (not just any filename that
    happens to exist on disk)."""
    entry = next((v for v in get_version_history(get_db(), limit=1000) if v["version"] == version), None)
    if entry is None:
        raise HTTPException(status_code=404, detail="Model version not found")

    checkpoint_path = os.path.join(settings.checkpoint_dir, f"{version}.npz")
    if not os.path.exists(checkpoint_path):
        raise HTTPException(status_code=404, detail="Checkpoint file missing on disk")

    # In production, return a presigned URL or stream the file
    return {"download_url": f"/static/{checkpoint_path}", "status": entry["status"]}


@app.get("/metrics")
@limiter.limit("60/minute")
async def get_metrics(request: Request, device: DeviceInfo = Depends(require_api_key)):
    """FL-specific dashboard data: participation rate, round
    success/failure counts, and an accuracy trend (Sprint 11 Story 7)."""
    return get_metrics_summary(get_db())


if __name__ == "__main__":
    uvicorn.run(
        "server.main:app",
        host=settings.host,
        port=settings.api_port,
        reload=settings.debug,
    )
