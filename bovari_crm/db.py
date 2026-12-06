"""SQLite sxemasi va yordamchi funksiyalar."""
import os
import sqlite3
from datetime import datetime, timedelta, timezone

SCHEMA = """
CREATE TABLE IF NOT EXISTS businesses(
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    fixed_fee INTEGER NOT NULL DEFAULT 3000000,
    percent REAL NOT NULL DEFAULT 5,
    operator_phone TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS users(
    id INTEGER PRIMARY KEY,
    role TEXT NOT NULL CHECK(role IN ('admin','founder','operator')),
    business_id INTEGER REFERENCES businesses(id),
    full_name TEXT NOT NULL DEFAULT '',
    login TEXT NOT NULL UNIQUE,
    login_method TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions(
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    acting_user_id INTEGER REFERENCES users(id),
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS reset_codes(
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    code_hash TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    used INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS phone_numbers(
    id INTEGER PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id),
    number TEXT NOT NULL UNIQUE,
    source TEXT NOT NULL DEFAULT 'other',
    label TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS products(
    id INTEGER PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id),
    category TEXT NOT NULL DEFAULT 'set',
    name TEXT NOT NULL,
    price INTEGER NOT NULL DEFAULT 0,
    cost INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS contacts(
    id INTEGER PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id),
    phone TEXT NOT NULL,
    name TEXT NOT NULL DEFAULT '',
    title TEXT NOT NULL DEFAULT '',
    instagram TEXT NOT NULL DEFAULT '',
    note TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT '',
    calls_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    last_call_at TEXT,
    UNIQUE(business_id, phone)
);
CREATE TABLE IF NOT EXISTS calls(
    id INTEGER PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id),
    contact_id INTEGER NOT NULL REFERENCES contacts(id),
    from_number TEXT NOT NULL,
    to_number TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT '',
    call_sid TEXT UNIQUE,
    status TEXT NOT NULL DEFAULT 'ringing',
    duration INTEGER NOT NULL DEFAULT 0,
    seen INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    ended_at TEXT
);
CREATE TABLE IF NOT EXISTS orders(
    id INTEGER PRIMARY KEY,
    business_id INTEGER NOT NULL REFERENCES businesses(id),
    contact_id INTEGER NOT NULL REFERENCES contacts(id),
    call_id INTEGER REFERENCES calls(id),
    operator_id INTEGER REFERENCES users(id),
    status TEXT NOT NULL CHECK(status IN ('active','not_ordered','cancelled','delivered')),
    total INTEGER NOT NULL DEFAULT 0,
    cost_total INTEGER NOT NULL DEFAULT 0,
    address TEXT NOT NULL DEFAULT '',
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    closed_at TEXT
);
CREATE TABLE IF NOT EXISTS order_items(
    id INTEGER PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER,
    name TEXT NOT NULL,
    price INTEGER NOT NULL,
    cost INTEGER NOT NULL,
    qty INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS settings(
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_calls_biz ON calls(business_id, created_at);
CREATE INDEX IF NOT EXISTS idx_orders_biz ON orders(business_id, status, closed_at);
CREATE INDEX IF NOT EXISTS idx_contacts_biz ON contacts(business_id, last_call_at);
"""

# Toshkent vaqti (UTC+5, yozgi vaqt yo'q)
TASHKENT = timezone(timedelta(hours=5))


def now() -> str:
    """UTC vaqt, leksikografik solishtirish uchun yagona format."""
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S")


def ts_after(**delta) -> str:
    return (datetime.now(timezone.utc) + timedelta(**delta)).strftime("%Y-%m-%d %H:%M:%S")


def month_range_utc(month: str) -> tuple[str, str]:
    """'2026-12' → Toshkent vaqti bo'yicha oy chegaralari (UTC satrlarda)."""
    year, mon = (int(x) for x in month.split("-"))
    start = datetime(year, mon, 1, tzinfo=TASHKENT)
    end = datetime(year + (mon == 12), mon % 12 + 1, 1, tzinfo=TASHKENT)
    fmt = "%Y-%m-%d %H:%M:%S"
    return (start.astimezone(timezone.utc).strftime(fmt), end.astimezone(timezone.utc).strftime(fmt))


def current_month() -> str:
    return datetime.now(TASHKENT).strftime("%Y-%m")


def connect(path: str) -> sqlite3.Connection:
    if path != ":memory:":
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    conn = sqlite3.connect(path, check_same_thread=False, timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys=ON")
    if path != ":memory:":
        conn.execute("PRAGMA journal_mode=WAL")
    return conn


def init(conn: sqlite3.Connection) -> None:
    conn.executescript(SCHEMA)
    conn.commit()


def row(r) -> dict | None:
    return dict(r) if r is not None else None


def rows(rs) -> list[dict]:
    return [dict(r) for r in rs]


def get_setting(conn, key: str, default: str = "") -> str:
    r = conn.execute("SELECT value FROM settings WHERE key=?", (key,)).fetchone()
    return r["value"] if r else default


def set_setting(conn, key: str, value: str) -> None:
    conn.execute(
        "INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
        (key, value),
    )
