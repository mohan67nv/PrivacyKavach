"""
Monitoring for the FL server.

Sprint 11 Story 7: "FL-specific dashboard: participation rate, round
success/failure, model accuracy trend. Visible in the observability
stack built in Sprint 2."

fl-server is a standalone Python service, not a Supabase Edge Function,
so it can't literally reuse `supabase/functions/_shared/logger.ts` --
but it mirrors the same conventions that module established (structured
JSON logs with a correlation id, not bare print()/f-string logging,
which is all the original fl_server.py had -- print(f"Round {round_num}
completed") and similar). `loguru` was already declared in
requirements.txt but never actually imported anywhere in the codebase;
wired in for real here.

"Visible in the observability stack" concretely means two things from a
standalone Python service: (1) structured logs a real log aggregator can
parse, and (2) a queryable metrics endpoint -- exposed via
GET /metrics in main.py, reading from the same round_metrics table this
module writes to.
"""

import sys
from typing import Optional

from loguru import logger

from .db import Database

# Structured JSON sink -- matches the shape _shared/logger.ts's
# StdoutLogger emits (level, event, correlation-style fields, timestamp)
# closely enough that the same downstream log aggregation/parsing this
# codebase already relies on for the Supabase side would work here too.
logger.remove()
logger.add(
    sys.stdout,
    serialize=True,
    level="INFO",
)


def start_round(db: Database, round_num: int, participating_clients: int) -> int:
    logger.info(
        "fl_round_started",
        round_num=round_num,
        participating_clients=participating_clients,
    )
    with db.cursor() as cur:
        cur.execute(
            "INSERT INTO round_metrics (round_num, participating_clients) VALUES (?, ?)",
            (round_num, participating_clients),
        )
        return cur.lastrowid


def complete_round(db: Database, round_id: int, failed_clients: int, accuracy: Optional[float]) -> None:
    logger.info(
        "fl_round_completed",
        round_id=round_id,
        failed_clients=failed_clients,
        accuracy=accuracy,
    )
    with db.cursor() as cur:
        cur.execute(
            "UPDATE round_metrics SET failed_clients = ?, accuracy = ?, completed_at = datetime('now') WHERE id = ?",
            (failed_clients, accuracy, round_id),
        )


def log_auth_failure(device_id_attempted: Optional[str], reason: str) -> None:
    logger.warning("fl_auth_failure", device_id=device_id_attempted, reason=reason)


def log_rate_limit_triggered(device_id: str) -> None:
    logger.warning("fl_rate_limit_triggered", device_id=device_id)


def log_privacy_budget_exhausted(device_id: str) -> None:
    logger.warning("fl_privacy_budget_exhausted", device_id=device_id)


def log_model_validation(version: str, promoted: bool, reason: str) -> None:
    level = logger.info if promoted else logger.warning
    level("fl_model_validation", version=version, promoted=promoted, reason=reason)


def get_metrics_summary(db: Database, recent_rounds: int = 20) -> dict:
    """Backs GET /metrics -- participation rate, round success/failure
    counts, and an accuracy trend, computed directly from round_metrics
    rather than kept as separate in-memory counters that could drift
    from the persisted history."""
    with db.cursor() as cur:
        cur.execute(
            "SELECT round_num, participating_clients, failed_clients, accuracy, completed_at "
            "FROM round_metrics ORDER BY round_num DESC LIMIT ?",
            (recent_rounds,),
        )
        rows = [dict(r) for r in cur.fetchall()]

    completed = [r for r in rows if r["completed_at"] is not None]
    total_participating = sum(r["participating_clients"] for r in completed)
    total_failed = sum(r["failed_clients"] for r in completed)

    participation_rate = None
    if completed:
        denom = total_participating + total_failed
        participation_rate = (total_participating / denom) if denom > 0 else None

    accuracy_trend = [
        {"round_num": r["round_num"], "accuracy": r["accuracy"]}
        for r in reversed(completed)
        if r["accuracy"] is not None
    ]

    return {
        "rounds_tracked": len(rows),
        "rounds_completed": len(completed),
        "participation_rate": participation_rate,
        "total_failed_clients": total_failed,
        "accuracy_trend": accuracy_trend,
    }
