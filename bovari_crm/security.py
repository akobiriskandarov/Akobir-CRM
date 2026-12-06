"""Parollar, tokenlar, login va telefon raqamlarini normallashtirish."""
import hashlib
import hmac
import re
import secrets
import time
from collections import defaultdict, deque

GMAIL_DOMAINS = ("gmail.com", "googlemail.com")
ICLOUD_DOMAINS = ("icloud.com", "me.com", "mac.com")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    dk = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1, dklen=32)
    return f"scrypt${salt.hex()}${dk.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        _, salt_hex, dk_hex = stored.split("$")
        dk = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt_hex), n=2**14, r=8, p=1, dklen=32)
        return hmac.compare_digest(dk.hex(), dk_hex)
    except Exception:
        return False


def new_token() -> str:
    return secrets.token_urlsafe(32)


def sha(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()


def new_code() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"


def normalize_phone(raw: str) -> str:
    """'90 123 45 67', '+998 (90) 123-45-67', '998901234567' → '+998901234567'."""
    raw = (raw or "").strip()
    digits = re.sub(r"\D", "", raw)
    if not digits:
        return ""
    if raw.startswith("00"):
        digits = digits[2:]
    if len(digits) == 9:  # O'zbekiston mahalliy formati
        digits = "998" + digits
    return "+" + digits


def detect_login(raw: str) -> tuple[str, str]:
    """Login va usulini aniqlaydi: (login, method). method: phone|gmail|icloud|email."""
    raw = (raw or "").strip()
    if "@" in raw:
        email = raw.lower()
        if not EMAIL_RE.match(email):
            raise ValueError("Email noto'g'ri")
        domain = email.rsplit("@", 1)[1]
        if domain in GMAIL_DOMAINS:
            return email, "gmail"
        if domain in ICLOUD_DOMAINS:
            return email, "icloud"
        return email, "email"
    phone = normalize_phone(raw)
    if len(phone) < 8:
        raise ValueError("Telefon raqam noto'g'ri")
    return phone, "phone"


def mask_login(login: str) -> str:
    if "@" in login:
        name, domain = login.split("@", 1)
        return (name[:2] + "***@" + domain) if len(name) > 2 else ("***@" + domain)
    return login[:4] + " *** ** " + login[-2:] if len(login) > 6 else login


class RateLimiter:
    """Oddiy xotiradagi cheklovchi: kalit bo'yicha `limit` ta urinish / `window` soniya."""

    def __init__(self, limit: int, window: int):
        self.limit, self.window = limit, window
        self.hits: dict[str, deque] = defaultdict(deque)

    def allow(self, key: str) -> bool:
        t = time.monotonic()
        q = self.hits[key]
        while q and t - q[0] > self.window:
            q.popleft()
        if len(q) >= self.limit:
            return False
        q.append(t)
        return True
