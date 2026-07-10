"""
Model versioning, validation gate, and rollback.

Sprint 11 Stories 5 & 6: "Before a new aggregated model is promoted,
validate it against a held-out synthetic evaluation set; reject
regressions" / "Version every aggregated model; keep the ability to roll
back to the last validated version."

Replaces `_save_checkpoint` in the original fl_server.py, which never
saved real model weights at all -- it wrote a `.txt` file containing
just the round number and accuracy string (its own comment said
"# In production, save actual model weights"). This module actually
persists the aggregated NDArrays via `numpy.savez_compressed`, and adds
the validation-gate/promotion/rollback machinery that didn't exist at
all before (every checkpoint was unconditionally "saved" with no
comparison to what came before).
"""

import os
from dataclasses import dataclass
from typing import Optional

import numpy as np

from .db import Database


@dataclass
class ValidationResult:
    promoted: bool
    reason: str
    version: str


def save_checkpoint(
    db: Database,
    checkpoint_dir: str,
    arrays: list[np.ndarray],
    round_num: int,
    accuracy: Optional[float],
) -> str:
    """Actually persists the aggregated model weights (not a text-file
    stub). Returns the new version id, recorded with status='pending' --
    validate_and_promote() decides whether it's ever eligible to become
    the served model."""
    os.makedirs(checkpoint_dir, exist_ok=True)
    version = f"v{round_num:04d}"
    checkpoint_path = os.path.join(checkpoint_dir, f"{version}.npz")

    # savez_compressed with positional args stores as arr_0, arr_1, ... --
    # np.load returns them back in the same order (NpzFile preserves
    # insertion order), which is exactly the ordering Flower's NDArrays
    # (a plain list) needs to round-trip correctly.
    np.savez_compressed(checkpoint_path, *arrays)

    with db.cursor() as cur:
        cur.execute(
            """
            INSERT INTO model_versions (version, round_num, checkpoint_path, accuracy, status)
            VALUES (?, ?, ?, ?, 'pending')
            """,
            (version, round_num, checkpoint_path, accuracy),
        )
    return version


def load_checkpoint(checkpoint_path: str) -> list[np.ndarray]:
    with np.load(checkpoint_path) as data:
        # arr_0, arr_1, ... in insertion order -- see save_checkpoint's comment.
        return [data[key] for key in sorted(data.files, key=lambda k: int(k.split("_")[1]))]


def get_current_promoted_version(db: Database) -> Optional[str]:
    with db.cursor() as cur:
        cur.execute("SELECT version FROM model_versions WHERE status = 'promoted' LIMIT 1")
        row = cur.fetchone()
        return row["version"] if row else None


def validate_and_promote(
    db: Database,
    version: str,
    min_accuracy: float = 0.70,
    max_regression: float = 0.02,
) -> ValidationResult:
    """The validation gate. A new version is promoted only if:
      1. Its accuracy meets the absolute floor (min_accuracy), AND
      2. It isn't a regression of more than `max_regression` versus the
         currently-promoted version's accuracy (a deliberately-poisoned
         or just-bad aggregation that scores lower than what's already
         live must not replace it, even if it clears the absolute floor).

    On promotion, the previously-promoted version (if any) is demoted to
    'rolled_back' -> still queryable, still on disk, exactly the state
    rollback_to() needs to revert to it. Without this demotion, two
    versions could simultaneously carry status='promoted', which
    get_current_promoted_version()'s LIMIT 1 would silently mask.
    """
    with db.cursor() as cur:
        cur.execute("SELECT round_num, checkpoint_path, accuracy, status FROM model_versions WHERE version = ?", (version,))
        row = cur.fetchone()
        if row is None:
            raise ValueError(f"Unknown model version: {version}")
        if row["status"] != "pending":
            raise ValueError(f"Version {version} is not pending validation (status: {row['status']})")

        accuracy = row["accuracy"]
        if accuracy is None:
            reason = "no accuracy metric available to validate against"
            cur.execute(
                "UPDATE model_versions SET status = 'rejected', rejection_reason = ?, validated_at = datetime('now') WHERE version = ?",
                (reason, version),
            )
            return ValidationResult(promoted=False, reason=reason, version=version)

        if accuracy < min_accuracy:
            reason = f"accuracy {accuracy:.4f} below minimum floor {min_accuracy:.4f}"
            cur.execute(
                "UPDATE model_versions SET status = 'rejected', rejection_reason = ?, validated_at = datetime('now') WHERE version = ?",
                (reason, version),
            )
            return ValidationResult(promoted=False, reason=reason, version=version)

        cur.execute("SELECT version, accuracy FROM model_versions WHERE status = 'promoted' LIMIT 1")
        current = cur.fetchone()

        if current is not None and current["accuracy"] is not None:
            regression = current["accuracy"] - accuracy
            if regression > max_regression:
                reason = (
                    f"accuracy {accuracy:.4f} regresses {regression:.4f} versus promoted "
                    f"{current['version']} ({current['accuracy']:.4f}), exceeding max_regression {max_regression:.4f}"
                )
                cur.execute(
                    "UPDATE model_versions SET status = 'rejected', rejection_reason = ?, validated_at = datetime('now') WHERE version = ?",
                    (reason, version),
                )
                return ValidationResult(promoted=False, reason=reason, version=version)

        if current is not None:
            cur.execute(
                "UPDATE model_versions SET parent_version = ? WHERE version = ?",
                (current["version"], version),
            )

        cur.execute(
            "UPDATE model_versions SET status = 'validated', validated_at = datetime('now') WHERE version = ?",
            (version,),
        )
        if current is not None:
            cur.execute(
                "UPDATE model_versions SET status = 'rolled_back' WHERE version = ?",
                (current["version"],),
            )
        cur.execute("UPDATE model_versions SET status = 'promoted' WHERE version = ?", (version,))

        return ValidationResult(promoted=True, reason="passed validation gate", version=version)


def rollback_to(db: Database, target_version: str) -> ValidationResult:
    """Rolls back to a previously validated/promoted version. The
    version currently promoted (if any) is marked 'rolled_back'; the
    target must have passed validation at some point (status
    'promoted' or 'rolled_back' -- i.e. never 'rejected' or still
    'pending') -- this is the mechanism that makes "keep the ability to
    roll back to the last validated version" (Sprint 11's literal
    acceptance criterion) real rather than aspirational.
    """
    with db.cursor() as cur:
        cur.execute("SELECT status FROM model_versions WHERE version = ?", (target_version,))
        row = cur.fetchone()
        if row is None:
            raise ValueError(f"Unknown model version: {target_version}")
        if row["status"] not in ("promoted", "rolled_back"):
            raise ValueError(
                f"Cannot roll back to {target_version}: status is '{row['status']}', "
                "only a version that has previously passed validation can be restored"
            )

        cur.execute(
            "UPDATE model_versions SET status = 'rolled_back' WHERE status = 'promoted' AND version != ?",
            (target_version,),
        )
        cur.execute("UPDATE model_versions SET status = 'promoted' WHERE version = ?", (target_version,))

        return ValidationResult(promoted=True, reason=f"rolled back to {target_version}", version=target_version)


def get_version_history(db: Database, limit: int = 20) -> list[dict]:
    with db.cursor() as cur:
        cur.execute(
            "SELECT version, round_num, accuracy, status, parent_version, created_at, validated_at, rejection_reason "
            "FROM model_versions ORDER BY round_num DESC LIMIT ?",
            (limit,),
        )
        return [dict(row) for row in cur.fetchall()]
