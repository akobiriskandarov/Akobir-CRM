"""Kiruvchi qo'ng'iroqlar: Twilio webhooklari va boshqa ATS uchun umumiy webhook."""
import base64
import hashlib
import hmac
from xml.sax.saxutils import escape, quoteattr

from . import db
from .security import normalize_phone

SOURCES = {
    "instagram": "Instagram reklama",
    "facebook": "Facebook reklama",
    "main": "Asosiy raqam",
    "other": "Boshqa",
}


def twilio_signature(auth_token: str, url: str, params: dict) -> str:
    payload = url + "".join(k + params[k] for k in sorted(params))
    digest = hmac.new(auth_token.encode(), payload.encode(), hashlib.sha1).digest()
    return base64.b64encode(digest).decode()


def valid_twilio_request(auth_token: str, urls: list[str], params: dict, signature: str) -> bool:
    if not signature:
        return False
    return any(hmac.compare_digest(twilio_signature(auth_token, u, params), signature) for u in urls)


def register_call(conn, from_number: str, to_number: str, call_sid: str | None = None) -> dict | None:
    """Kiruvchi qo'ng'iroqni yozadi: raqam → biznes, kontaktni yaratadi/yangilaydi.

    Natija: {'call_id', 'business', 'contact', 'source'} yoki None (raqam hech bir biznesga ulanmagan).
    """
    to_n = normalize_phone(to_number)
    from_n = normalize_phone(from_number) or (from_number or "Noma'lum")
    num = db.row(conn.execute("SELECT * FROM phone_numbers WHERE number=?", (to_n,)).fetchone())
    if num is None:
        return None
    if call_sid:
        existing = conn.execute("SELECT id FROM calls WHERE call_sid=?", (call_sid,)).fetchone()
        if existing:  # Twilio qayta yuborgan bo'lsa takrorlamaymiz
            call = db.row(conn.execute("SELECT * FROM calls WHERE id=?", (existing["id"],)).fetchone())
            business = db.row(conn.execute("SELECT * FROM businesses WHERE id=?", (call["business_id"],)).fetchone())
            contact = db.row(conn.execute("SELECT * FROM contacts WHERE id=?", (call["contact_id"],)).fetchone())
            return {"call_id": call["id"], "business": business, "contact": contact, "source": call["source"]}
    business = db.row(conn.execute("SELECT * FROM businesses WHERE id=?", (num["business_id"],)).fetchone())
    t = db.now()
    conn.execute(
        """INSERT INTO contacts(business_id, phone, source, calls_count, created_at, last_call_at)
           VALUES(?,?,?,1,?,?)
           ON CONFLICT(business_id, phone) DO UPDATE SET
             calls_count = calls_count + 1, last_call_at = excluded.last_call_at""",
        (business["id"], from_n, num["source"], t, t),
    )
    contact = db.row(
        conn.execute("SELECT * FROM contacts WHERE business_id=? AND phone=?", (business["id"], from_n)).fetchone()
    )
    cur = conn.execute(
        """INSERT INTO calls(business_id, contact_id, from_number, to_number, source, call_sid, status, created_at)
           VALUES(?,?,?,?,?,?, 'ringing', ?)""",
        (business["id"], contact["id"], from_n, to_n, num["source"], call_sid, t),
    )
    conn.commit()
    return {"call_id": cur.lastrowid, "business": business, "contact": contact, "source": num["source"]}


def finish_call(conn, call_sid: str, dial_status: str, duration: int) -> None:
    status = "answered" if dial_status == "completed" else "missed"
    conn.execute(
        "UPDATE calls SET status=?, duration=?, ended_at=? WHERE call_sid=?",
        (status, duration, db.now(), call_sid),
    )
    conn.commit()


def twiml(body: str) -> str:
    return f'<?xml version="1.0" encoding="UTF-8"?><Response>{body}</Response>'


def dial_twiml(operator_phone: str, caller: str, twilio_number: str, mode: str, action_url: str) -> str:
    """Qo'ng'iroqni operator telefoniga yo'naltiradi.

    mode='caller' — operator telefonida mijoz raqami ko'rinadi (ba'zi operatorlar buni almashtirishi mumkin);
    mode='twilio' — operator telefonida Twilio raqami ko'rinadi (mijoz raqami baribir CRM'da chiqadi).
    """
    if not operator_phone:
        return twiml(
            '<Say language="ru-RU">Извините, оператор сейчас недоступен. Перезвоните позже.</Say><Hangup/>'
        )
    caller_id = caller if mode == "caller" and caller.startswith("+") else twilio_number
    return twiml(
        f"<Dial callerId={quoteattr(caller_id)} timeout=\"25\" action={quoteattr(action_url)} method=\"POST\">"
        f"<Number>{escape(operator_phone)}</Number></Dial>"
    )
