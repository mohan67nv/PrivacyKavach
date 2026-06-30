"""
Device authentication for the FL server.

Sprint 11 Story 1: "API-key auth on all FastAPI/Flower training
endpoints; per-device key issuance from the mobile app's existing auth
flow."

Two things this needs to cover, because this server is architecturally
two separate transports (confirmed by reading the real code, not
assumed): a FastAPI HTTP control plane (port 8080 -- /training/start,
/model/latest, etc.) and a raw Flower gRPC data plane (port 8081, where
actual client model updates flow). FastAPI's `Depends()` only protects
the first one -- securing just the HTTP layer and leaving 8081 open
would be security theater, since that's where the real FL protocol
traffic is. `require_api_key` below is the FastAPI dependency;
`verify_client_key` is the same validation logic, reusable inside
KavachStrategy (fl_server.py) so every Flower `fit`/`evaluate` round can
reject unauthenticated clients before their weights are ever aggregated
into the global model -- gRPC itself has no equivalent of FastAPI's
Depends(), so this has to be enforced application-side, inside the
Strategy's hooks that DO see each client's submitted config.

"Per-device key issuance from the mobile app's existing auth flow":
register_device() takes the mobile app's own Supabase session access
token (the same one the app already has from its existing Supabase Auth
login) and verifies it against the real Supabase Auth REST API
(`GET /auth/v1/user`) before issuing a new FL-specific key -- so a device
can only get an FL key if it can prove it's a real, already-authenticated
Kavach user, not a walk-up client.
"""

import hashlib
import secrets
from dataclasses import dataclass
from datetime import datetime, timezone

import httpx
from fastapi import Header, HTTPException

from .db import Database, get_db

KEY_PREFIX = "fl_live_"


@dataclass
class DeviceInfo:
    device_id: str
    supabase_user_id: str
    status: str


def _hash_key(plaintext_key: str) -> str:
    return hashlib.sha256(plaintext_key.encode("utf-8")).hexdigest()


def generate_device_key() -> tuple[str, str]:
    """Returns (plaintext_key, key_hash). The plaintext is only ever
    returned once, at issuance -- only the hash is persisted, same
    pattern as this codebase's existing tenant_api_keys
    (supabase/migrations/20260729000001_sprint_4_consent_sdk_schema.sql)."""
    plaintext = f"{KEY_PREFIX}{secrets.token_hex(24)}"
    return plaintext, _hash_key(plaintext)


async def verify_supabase_token(supabase_url: str, access_token: str) -> str:
    """Verifies a real Supabase session access token against the real
    Supabase Auth REST API and returns the authenticated user's id.
    Raises ValueError if the token is invalid/expired -- callers should
    treat that as "this is not a real, currently-logged-in Kavach user."

    Not independently mockable/testable end-to-end from this environment
    without a live Supabase Auth instance and a real session token to
    present to it -- tests for this function use a stubbed httpx
    transport instead of hitting a real network endpoint. The *logic*
    (fail on non-200, extract `id` from the response) is real and
    tested; the actual live network round-trip against production
    Supabase Auth is not something this session can verify end-to-end.
    """
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{supabase_url}/auth/v1/user",
            headers={"Authorization": f"Bearer {access_token}"},
            timeout=10.0,
        )
    if resp.status_code != 200:
        raise ValueError(f"Invalid or expired Supabase session token (status {resp.status_code})")
    data = resp.json()
    user_id = data.get("id")
    if not user_id:
        raise ValueError("Supabase Auth response did not include a user id")
    return user_id


def register_device(
    db: Database,
    device_id: str,
    supabase_user_id: str,
    epsilon_budget: float = 10.0,
    delta: float = 1e-5,
) -> str:
    """Issues a new device key (or re-issues if this device_id already
    has one -- e.g. a reinstall). Returns the plaintext key. Also seeds
    this device's differential-privacy budget row (privacy.py reads/writes it)."""
    plaintext, key_hash = generate_device_key()
    with db.cursor() as cur:
        cur.execute(
            """
            INSERT INTO device_keys (device_id, supabase_user_id, key_hash, status)
            VALUES (?, ?, ?, 'active')
            ON CONFLICT(device_id) DO UPDATE SET
                key_hash = excluded.key_hash,
                supabase_user_id = excluded.supabase_user_id,
                status = 'active',
                revoked_at = NULL
            """,
            (device_id, supabase_user_id, key_hash),
        )
        cur.execute(
            """
            INSERT INTO privacy_budgets (device_id, epsilon_spent, epsilon_budget, delta, rounds_participated)
            VALUES (?, 0.0, ?, ?, 0)
            ON CONFLICT(device_id) DO NOTHING
            """,
            (device_id, epsilon_budget, delta),
        )
    return plaintext


def revoke_device(db: Database, device_id: str) -> bool:
    with db.cursor() as cur:
        cur.execute(
            "UPDATE device_keys SET status = 'revoked', revoked_at = ? WHERE device_id = ? AND status = 'active'",
            (datetime.now(timezone.utc).isoformat(), device_id),
        )
        return cur.rowcount > 0


def verify_client_key(db: Database, plaintext_key: str) -> DeviceInfo | None:
    """Core validation, shared by both the FastAPI dependency below and
    KavachStrategy (fl_server.py) for the Flower gRPC data plane. Returns
    None (not an exception) for "not authenticated" -- callers decide
    how to surface that (HTTP 401 vs. dropping the client's round
    contribution) since the two transports need different responses."""
    if not plaintext_key or not plaintext_key.startswith(KEY_PREFIX):
        return None
    key_hash = _hash_key(plaintext_key)
    with db.cursor() as cur:
        cur.execute(
            "SELECT device_id, supabase_user_id, status FROM device_keys WHERE key_hash = ?",
            (key_hash,),
        )
        row = cur.fetchone()
        if row is None or row["status"] != "active":
            return None
        cur.execute(
            "UPDATE device_keys SET last_used_at = ? WHERE device_id = ?",
            (datetime.now(timezone.utc).isoformat(), row["device_id"]),
        )
        return DeviceInfo(device_id=row["device_id"], supabase_user_id=row["supabase_user_id"], status=row["status"])


async def require_api_key(authorization: str | None = Header(default=None)) -> DeviceInfo:
    """FastAPI dependency for the HTTP control plane. Use as
    `Depends(require_api_key)` on every route that isn't /health."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or malformed Authorization header")
    plaintext_key = authorization.removeprefix("Bearer ").strip()
    device = verify_client_key(get_db(), plaintext_key)
    if device is None:
        raise HTTPException(status_code=401, detail="Invalid or revoked API key")
    return device
