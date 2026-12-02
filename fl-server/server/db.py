"""
Local persistence for the FL server: device API keys, per-device privacy
budgets, and the model version registry.

Sprint 11: this codebase's `Settings` already declared `supabase_url`/
`supabase_key` fields (comment: "Supabase (for model versioning)") but
nothing anywhere ever used them -- dead, aspirational config. Rather than
wire a live Supabase Postgres dependency into a background training
service without a real product/infra decision about where FL server
state should live long-term, this uses a local SQLite database: real
persistence, zero external dependencies, fully testable in this
environment. Migrating to Postgres/Supabase later (e.g. for multi-instance
deployments) is a reasonable future step -- the schema below is deliberately
simple enough that migrating it wouldn't be a rewrite.
"""

import sqlite3
import threading
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator


class Database:
    def __init__(self, path: str = "fl_server.db"):
        self.path = path
        self._lock = threading.Lock()
        self._init_schema()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.path, check_same_thread=False)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON")
        return conn

    @contextmanager
    def cursor(self) -> Iterator[sqlite3.Cursor]:
        """Serializes all writes -- SQLite handles concurrent readers fine
        but this server's write volume (device registration, round
        completion) is low enough that a single lock avoids any
        "database is locked" surprises without needing a connection pool."""
        with self._lock:
            conn = self._connect()
            try:
                cur = conn.cursor()
                yield cur
                conn.commit()
            finally:
                conn.close()

    def _init_schema(self) -> None:
        with self.cursor() as cur:
            cur.execute("""
                CREATE TABLE IF NOT EXISTS device_keys (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    device_id TEXT NOT NULL UNIQUE,
                    supabase_user_id TEXT NOT NULL,
                    key_hash TEXT NOT NULL UNIQUE,
                    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
                    created_at TEXT NOT NULL DEFAULT (datetime('now')),
                    last_used_at TEXT,
                    revoked_at TEXT
                )
            """)
            cur.execute("""
                CREATE TABLE IF NOT EXISTS privacy_budgets (
                    device_id TEXT PRIMARY KEY REFERENCES device_keys(device_id),
                    epsilon_spent REAL NOT NULL DEFAULT 0.0,
                    epsilon_budget REAL NOT NULL,
                    delta REAL NOT NULL,
                    rounds_participated INTEGER NOT NULL DEFAULT 0,
                    exhausted_at TEXT
                )
            """)
            cur.execute("""
                CREATE TABLE IF NOT EXISTS model_versions (
                    version TEXT PRIMARY KEY,
                    round_num INTEGER NOT NULL,
                    checkpoint_path TEXT NOT NULL,
                    accuracy REAL,
                    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'validated', 'rejected', 'promoted', 'rolled_back')),
                    parent_version TEXT,
                    created_at TEXT NOT NULL DEFAULT (datetime('now')),
                    validated_at TEXT,
                    rejection_reason TEXT
                )
            """)
            cur.execute("""
                CREATE TABLE IF NOT EXISTS round_metrics (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    round_num INTEGER NOT NULL,
                    participating_clients INTEGER NOT NULL,
                    failed_clients INTEGER NOT NULL DEFAULT 0,
                    accuracy REAL,
                    started_at TEXT NOT NULL DEFAULT (datetime('now')),
                    completed_at TEXT
                )
            """)
            cur.execute("""
                CREATE TABLE IF NOT EXISTS rate_limit_events (
                    device_id TEXT NOT NULL,
                    event_time TEXT NOT NULL DEFAULT (datetime('now'))
                )
            """)


_default_db: Database | None = None
_default_db_lock = threading.Lock()


def get_db(path: str = "fl_server.db") -> Database:
    """Process-wide singleton so every module shares one SQLite file/lock
    by default, while still letting tests pass an isolated path."""
    global _default_db
    with _default_db_lock:
        if _default_db is None or _default_db.path != path:
            _default_db = Database(path)
        return _default_db
