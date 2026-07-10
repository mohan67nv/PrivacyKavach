"""
Rate limiting for the FL server.

Sprint 11 Story 3: "Apply the same _shared rate-limiting pattern used
elsewhere to FL endpoints." The established pattern in this codebase is
supabase/functions/_shared/rate_limiter.ts -- a Postgres-RPC-backed,
atomic, fail-closed limiter. fl-server is a standalone Python service
with no live Postgres connection wired in (see db.py's own note on why
this uses local SQLite rather than a live Supabase dependency) --
so the *pattern* (atomic check-and-increment, explicit window,
fail-closed) is mirrored here, backed by SQLite instead of Postgres.

Same two-transport split as auth.py: `limiter` (slowapi) covers the
FastAPI HTTP control plane; `ClientRoundRateLimiter` covers the Flower
gRPC data plane, since slowapi's ASGI middleware has no visibility into
raw gRPC traffic on port 8081 at all.
"""

from datetime import datetime, timedelta, timezone

from slowapi import Limiter
from slowapi.util import get_remote_address

from .db import Database

# FastAPI/Starlette layer -- keyed by source IP, matching the pattern
# _shared/rate_limiter.ts uses (p_ip_address) for this codebase's public
# endpoints.
limiter = Limiter(key_func=get_remote_address)


class ClientRoundRateLimiter:
    """Limits how often a single device can submit a fit/evaluate result
    within a Flower training round -- prevents one misbehaving or
    malicious client from flooding round participation and skewing
    aggregation weight (each client should submit once per round it's
    selected for, not repeatedly)."""

    def __init__(self, db: Database):
        self.db = db

    def check_and_record(self, device_id: str, max_requests: int, window_seconds: int) -> bool:
        """Fails closed: if anything goes wrong reading/writing the
        rate-limit table, this returns False (not allowed) rather than
        silently letting the request through -- same posture
        _shared/rate_limiter.ts documents for its own Postgres RPC
        failure case."""
        try:
            now = datetime.now(timezone.utc)
            window_start = now - timedelta(seconds=window_seconds)

            with self.db.cursor() as cur:
                cur.execute(
                    "SELECT COUNT(*) as cnt FROM rate_limit_events WHERE device_id = ? AND event_time >= ?",
                    (device_id, window_start.isoformat()),
                )
                count = cur.fetchone()["cnt"]

                if count >= max_requests:
                    return False

                cur.execute(
                    "INSERT INTO rate_limit_events (device_id, event_time) VALUES (?, ?)",
                    (device_id, now.isoformat()),
                )
                return True
        except Exception:
            return False
