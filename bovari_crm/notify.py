"""SMS (Twilio) va email (SMTP) yuborish. Sozlamalar Akobir hisobidagi ⚙️ bo'limidan olinadi."""
import base64
import json
import logging
import smtplib
import ssl
import urllib.error
import urllib.parse
import urllib.request
from email.message import EmailMessage

from . import db

log = logging.getLogger("bovari_crm")


class NotConfigured(Exception):
    pass


def send_sms(conn, to: str, text: str) -> None:
    sid = db.get_setting(conn, "twilio_sid")
    token = db.get_setting(conn, "twilio_token")
    sender = db.get_setting(conn, "twilio_sms_from")
    if not (sid and token and sender):
        raise NotConfigured("Twilio SMS sozlanmagan (Account SID, Auth Token, SMS jo'natuvchi raqam)")
    data = urllib.parse.urlencode({"To": to, "From": sender, "Body": text}).encode()
    req = urllib.request.Request(
        f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json", data=data, method="POST"
    )
    req.add_header("Authorization", "Basic " + base64.b64encode(f"{sid}:{token}".encode()).decode())
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            resp.read()
    except urllib.error.HTTPError as e:
        detail = e.read().decode(errors="ignore")
        try:
            detail = json.loads(detail).get("message", detail)
        except Exception:
            pass
        raise RuntimeError(f"Twilio xatosi: {detail}") from e


def send_email(conn, to: str, subject: str, text: str) -> None:
    host = db.get_setting(conn, "smtp_host")
    port = int(db.get_setting(conn, "smtp_port", "587") or 587)
    user = db.get_setting(conn, "smtp_user")
    password = db.get_setting(conn, "smtp_password")
    sender = db.get_setting(conn, "smtp_from") or user
    if not (host and user and password):
        raise NotConfigured("Email (SMTP) sozlanmagan")
    msg = EmailMessage()
    msg["From"] = f"BovariCRM <{sender}>"
    msg["To"] = to
    msg["Subject"] = subject
    msg.set_content(text)
    ctx = ssl.create_default_context()
    if port == 465:
        with smtplib.SMTP_SSL(host, port, context=ctx, timeout=20) as s:
            s.login(user, password)
            s.send_message(msg)
    else:
        with smtplib.SMTP(host, port, timeout=20) as s:
            s.starttls(context=ctx)
            s.login(user, password)
            s.send_message(msg)


def send_reset_code(conn, login: str, method: str, code: str) -> None:
    text = f"BovariCRM parolni tiklash kodi: {code}. Kod 15 daqiqa amal qiladi. Uni hech kimga bermang."
    try:
        if method == "phone":
            send_sms(conn, login, text)
        else:
            send_email(conn, login, "BovariCRM — parolni tiklash kodi", text)
    except NotConfigured as e:
        # Servis sozlanmagan bo'lsa kod faqat server logiga yoziladi (egasi ko'radi)
        log.warning("Parol tiklash kodi yuborilmadi (%s). %s uchun kod: %s", e, login, code)
    except Exception:
        log.exception("Parol tiklash kodini yuborishda xato")
