"""SQLite: tanlangan agent va loyiha, suhbat tarixi, xarajat, lidlar (CRM) va post qoralamalari."""

from __future__ import annotations

import sqlite3
import threading
import time
from pathlib import Path
from typing import Any

LEAD_STATUSES = ("yangi", "aloqada", "avans", "tasdiqlandi", "bekor")
DRAFT_PLATFORMS = ("telegram", "instagram")

SCHEMA = """
CREATE TABLE IF NOT EXISTS user_state (
    user_id    INTEGER PRIMARY KEY,
    agent_key  TEXT NOT NULL,
    updated_at REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS turns (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL,
    agent_key  TEXT NOT NULL,
    user_text  TEXT NOT NULL,
    reply_text TEXT NOT NULL,
    created_at REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_turns_user_agent ON turns(user_id, agent_key, id);
CREATE TABLE IF NOT EXISTS usage_log (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER NOT NULL,
    agent_key     TEXT NOT NULL,
    input_tokens  INTEGER NOT NULL,
    output_tokens INTEGER NOT NULL,
    cache_read    INTEGER NOT NULL,
    created_at    REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS user_project (
    user_id     INTEGER PRIMARY KEY,
    project_key TEXT NOT NULL,
    updated_at  REAL NOT NULL
);
CREATE TABLE IF NOT EXISTS leads (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    project_key TEXT NOT NULL,
    tg_user_id  INTEGER,
    tg_username TEXT,
    name        TEXT NOT NULL,
    phone       TEXT NOT NULL,
    trip_date   TEXT NOT NULL DEFAULT '',
    people      INTEGER,
    group_type  TEXT NOT NULL DEFAULT '',
    note        TEXT NOT NULL DEFAULT '',
    status      TEXT NOT NULL DEFAULT 'yangi',
    created_at  REAL NOT NULL,
    updated_at  REAL NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_leads_project ON leads(project_key, id);
CREATE TABLE IF NOT EXISTS drafts (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    project_key TEXT NOT NULL,
    platform    TEXT NOT NULL,
    text        TEXT NOT NULL,
    image_url   TEXT NOT NULL DEFAULT '',
    status      TEXT NOT NULL DEFAULT 'kutilmoqda',
    result      TEXT NOT NULL DEFAULT '',
    created_by  INTEGER,
    created_at  REAL NOT NULL,
    updated_at  REAL NOT NULL
);
"""

LEAD_FIELDS = (
    "id", "project_key", "tg_user_id", "tg_username", "name", "phone", "trip_date",
    "people", "group_type", "note", "status", "created_at", "updated_at",
)
DRAFT_FIELDS = (
    "id", "project_key", "platform", "text", "image_url", "status", "result",
    "created_by", "created_at", "updated_at",
)


