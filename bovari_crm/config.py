import os
from dataclasses import dataclass

try:
    from dotenv import load_dotenv

    load_dotenv()
except Exception:  # pragma: no cover
    pass


@dataclass
class Config:
    db_path: str = os.getenv("CRM_DB_PATH", "data/bovari_crm.db")
    host: str = os.getenv("CRM_HOST", "0.0.0.0")
    port: int = int(os.getenv("PORT", os.getenv("CRM_PORT", "8000")))
    # https://crm.example.uz — Twilio imzosini tekshirish va webhook havolalari uchun
    public_url: str = os.getenv("CRM_PUBLIC_URL", "").rstrip("/")
    # Cookie faqat HTTPS orqali yuborilsin (serverda true qiling)
    secure_cookies: bool = os.getenv("CRM_SECURE_COOKIES", "false").lower() == "true"
    session_days: int = int(os.getenv("CRM_SESSION_DAYS", "30"))
