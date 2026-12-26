"""SQLite persistence for experiment history (stdlib sqlite3)."""

import json
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

DB_PATH = Path(__file__).resolve().parents[2] / "quantumshield.db"

_SCHEMA = """
CREATE TABLE IF NOT EXISTS experiments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mode TEXT NOT NULL,
    num_bits INTEGER NOT NULL,
    seed INTEGER,
    shots INTEGER NOT NULL DEFAULT 1,
    eve_probability REAL NOT NULL DEFAULT 1.0,
    noise_probability REAL NOT NULL DEFAULT 0.0,
    qber REAL NOT NULL,
    errors INTEGER NOT NULL,
    sifted_key_length INTEGER NOT NULL,
    verdict TEXT NOT NULL,
    result_json TEXT NOT NULL,
    created_at TEXT NOT NULL
);
"""


def _connect() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with _connect() as conn:
        conn.executescript(_SCHEMA)


def insert_experiment(record: dict) -> int:
    with _connect() as conn:
        cur = conn.execute(
            """INSERT INTO experiments
               (mode, num_bits, seed, shots, eve_probability, noise_probability,
                qber, errors, sifted_key_length, verdict, result_json, created_at)
               VALUES (?,?,?,?,?,?,?,?,?,?,?,?)""",
            (
                record["mode"], record["num_bits"], record.get("seed"),
                record.get("shots", 1), record.get("eve_probability", 1.0),
                record.get("noise_probability", 0.0), record["qber"],
                record["errors"], record["sifted_key_length"], record["verdict"],
                json.dumps(record["result"]),
                datetime.now(timezone.utc).isoformat(),
            ),
        )
        return cur.lastrowid


def list_experiments(limit: int = 100) -> list[dict]:
    with _connect() as conn:
        rows = conn.execute(
            """SELECT id, mode, num_bits, seed, shots, eve_probability,
                      noise_probability, qber, errors, sifted_key_length,
                      verdict, created_at
               FROM experiments ORDER BY id DESC LIMIT ?""",
            (limit,),
        ).fetchall()
    return [dict(r) for r in rows]


def get_experiment(exp_id: int) -> dict | None:
    with _connect() as conn:
        row = conn.execute("SELECT * FROM experiments WHERE id = ?", (exp_id,)).fetchone()
    if row is None:
        return None
    d = dict(row)
    d["result"] = json.loads(d.pop("result_json"))
    return d


def delete_experiment(exp_id: int) -> bool:
    with _connect() as conn:
        cur = conn.execute("DELETE FROM experiments WHERE id = ?", (exp_id,))
        return cur.rowcount > 0