class Storage:
    def __init__(self, path: str) -> None:
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        self._conn = sqlite3.connect(path, check_same_thread=False)
        self._conn.executescript(SCHEMA)
        self._lock = threading.Lock()

    # ------------------------------------------------------------ agent choice
    def get_agent(self, user_id: int) -> str | None:
        row = self._conn.execute(
            "SELECT agent_key FROM user_state WHERE user_id = ?", (user_id,)
        ).fetchone()
        return row[0] if row else None

    def set_agent(self, user_id: int, agent_key: str) -> None:
        with self._lock, self._conn:
            self._conn.execute(
                "INSERT INTO user_state(user_id, agent_key, updated_at) VALUES (?, ?, ?) "
                "ON CONFLICT(user_id) DO UPDATE SET agent_key = excluded.agent_key, "
                "updated_at = excluded.updated_at",
                (user_id, agent_key, time.time()),
            )

    # ----------------------------------------------------------- project choice
    def get_project(self, user_id: int) -> str | None:
        row = self._conn.execute(
            "SELECT project_key FROM user_project WHERE user_id = ?", (user_id,)
        ).fetchone()
        return row[0] if row else None

    def set_project(self, user_id: int, project_key: str) -> None:
        with self._lock, self._conn:
            self._conn.execute(
                "INSERT INTO user_project(user_id, project_key, updated_at) VALUES (?, ?, ?) "
                "ON CONFLICT(user_id) DO UPDATE SET project_key = excluded.project_key, "
                "updated_at = excluded.updated_at",
                (user_id, project_key, time.time()),
            )

    # ----------------------------------------------------------------- history
    def history(self, user_id: int, agent_key: str, max_turns: int) -> list[dict[str, str]]:
        """Oxirgi `max_turns` ta savol-javob, Claude messages formatida (eski → yangi)."""
        rows = self._conn.execute(
            "SELECT user_text, reply_text FROM turns WHERE user_id = ? AND agent_key = ? "
            "ORDER BY id DESC LIMIT ?",
            (user_id, agent_key, max_turns),
        ).fetchall()
        messages: list[dict[str, str]] = []
        for user_text, reply_text in reversed(rows):
            messages.append({"role": "user", "content": user_text})
            messages.append({"role": "assistant", "content": reply_text})
        return messages

    def add_turn(self, user_id: int, agent_key: str, user_text: str, reply_text: str) -> None:
        with self._lock, self._conn:
            self._conn.execute(
                "INSERT INTO turns(user_id, agent_key, user_text, reply_text, created_at) "
                "VALUES (?, ?, ?, ?, ?)",
                (user_id, agent_key, user_text, reply_text, time.time()),
            )

    def count_turns_since(self, user_id: int, agent_key: str, since_ts: float) -> int:
        row = self._conn.execute(
            "SELECT COUNT(*) FROM turns WHERE user_id = ? AND agent_key = ? AND created_at >= ?",
            (user_id, agent_key, since_ts),
        ).fetchone()
        return int(row[0])

    def reset(self, user_id: int, agent_key: str | None = None) -> int:
        with self._lock, self._conn:
            if agent_key is None:
                cur = self._conn.execute("DELETE FROM turns WHERE user_id = ?", (user_id,))
            else:
                cur = self._conn.execute(
                    "DELETE FROM turns WHERE user_id = ? AND agent_key = ?", (user_id, agent_key)
                )
            return cur.rowcount

    # ------------------------------------------------------------------- usage
    def log_usage(
        self, user_id: int, agent_key: str, input_tokens: int, output_tokens: int, cache_read: int
    ) -> None:
        with self._lock, self._conn:
            self._conn.execute(
                "INSERT INTO usage_log(user_id, agent_key, input_tokens, output_tokens, "
                "cache_read, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                (user_id, agent_key, input_tokens, output_tokens, cache_read, time.time()),
            )

    def usage_since(self, since_ts: float) -> list[tuple[str, int, int, int, int]]:
        """(agent_key, so'rovlar soni, input, output, cache_read) ro'yxati."""
        return self._conn.execute(
            "SELECT agent_key, COUNT(*), SUM(input_tokens), SUM(output_tokens), SUM(cache_read) "
            "FROM usage_log WHERE created_at >= ? GROUP BY agent_key ORDER BY COUNT(*) DESC",
            (since_ts,),
        ).fetchall()

    # ------------------------------------------------------------------- leads
    def add_lead(
        self,
        project_key: str,
        *,
        name: str,
        phone: str,
        trip_date: str = "",
        people: int | None = None,
        group_type: str = "",
        note: str = "",
        tg_user_id: int | None = None,
        tg_username: str | None = None,
    ) -> int:
        now = time.time()
        with self._lock, self._conn:
            cur = self._conn.execute(
                "INSERT INTO leads(project_key, tg_user_id, tg_username, name, phone, trip_date, "
                "people, group_type, note, status, created_at, updated_at) "
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'yangi', ?, ?)",
                (project_key, tg_user_id, tg_username, name, phone, trip_date, people,
                 group_type, note, now, now),
            )
            return int(cur.lastrowid)

    def count_leads_since(self, tg_user_id: int, since_ts: float) -> int:
        row = self._conn.execute(
            "SELECT COUNT(*) FROM leads WHERE tg_user_id = ? AND created_at >= ?", (tg_user_id, since_ts)
        ).fetchone()
        return int(row[0])

    def leads(self, project_key: str, status: str | None = None, limit: int = 20) -> list[dict[str, Any]]:
        sql = f"SELECT {', '.join(LEAD_FIELDS)} FROM leads WHERE project_key = ?"
        args: list[Any] = [project_key]
        if status:
            sql += " AND status = ?"
            args.append(status)
        sql += " ORDER BY id DESC LIMIT ?"
        args.append(limit)
        return [dict(zip(LEAD_FIELDS, row)) for row in self._conn.execute(sql, args).fetchall()]

    def update_lead(self, project_key: str, lead_id: int, status: str, note: str = "") -> bool:
        if status not in LEAD_STATUSES:
            raise ValueError(f"Noma'lum holat: {status}")
        with self._lock, self._conn:
            if note:
                cur = self._conn.execute(
                    "UPDATE leads SET status = ?, note = CASE WHEN note = '' THEN ? "
                    "ELSE note || char(10) || ? END, updated_at = ? WHERE id = ? AND project_key = ?",
                    (status, note, note, time.time(), lead_id, project_key),
                )
            else:
                cur = self._conn.execute(
                    "UPDATE leads SET status = ?, updated_at = ? WHERE id = ? AND project_key = ?",
                    (status, time.time(), lead_id, project_key),
                )
            return cur.rowcount > 0

    # ------------------------------------------------------------------ drafts
    def add_draft(
        self, project_key: str, platform: str, text: str, image_url: str = "", created_by: int | None = None
    ) -> int:
        if platform not in DRAFT_PLATFORMS:
            raise ValueError(f"Noma'lum platforma: {platform}")
        now = time.time()
        with self._lock, self._conn:
            cur = self._conn.execute(
                "INSERT INTO drafts(project_key, platform, text, image_url, status, created_by, "
                "created_at, updated_at) VALUES (?, ?, ?, ?, 'kutilmoqda', ?, ?, ?)",
                (project_key, platform, text, image_url, created_by, now, now),
            )
            return int(cur.lastrowid)

    def get_draft(self, draft_id: int) -> dict[str, Any] | None:
        row = self._conn.execute(
            f"SELECT {', '.join(DRAFT_FIELDS)} FROM drafts WHERE id = ?", (draft_id,)
        ).fetchone()
        return dict(zip(DRAFT_FIELDS, row)) if row else None

    def claim_draft(self, draft_id: int) -> bool:
        """Qoralamani 'chop etilmoqda' holatiga o'tkazadi. Ikki marta bosilsa, ikkinchisi False."""
        with self._lock, self._conn:
            cur = self._conn.execute(
                "UPDATE drafts SET status = 'chop etilmoqda', updated_at = ? "
                "WHERE id = ? AND status = 'kutilmoqda'",
                (time.time(), draft_id),
            )
            return cur.rowcount > 0

    def set_draft_status(self, draft_id: int, status: str, result: str = "") -> None:
        with self._lock, self._conn:
            self._conn.execute(
                "UPDATE drafts SET status = ?, result = ?, updated_at = ? WHERE id = ?",
                (status, result, time.time(), draft_id),
            )

    def drafts(
        self, project_key: str, platform: str | None = None, status: str | None = None, limit: int = 10
    ) -> list[dict[str, Any]]:
        sql = f"SELECT {', '.join(DRAFT_FIELDS)} FROM drafts WHERE project_key = ?"
        args: list[Any] = [project_key]
        if platform:
            sql += " AND platform = ?"
            args.append(platform)
        if status:
            sql += " AND status = ?"
            args.append(status)
        sql += " ORDER BY id DESC LIMIT ?"
        args.append(limit)
        return [dict(zip(DRAFT_FIELDS, row)) for row in self._conn.execute(sql, args).fetchall()]

    def close(self) -> None:
        self._conn.close()
