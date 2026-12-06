"""BovariCRM HTTP API (FastAPI) va statik interfeys."""
import contextvars
import logging
import os
import secrets
from contextlib import nullcontext
from dataclasses import dataclass
from typing import Literal

from fastapi import Depends, FastAPI, HTTPException, Request, Response
from fastapi.responses import FileResponse, PlainTextResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from . import db, notify, telephony
from .config import Config
from .security import (
    RateLimiter,
    detect_login,
    hash_password,
    mask_login,
    new_code,
    new_token,
    normalize_phone,
    sha,
    verify_password,
)

log = logging.getLogger("bovari_crm")
STATIC = os.path.join(os.path.dirname(__file__), "static")
COOKIE = "bcrm_session"

ROLE_TITLES = {"admin": "Akobir (administrator)", "founder": "Asoschi", "operator": "Operator"}
STATUS_TITLES = {
    "active": "Buyurtma qildi",
    "not_ordered": "Buyurtma qilmadi",
    "cancelled": "Bekor qilindi",
    "delivered": "Yetkazildi va to'landi",
}
INTEGRATION_KEYS = {
    "twilio_sid": False,
    "twilio_token": True,
    "twilio_sms_from": False,
    "twilio_callerid_mode": False,
    "public_url": False,
    "smtp_host": False,
    "smtp_port": False,
    "smtp_user": False,
    "smtp_password": True,
    "smtp_from": False,
}


# ---------------------------------------------------------------- modellar
class RegisterIn(BaseModel):
    method: Literal["phone", "gmail", "icloud"]
    login: str
    password: str = Field(min_length=1)
    full_name: str = ""


class LoginIn(BaseModel):
    login: str
    password: str


class ResetRequestIn(BaseModel):
    login: str


class ResetConfirmIn(BaseModel):
    login: str
    code: str
    password: str = Field(min_length=1)


class SwitchIn(BaseModel):
    user_id: int


class ProfileIn(BaseModel):
    full_name: str | None = None
    password: str | None = None
    current_password: str | None = None


class BusinessIn(BaseModel):
    name: str | None = None
    fixed_fee: int | None = Field(default=None, ge=0)
    percent: float | None = Field(default=None, ge=0, le=100)
    operator_phone: str | None = None


class UserIn(BaseModel):
    role: Literal["founder", "operator", "admin"] | None = None
    business_id: int | None = None
    full_name: str | None = None
    login: str | None = None
    password: str | None = None
    active: bool | None = None


class ProductIn(BaseModel):
    category: Literal["set", "roll", "other"] | None = None
    name: str | None = None
    price: int | None = Field(default=None, ge=0)
    cost: int | None = Field(default=None, ge=0)
    active: bool | None = None
    sort: int | None = None


class ContactIn(BaseModel):
    phone: str | None = None
    name: str | None = None
    title: Literal["", "aka", "opa"] | None = None
    instagram: str | None = None
    note: str | None = None


class ItemIn(BaseModel):
    product_id: int
    qty: int = Field(ge=1, le=999)


class OrderIn(BaseModel):
    contact_id: int | None = None
    phone: str | None = None
    call_id: int | None = None
    items: list[ItemIn] | None = None
    status: Literal["active", "not_ordered", "cancelled", "delivered"] | None = None
    address: str | None = None
    note: str | None = None


class NumberIn(BaseModel):
    business_id: int
    number: str
    source: Literal["instagram", "facebook", "main", "other"] = "other"
    label: str = ""


class TestIn(BaseModel):
    channel: Literal["sms", "email"]
    to: str


# ---------------------------------------------------------------- yordamchilar
@dataclass
class Ctx:
    real: dict
    acting: dict | None
    token_hash: str

    @property
    def user(self) -> dict:
        return self.acting or self.real


def public_user(u: dict) -> dict:
    return {
        "id": u["id"],
        "account_no": f"BC-{u['id']:05d}",
        "role": u["role"],
        "role_title": ROLE_TITLES[u["role"]],
        "business_id": u["business_id"],
        "full_name": u["full_name"],
        "login": u["login"],
        "login_method": u["login_method"],
        "active": bool(u["active"]),
        "created_at": u["created_at"],
    }


def bad(msg: str, code: int = 400):
    raise HTTPException(status_code=code, detail=msg)


def clean_instagram(v: str) -> str:
    v = (v or "").strip()
    for prefix in ("https://www.instagram.com/", "https://instagram.com/", "instagram.com/"):
        if v.lower().startswith(prefix):
            v = v[len(prefix):]
    v = v.strip("/").lstrip("@")
    return ("@" + v) if v else ""


_current_conn: contextvars.ContextVar = contextvars.ContextVar("bcrm_conn")


class _ConnProxy:
    """Har bir HTTP so'rov o'z SQLite ulanishini oladi (DBMiddleware), kod esa `conn` deb murojaat qiladi."""

    def __getattr__(self, name):
        return getattr(_current_conn.get(), name)


class DBMiddleware:
    def __init__(self, app, path: str):
        self.app, self.path = app, path

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        c = db.connect(self.path)
        token = _current_conn.set(c)
        try:
            await self.app(scope, receive, send)
        finally:
            if c.in_transaction:  # xato bo'lsa yarim yozuvlar saqlanmaydi
                c.rollback()
            c.close()
            _current_conn.reset(token)


def create_app(config: Config | None = None) -> FastAPI:
    cfg = config or Config()
    init_conn = db.connect(cfg.db_path)
    db.init(init_conn)
    init_conn.close()
    conn = _ConnProxy()
    lock = nullcontext()
    login_limiter = RateLimiter(10, 300)
    reset_limiter = RateLimiter(5, 900)

    app = FastAPI(title="BovariCRM", docs_url=None, redoc_url=None)
    app.add_middleware(DBMiddleware, path=cfg.db_path)
    app.state.config = cfg

    def get_db():
        return _current_conn.get()

    # ------------------------------------------------------------ sessiya
    def load_ctx(request: Request) -> Ctx | None:
        token = request.cookies.get(COOKIE)
        if not token:
            return None
        th = sha(token)
        s = conn.execute(
            "SELECT * FROM sessions WHERE token_hash=? AND expires_at > ?", (th, db.now())
        ).fetchone()
        if not s:
            return None
        real = db.row(conn.execute("SELECT * FROM users WHERE id=? AND active=1", (s["user_id"],)).fetchone())
        if not real:
            return None
        acting = None
        if s["acting_user_id"] and real["role"] == "admin":
            acting = db.row(conn.execute("SELECT * FROM users WHERE id=?", (s["acting_user_id"],)).fetchone())
        return Ctx(real=real, acting=acting, token_hash=th)

    def auth(request: Request) -> Ctx:
        with lock:
            c = load_ctx(request)
        if c is None:
            bad("Tizimga kiring", 401)
        return c

    def require(*roles):
        def dep(c: Ctx = Depends(auth)) -> Ctx:
            if c.user["role"] not in roles:
                bad("Bu bo'lim sizning hisobingiz uchun yopiq", 403)
            return c

        return dep

    def scope_business(c: Ctx, business_id: int | None) -> int:
        """Operator/asoschi — faqat o'z biznesi. Akobir — tanlangan biznes."""
        u = c.user
        if u["role"] != "admin":
            if not u["business_id"]:
                bad("Hisob biznesga biriktirilmagan", 403)
            return u["business_id"]
        if business_id:
            if not conn.execute("SELECT 1 FROM businesses WHERE id=?", (business_id,)).fetchone():
                bad("Biznes topilmadi", 404)
            return business_id
        first = conn.execute("SELECT id FROM businesses ORDER BY id LIMIT 1").fetchone()
        if not first:
            bad("Avval biznes qo'shing")
        return first["id"]

    def start_session(response: Response, user_id: int) -> None:
        token = new_token()
        conn.execute(
            "INSERT INTO sessions(token_hash,user_id,created_at,expires_at) VALUES(?,?,?,?)",
            (sha(token), user_id, db.now(), db.ts_after(days=cfg.session_days)),
        )
        conn.commit()
        response.set_cookie(
            COOKIE, token, max_age=cfg.session_days * 86400, httponly=True,
            samesite="lax", secure=cfg.secure_cookies, path="/",
        )

    def client_ip(request: Request) -> str:
        fwd = request.headers.get("x-forwarded-for", "")
        return fwd.split(",")[0].strip() or (request.client.host if request.client else "?")

    # ------------------------------------------------------------ auth
    @app.get("/api/auth/status")
    def auth_status(conn=Depends(get_db)):
        has_admin = conn.execute("SELECT 1 FROM users WHERE role='admin' LIMIT 1").fetchone() is not None
        return {"has_admin": has_admin}

    @app.post("/api/auth/register")
    def register(data: RegisterIn, response: Response, conn=Depends(get_db)):
        if conn.execute("SELECT 1 FROM users WHERE role='admin' LIMIT 1").fetchone():
            bad("Ro'yxatdan o'tish yopiq. Hisobni Akobir yaratadi.", 403)
        try:
            login, method = detect_login(data.login)
        except ValueError as e:
            bad(str(e))
        if data.method == "phone" and method != "phone":
            bad("Telefon raqam kiriting")
        if data.method == "gmail" and method != "gmail":
            bad("Gmail manzil kiriting (…@gmail.com)")
        if data.method == "icloud" and method != "icloud":
            bad("iCloud manzil kiriting (…@icloud.com)")
        cur = conn.execute(
            "INSERT INTO users(role,full_name,login,login_method,password_hash,created_at) VALUES('admin',?,?,?,?,?)",
            (data.full_name.strip() or "Akobir", login, method, hash_password(data.password), db.now()),
        )
        if not conn.execute("SELECT 1 FROM businesses LIMIT 1").fetchone():
            conn.execute(
                "INSERT INTO businesses(name,fixed_fee,percent,created_at) VALUES('Hikari Sushi',3000000,5,?)",
                (db.now(),),
            )
        if not db.get_setting(conn, "webhook_key"):
            db.set_setting(conn, "webhook_key", secrets.token_urlsafe(18))
        conn.commit()
        start_session(response, cur.lastrowid)
        return {"ok": True}

    @app.post("/api/auth/login")
    def login(data: LoginIn, request: Request, response: Response, conn=Depends(get_db)):
        try:
            login_id, _ = detect_login(data.login)
        except ValueError:
            bad("Login yoki parol noto'g'ri", 401)
        if not login_limiter.allow(client_ip(request) + "|" + login_id):
            bad("Juda ko'p urinish. 5 daqiqadan keyin qayta urinib ko'ring.", 429)
        u = conn.execute("SELECT * FROM users WHERE login=?", (login_id,)).fetchone()
        if not u or not verify_password(data.password, u["password_hash"]):
            bad("Login yoki parol noto'g'ri", 401)
        if not u["active"]:
            bad("Hisob o'chirilgan. Akobirga murojaat qiling.", 403)
        start_session(response, u["id"])
        return {"ok": True}

    @app.post("/api/auth/logout")
    def logout(request: Request, response: Response, conn=Depends(get_db)):
        token = request.cookies.get(COOKIE)
        if token:
            conn.execute("DELETE FROM sessions WHERE token_hash=?", (sha(token),))
            conn.commit()
        response.delete_cookie(COOKIE, path="/")
        return {"ok": True}

    @app.post("/api/auth/reset/request")
    def reset_request(data: ResetRequestIn, request: Request, conn=Depends(get_db)):
        try:
            login_id, method = detect_login(data.login)
        except ValueError as e:
            bad(str(e))
        if not reset_limiter.allow(client_ip(request) + "|" + login_id):
            bad("Juda ko'p so'rov. 15 daqiqadan keyin urinib ko'ring.", 429)
        u = conn.execute("SELECT * FROM users WHERE login=? AND active=1", (login_id,)).fetchone()
        if u:
            code = new_code()
            conn.execute("UPDATE reset_codes SET used=1 WHERE user_id=?", (u["id"],))
            conn.execute(
                "INSERT INTO reset_codes(user_id,code_hash,expires_at) VALUES(?,?,?)",
                (u["id"], sha(f"{u['id']}:{code}"), db.ts_after(minutes=15)),
            )
            conn.commit()
            notify.send_reset_code(conn, u["login"], u["login_method"], code)
        where = "SMS orqali telefoningizga" if method == "phone" else "emailingizga"
        return {
            "ok": True,
            "message": f"Agar bu login ro'yxatdan o'tgan bo'lsa, tiklash kodi {where} yuborildi ({mask_login(login_id)}).",
        }

    @app.post("/api/auth/reset/confirm")
    def reset_confirm(data: ResetConfirmIn, response: Response, conn=Depends(get_db)):
        try:
            login_id, _ = detect_login(data.login)
        except ValueError as e:
            bad(str(e))
        u = conn.execute("SELECT * FROM users WHERE login=? AND active=1", (login_id,)).fetchone()
        rc = None
        if u:
            rc = conn.execute(
                "SELECT * FROM reset_codes WHERE user_id=? AND used=0 AND expires_at>? ORDER BY id DESC LIMIT 1",
                (u["id"], db.now()),
            ).fetchone()
        if not rc:
            bad("Kod noto'g'ri yoki muddati o'tgan")
        if rc["attempts"] >= 5:
            conn.execute("UPDATE reset_codes SET used=1 WHERE id=?", (rc["id"],))
            conn.commit()
            bad("Urinishlar tugadi. Yangi kod so'rang.")
        if sha(f"{u['id']}:{data.code.strip()}") != rc["code_hash"]:
            conn.execute("UPDATE reset_codes SET attempts=attempts+1 WHERE id=?", (rc["id"],))
            conn.commit()
            bad("Kod noto'g'ri")
        conn.execute("UPDATE reset_codes SET used=1 WHERE id=?", (rc["id"],))
        conn.execute("UPDATE users SET password_hash=? WHERE id=?", (hash_password(data.password), u["id"]))
        conn.execute("DELETE FROM sessions WHERE user_id=?", (u["id"],))
        conn.commit()
        start_session(response, u["id"])
        return {"ok": True}

    # ------------------------------------------------------------ men va hisob almashtirish
    @app.get("/api/me")
    def me(c: Ctx = Depends(auth), conn=Depends(get_db)):
        u = c.user
        biz = None
        if u["business_id"]:
            biz = db.row(conn.execute("SELECT id,name FROM businesses WHERE id=?", (u["business_id"],)).fetchone())
        out = {
            "user": public_user(u),
            "real_user": public_user(c.real),
            "impersonating": c.acting is not None,
            "can_switch": c.real["role"] == "admin",
            "business": biz,
            "businesses": [],
            "accounts": [],
        }
        if c.real["role"] == "admin":
            out["accounts"] = [
                public_user(x) | {"business_name": x["bname"]}
                for x in conn.execute(
                    """SELECT u.*, b.name AS bname FROM users u LEFT JOIN businesses b ON b.id=u.business_id
                       WHERE u.active=1 ORDER BY u.role='admin' DESC, b.name, u.role, u.full_name"""
                ).fetchall()
            ]
        if u["role"] == "admin":
            out["businesses"] = db.rows(conn.execute("SELECT id,name FROM businesses ORDER BY id").fetchall())
        return out

    @app.post("/api/switch")
    def switch(data: SwitchIn, c: Ctx = Depends(auth), conn=Depends(get_db)):
        if c.real["role"] != "admin":
            bad("Hisob almashtirish faqat Akobir uchun", 403)
        target = conn.execute("SELECT * FROM users WHERE id=? AND active=1", (data.user_id,)).fetchone()
        if not target:
            bad("Hisob topilmadi", 404)
        acting = None if target["id"] == c.real["id"] else target["id"]
        conn.execute("UPDATE sessions SET acting_user_id=? WHERE token_hash=?", (acting, c.token_hash))
        conn.commit()
        return {"ok": True}

    @app.post("/api/switch/back")
    def switch_back(c: Ctx = Depends(auth), conn=Depends(get_db)):
        conn.execute("UPDATE sessions SET acting_user_id=NULL WHERE token_hash=?", (c.token_hash,))
        conn.commit()
        return {"ok": True}

    @app.patch("/api/profile")
    def profile(data: ProfileIn, c: Ctx = Depends(auth), conn=Depends(get_db)):
        u = c.user
        if data.full_name is not None:
            conn.execute("UPDATE users SET full_name=? WHERE id=?", (data.full_name.strip(), u["id"]))
        if data.password:
            # Akobir boshqa hisob ichida bo'lsa joriy parol so'ralmaydi
            if c.acting is None and not verify_password(data.current_password or "", u["password_hash"]):
                bad("Joriy parol noto'g'ri")
            conn.execute("UPDATE users SET password_hash=? WHERE id=?", (hash_password(data.password), u["id"]))
        conn.commit()
        return {"ok": True}

    # ------------------------------------------------------------ bizneslar va hisoblar (Akobir)
    admin_only = require("admin")

    @app.get("/api/businesses")
    def businesses(c: Ctx = Depends(admin_only), conn=Depends(get_db)):
        items = db.rows(conn.execute("SELECT * FROM businesses ORDER BY id").fetchall())
        for b in items:
            b["numbers"] = db.rows(
                conn.execute("SELECT * FROM phone_numbers WHERE business_id=? ORDER BY id", (b["id"],)).fetchall()
            )
            b["users"] = conn.execute("SELECT COUNT(*) FROM users WHERE business_id=?", (b["id"],)).fetchone()[0]
        return items

    @app.post("/api/businesses")
    def create_business(data: BusinessIn, c: Ctx = Depends(admin_only), conn=Depends(get_db)):
        if not (data.name or "").strip():
            bad("Biznes nomini kiriting")
        cur = conn.execute(
            "INSERT INTO businesses(name,fixed_fee,percent,operator_phone,created_at) VALUES(?,?,?,?,?)",
            (
                data.name.strip(),
                data.fixed_fee if data.fixed_fee is not None else 3000000,
                data.percent if data.percent is not None else 5,
                normalize_phone(data.operator_phone or ""),
                db.now(),
            ),
        )
        conn.commit()
        return {"id": cur.lastrowid}

    @app.patch("/api/businesses/{bid}")
    def update_business(bid: int, data: BusinessIn, c: Ctx = Depends(admin_only), conn=Depends(get_db)):
        if not conn.execute("SELECT 1 FROM businesses WHERE id=?", (bid,)).fetchone():
            bad("Biznes topilmadi", 404)
        fields = data.model_dump(exclude_none=True)
        if "operator_phone" in fields:
            fields["operator_phone"] = normalize_phone(fields["operator_phone"])
        if "name" in fields and not fields["name"].strip():
            bad("Biznes nomi bo'sh bo'lmasin")
        for k, v in fields.items():
            conn.execute(f"UPDATE businesses SET {k}=? WHERE id=?", (v, bid))
        conn.commit()
        return {"ok": True}

    @app.get("/api/users")
    def users(c: Ctx = Depends(admin_only), conn=Depends(get_db)):
        return [
            public_user(x) | {"business_name": x["bname"]}
            for x in conn.execute(
                "SELECT u.*, b.name AS bname FROM users u LEFT JOIN businesses b ON b.id=u.business_id ORDER BY u.id"
            ).fetchall()
        ]

    @app.post("/api/users")
    def create_user(data: UserIn, c: Ctx = Depends(admin_only), conn=Depends(get_db)):
        if not data.login or not data.password or not data.role:
            bad("Login, parol va rolni kiriting")
        if data.role == "admin":
            bad("Akobir hisobi bitta bo'ladi")
        try:
            login_id, method = detect_login(data.login)
        except ValueError as e:
            bad(str(e))
        if not data.business_id or not conn.execute("SELECT 1 FROM businesses WHERE id=?", (data.business_id,)).fetchone():
            bad("Biznesni tanlang")
        if conn.execute("SELECT 1 FROM users WHERE login=?", (login_id,)).fetchone():
            bad("Bu login band")
        cur = conn.execute(
            "INSERT INTO users(role,business_id,full_name,login,login_method,password_hash,created_at) VALUES(?,?,?,?,?,?,?)",
            (data.role, data.business_id, (data.full_name or "").strip(), login_id, method,
             hash_password(data.password), db.now()),
        )
        conn.commit()
        return {"id": cur.lastrowid}

    @app.patch("/api/users/{uid}")
    def update_user(uid: int, data: UserIn, c: Ctx = Depends(admin_only), conn=Depends(get_db)):
        u = conn.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
        if not u:
            bad("Hisob topilmadi", 404)
        if u["role"] == "admin" and (data.role not in (None, "admin") or data.active is False):
            bad("Akobir hisobini o'zgartirib bo'lmaydi")
        if data.role == "admin" and u["role"] != "admin":
            bad("Akobir hisobi bitta bo'ladi")
        if data.full_name is not None:
            conn.execute("UPDATE users SET full_name=? WHERE id=?", (data.full_name.strip(), uid))
        if data.role is not None and u["role"] != "admin":
            conn.execute("UPDATE users SET role=? WHERE id=?", (data.role, uid))
        if data.business_id is not None and u["role"] != "admin":
            conn.execute("UPDATE users SET business_id=? WHERE id=?", (data.business_id, uid))
        if data.login:
            try:
                login_id, method = detect_login(data.login)
            except ValueError as e:
                bad(str(e))
            if conn.execute("SELECT 1 FROM users WHERE login=? AND id<>?", (login_id, uid)).fetchone():
                bad("Bu login band")
            conn.execute("UPDATE users SET login=?, login_method=? WHERE id=?", (login_id, method, uid))
        if data.password:
            conn.execute("UPDATE users SET password_hash=? WHERE id=?", (hash_password(data.password), uid))
            conn.execute("DELETE FROM sessions WHERE user_id=?", (uid,))
        if data.active is not None:
            conn.execute("UPDATE users SET active=? WHERE id=?", (int(data.active), uid))
            if not data.active:
                conn.execute("DELETE FROM sessions WHERE user_id=?", (uid,))
        conn.commit()
        return {"ok": True}

    # ------------------------------------------------------------ menyu
    @app.get("/api/products")
    def products(business_id: int | None = None, c: Ctx = Depends(auth), conn=Depends(get_db)):
        bid = scope_business(c, business_id)
        items = db.rows(
            conn.execute(
                "SELECT * FROM products WHERE business_id=? ORDER BY category, sort, name", (bid,)
            ).fetchall()
        )
        if c.user["role"] == "operator":  # operatorga tannarx kerak emas
            items = [{k: v for k, v in p.items() if k != "cost"} for p in items if p["active"]]
        return items

    menu_editors = require("admin", "founder")

    @app.post("/api/products")
    def create_product(data: ProductIn, business_id: int | None = None,
                       c: Ctx = Depends(menu_editors), conn=Depends(get_db)):
        bid = scope_business(c, business_id)
        if not (data.name or "").strip():
            bad("Mahsulot nomini kiriting")
        cur = conn.execute(
            "INSERT INTO products(business_id,category,name,price,cost,active,sort) VALUES(?,?,?,?,?,?,?)",
            (bid, data.category or "set", data.name.strip(), data.price or 0, data.cost or 0,
             int(data.active if data.active is not None else True), data.sort or 0),
        )
        conn.commit()
        return {"id": cur.lastrowid}

    def own_product(c: Ctx, pid: int) -> dict:
        p = db.row(conn.execute("SELECT * FROM products WHERE id=?", (pid,)).fetchone())
        if not p or (c.user["role"] != "admin" and p["business_id"] != c.user["business_id"]):
            bad("Mahsulot topilmadi", 404)
        return p

    @app.patch("/api/products/{pid}")
    def update_product(pid: int, data: ProductIn, c: Ctx = Depends(menu_editors), conn=Depends(get_db)):
        own_product(c, pid)
        for k, v in data.model_dump(exclude_none=True).items():
            if k == "name":
                v = v.strip()
                if not v:
                    bad("Nomi bo'sh bo'lmasin")
            conn.execute(f"UPDATE products SET {k}=? WHERE id=?", (int(v) if k == "active" else v, pid))
        conn.commit()
        return {"ok": True}

    @app.delete("/api/products/{pid}")
    def delete_product(pid: int, c: Ctx = Depends(menu_editors), conn=Depends(get_db)):
        own_product(c, pid)
        # Tarixdagi buyurtmalar o'z nusxasini saqlaydi, shuning uchun o'chirish xavfsiz
        conn.execute("DELETE FROM products WHERE id=?", (pid,))
        conn.commit()
        return {"ok": True}

    # ------------------------------------------------------------ mijozlar bazasi
    workers = require("admin", "founder", "operator")

    def own_contact(c: Ctx, cid: int) -> dict:
        x = db.row(conn.execute("SELECT * FROM contacts WHERE id=?", (cid,)).fetchone())
        if not x or (c.user["role"] != "admin" and x["business_id"] != c.user["business_id"]):
            bad("Mijoz topilmadi", 404)
        return x

    @app.get("/api/contacts")
    def contacts(q: str = "", business_id: int | None = None, limit: int = 300,
                 c: Ctx = Depends(workers), conn=Depends(get_db)):
        bid = scope_business(c, business_id)
        sql = """SELECT ct.*, (SELECT COUNT(*) FROM orders o WHERE o.contact_id=ct.id AND o.status IN ('active','delivered')) AS orders_count,
                        (SELECT COALESCE(SUM(total),0) FROM orders o WHERE o.contact_id=ct.id AND o.status='delivered') AS spent
                 FROM contacts ct WHERE ct.business_id=?"""
        args: list = [bid]
        q = q.strip()
        if q:
            digits = "".join(ch for ch in q if ch.isdigit())
            conds = ["ct.name LIKE ?", "ct.instagram LIKE ?"]
            args += [f"%{q}%", f"%{q.lstrip('@')}%"]
            if digits:
                conds.append("REPLACE(ct.phone,'+','') LIKE ?")
                args.append(f"%{digits}%")
            sql += " AND (" + " OR ".join(conds) + ")"
        sql += " ORDER BY COALESCE(ct.last_call_at, ct.created_at) DESC LIMIT ?"
        args.append(min(max(limit, 1), 2000))
        return db.rows(conn.execute(sql, args).fetchall())

    @app.post("/api/contacts")
    def create_contact(data: ContactIn, business_id: int | None = None,
                       c: Ctx = Depends(workers), conn=Depends(get_db)):
        bid = scope_business(c, business_id)
        phone = normalize_phone(data.phone or "")
        if len(phone) < 8:
            bad("Telefon raqamni kiriting")
        existing = conn.execute("SELECT id FROM contacts WHERE business_id=? AND phone=?", (bid, phone)).fetchone()
        if existing:
            cid = existing["id"]
        else:
            cid = conn.execute(
                "INSERT INTO contacts(business_id,phone,source,created_at) VALUES(?,?,'manual',?)",
                (bid, phone, db.now()),
            ).lastrowid
        if data.name is not None:
            conn.execute("UPDATE contacts SET name=? WHERE id=?", (data.name.strip(), cid))
        if data.instagram is not None:
            conn.execute("UPDATE contacts SET instagram=? WHERE id=?", (clean_instagram(data.instagram), cid))
        conn.commit()
        return contact_detail(cid, c, conn)

    @app.get("/api/contacts/{cid}")
    def contact_detail(cid: int, c: Ctx = Depends(workers), conn=Depends(get_db)):
        x = own_contact(c, cid)
        x["calls"] = db.rows(
            conn.execute("SELECT * FROM calls WHERE contact_id=? ORDER BY id DESC LIMIT 50", (cid,)).fetchall()
        )
        x["orders"] = [order_out(o) for o in conn.execute(
            "SELECT * FROM orders WHERE contact_id=? ORDER BY id DESC LIMIT 50", (cid,)
        ).fetchall()]
        return x

    @app.patch("/api/contacts/{cid}")
    def update_contact(cid: int, data: ContactIn, c: Ctx = Depends(workers), conn=Depends(get_db)):
        x = own_contact(c, cid)
        if data.name is not None:
            conn.execute("UPDATE contacts SET name=? WHERE id=?", (data.name.strip(), cid))
        if data.instagram is not None:
            conn.execute("UPDATE contacts SET instagram=? WHERE id=?", (clean_instagram(data.instagram), cid))
        if data.note is not None:
            conn.execute("UPDATE contacts SET note=? WHERE id=?", (data.note.strip(), cid))
        if data.title is not None:
            conn.execute("UPDATE contacts SET title=? WHERE id=?", (data.title, cid))
        if data.phone is not None:
            phone = normalize_phone(data.phone)
            if len(phone) < 8:
                bad("Telefon raqam noto'g'ri")
            dup = conn.execute(
                "SELECT 1 FROM contacts WHERE business_id=? AND phone=? AND id<>?", (x["business_id"], phone, cid)
            ).fetchone()
            if dup:
                bad("Bu raqam bilan kontakt allaqachon bor")
            conn.execute("UPDATE contacts SET phone=? WHERE id=?", (phone, cid))
        conn.commit()
        return contact_detail(cid, c, conn)

    # ------------------------------------------------------------ qo'ng'iroqlar
    @app.get("/api/calls")
    def calls(live: bool = False, business_id: int | None = None, limit: int = 50,
              c: Ctx = Depends(workers), conn=Depends(get_db)):
        bid = scope_business(c, business_id)
        sql = """SELECT cl.*, ct.name AS contact_name, ct.title AS contact_title, ct.instagram, ct.calls_count
                 FROM calls cl JOIN contacts ct ON ct.id=cl.contact_id WHERE cl.business_id=?"""
        args: list = [bid]
        if live:  # oxirgi 12 soatdagi ko'rilmagan qo'ng'iroqlar
            sql += " AND cl.seen=0 AND cl.created_at > ?"
            args.append(db.ts_after(hours=-12))
        sql += " ORDER BY cl.id DESC LIMIT ?"
        args.append(min(max(limit, 1), 500))
        return db.rows(conn.execute(sql, args).fetchall())

    @app.post("/api/calls/{call_id}/seen")
    def call_seen(call_id: int, c: Ctx = Depends(workers), conn=Depends(get_db)):
        x = conn.execute("SELECT business_id FROM calls WHERE id=?", (call_id,)).fetchone()
        if not x or (c.user["role"] != "admin" and x["business_id"] != c.user["business_id"]):
            bad("Qo'ng'iroq topilmadi", 404)
        conn.execute("UPDATE calls SET seen=1 WHERE id=?", (call_id,))
        conn.commit()
        return {"ok": True}

    # ------------------------------------------------------------ buyurtmalar
    def order_out(o) -> dict:
        o = dict(o)
        o["items"] = db.rows(conn.execute("SELECT * FROM order_items WHERE order_id=? ORDER BY id", (o["id"],)).fetchall())
        o["status_title"] = STATUS_TITLES[o["status"]]
        return o

    def hide_cost(c: Ctx, o: dict) -> dict:
        if c.user["role"] == "operator":
            o.pop("cost_total", None)
            for it in o.get("items", []):
                it.pop("cost", None)
        return o

    def set_items(order_id: int, bid: int, items: list[ItemIn]) -> None:
        conn.execute("DELETE FROM order_items WHERE order_id=?", (order_id,))
        total = cost = 0
        for it in items:
            p = conn.execute("SELECT * FROM products WHERE id=? AND business_id=?", (it.product_id, bid)).fetchone()
            if not p:
                bad("Menyuda bunday mahsulot yo'q")
            # narx va tannarx buyurtma paytidagi qiymatda saqlanadi
            conn.execute(
                "INSERT INTO order_items(order_id,product_id,name,price,cost,qty) VALUES(?,?,?,?,?,?)",
                (order_id, p["id"], p["name"], p["price"], p["cost"], it.qty),
            )
            total += p["price"] * it.qty
            cost += p["cost"] * it.qty
        conn.execute("UPDATE orders SET total=?, cost_total=? WHERE id=?", (total, cost, order_id))

    @app.get("/api/orders")
    def orders(scope: Literal["active", "history", "all"] = "active", q: str = "", status: str = "",
               month: str = "", business_id: int | None = None, limit: int = 300,
               c: Ctx = Depends(workers), conn=Depends(get_db)):
        bid = scope_business(c, business_id)
        sql = """SELECT o.*, ct.name AS contact_name, ct.phone, ct.instagram, u.full_name AS operator_name
                 FROM orders o JOIN contacts ct ON ct.id=o.contact_id LEFT JOIN users u ON u.id=o.operator_id
                 WHERE o.business_id=?"""
        args: list = [bid]
        if scope == "active":
            sql += " AND o.status='active'"
        elif scope == "history":
            sql += " AND o.status<>'active'"
        if status in STATUS_TITLES:
            sql += " AND o.status=?"
            args.append(status)
        if month:
            try:
                start, end = db.month_range_utc(month)
            except Exception:
                bad("Oy formati: YYYY-MM")
            sql += " AND COALESCE(o.closed_at,o.created_at)>=? AND COALESCE(o.closed_at,o.created_at)<?"
            args += [start, end]
        q = q.strip()
        if q:
            digits = "".join(ch for ch in q if ch.isdigit())
            conds = ["ct.name LIKE ?", "ct.instagram LIKE ?"]
            args += [f"%{q}%", f"%{q.lstrip('@')}%"]
            if digits:
                conds += ["REPLACE(ct.phone,'+','') LIKE ?", "CAST(o.id AS TEXT)=?"]
                args += [f"%{digits}%", digits]
            sql += " AND (" + " OR ".join(conds) + ")"
        sql += " ORDER BY " + ("o.id ASC" if scope == "active" else "COALESCE(o.closed_at,o.created_at) DESC") + " LIMIT ?"
        args.append(min(max(limit, 1), 2000))
        return [hide_cost(c, order_out(o)) for o in conn.execute(sql, args).fetchall()]

    @app.post("/api/orders")
    def create_order(data: OrderIn, business_id: int | None = None,
                     c: Ctx = Depends(workers), conn=Depends(get_db)):
        bid = scope_business(c, business_id)
        if data.contact_id:
            contact = own_contact(c, data.contact_id)
            if contact["business_id"] != bid:
                bad("Mijoz boshqa biznesga tegishli")
        else:
            phone = normalize_phone(data.phone or "")
            if len(phone) < 8:
                bad("Mijoz telefonini kiriting")
            conn.execute(
                "INSERT OR IGNORE INTO contacts(business_id,phone,source,created_at) VALUES(?,?,'manual',?)",
                (bid, phone, db.now()),
            )
            contact = db.row(conn.execute("SELECT * FROM contacts WHERE business_id=? AND phone=?", (bid, phone)).fetchone())
        status = data.status or "active"
        items = data.items or []
        if status in ("active", "delivered") and not items:
            bad("Savat bo'sh — mahsulot tanlang")
        call_id = None
        if data.call_id:
            cl = conn.execute("SELECT * FROM calls WHERE id=? AND business_id=?", (data.call_id, bid)).fetchone()
            if cl:
                call_id = cl["id"]
                conn.execute("UPDATE calls SET seen=1 WHERE id=?", (call_id,))
        t = db.now()
        oid = conn.execute(
            """INSERT INTO orders(business_id,contact_id,call_id,operator_id,status,address,note,created_at,updated_at,closed_at)
               VALUES(?,?,?,?,?,?,?,?,?,?)""",
            (bid, contact["id"], call_id, c.user["id"], status, (data.address or "").strip(), (data.note or "").strip(),
             t, t, None if status == "active" else t),
        ).lastrowid
        set_items(oid, bid, items)
        conn.commit()
        return hide_cost(c, order_out(conn.execute("SELECT * FROM orders WHERE id=?", (oid,)).fetchone()))

    @app.patch("/api/orders/{oid}")
    def update_order(oid: int, data: OrderIn, c: Ctx = Depends(workers), conn=Depends(get_db)):
        o = conn.execute("SELECT * FROM orders WHERE id=?", (oid,)).fetchone()
        if not o or (c.user["role"] != "admin" and o["business_id"] != c.user["business_id"]):
            bad("Buyurtma topilmadi", 404)
        if data.items is not None:
            if o["status"] == "delivered" and c.user["role"] == "operator":
                bad("Yetkazilgan buyurtma tarkibini faqat asoschi yoki Akobir o'zgartiradi")
            set_items(oid, o["business_id"], data.items)
        if data.address is not None:
            conn.execute("UPDATE orders SET address=? WHERE id=?", (data.address.strip(), oid))
        if data.note is not None:
            conn.execute("UPDATE orders SET note=? WHERE id=?", (data.note.strip(), oid))
        if data.status is not None and data.status != o["status"]:
            if data.status in ("active", "delivered"):
                n = conn.execute("SELECT COUNT(*) FROM order_items WHERE order_id=?", (oid,)).fetchone()[0]
                if not n:
                    bad("Savat bo'sh — mahsulot tanlang")
            closed = None if data.status == "active" else db.now()
            conn.execute("UPDATE orders SET status=?, closed_at=? WHERE id=?", (data.status, closed, oid))
        conn.execute("UPDATE orders SET updated_at=? WHERE id=?", (db.now(), oid))
        conn.commit()
        return hide_cost(c, order_out(conn.execute("SELECT * FROM orders WHERE id=?", (oid,)).fetchone()))

    # ------------------------------------------------------------ oylik hisob
    @app.get("/api/report")
    def report(month: str = "", business_id: int | None = None,
               c: Ctx = Depends(require("admin", "founder")), conn=Depends(get_db)):
        bid = scope_business(c, business_id)
        month = month or db.current_month()
        try:
            start, end = db.month_range_utc(month)
        except Exception:
            bad("Oy formati: YYYY-MM")
        b = db.row(conn.execute("SELECT * FROM businesses WHERE id=?", (bid,)).fetchone())
        delivered = conn.execute(
            """SELECT COUNT(*) n, COALESCE(SUM(total),0) revenue, COALESCE(SUM(cost_total),0) cost
               FROM orders WHERE business_id=? AND status='delivered' AND closed_at>=? AND closed_at<?""",
            (bid, start, end),
        ).fetchone()
        by_status = {
            r["status"]: r["n"]
            for r in conn.execute(
                """SELECT status, COUNT(*) n FROM orders WHERE business_id=?
                   AND COALESCE(closed_at,created_at)>=? AND COALESCE(closed_at,created_at)<? GROUP BY status""",
                (bid, start, end),
            ).fetchall()
        }
        calls_n = conn.execute(
            "SELECT COUNT(*) n, COUNT(DISTINCT contact_id) u, SUM(status='missed') m FROM calls WHERE business_id=? AND created_at>=? AND created_at<?",
            (bid, start, end),
        ).fetchone()
        new_contacts = conn.execute(
            "SELECT COUNT(*) FROM contacts WHERE business_id=? AND created_at>=? AND created_at<?", (bid, start, end)
        ).fetchone()[0]
        sources = db.rows(conn.execute(
            """SELECT cl.source, COUNT(*) calls, COUNT(DISTINCT cl.contact_id) callers
               FROM calls cl WHERE cl.business_id=? AND cl.created_at>=? AND cl.created_at<? GROUP BY cl.source""",
            (bid, start, end),
        ).fetchall())
        for s in sources:
            s["title"] = telephony.SOURCES.get(s["source"], s["source"] or "—")
        top = db.rows(conn.execute(
            """SELECT oi.name, SUM(oi.qty) qty, SUM(oi.qty*oi.price) revenue, SUM(oi.qty*(oi.price-oi.cost)) margin
               FROM order_items oi JOIN orders o ON o.id=oi.order_id
               WHERE o.business_id=? AND o.status='delivered' AND o.closed_at>=? AND o.closed_at<?
               GROUP BY oi.name ORDER BY revenue DESC LIMIT 10""",
            (bid, start, end),
        ).fetchall())
        revenue, cost = delivered["revenue"], delivered["cost"]
        margin = revenue - cost
        pct = b["percent"]
        percent_fee = round(max(margin, 0) * pct / 100)
        decided = sum(by_status.get(k, 0) for k in ("active", "delivered", "cancelled", "not_ordered"))
        return {
            "business": {"id": b["id"], "name": b["name"]},
            "month": month,
            "revenue": revenue,
            "cost": cost,
            "margin": margin,
            "margin_pct": round(margin / revenue * 100, 1) if revenue else 0,
            "percent": pct,
            "percent_fee": percent_fee,
            "fixed_fee": b["fixed_fee"],
            "total_fee": b["fixed_fee"] + percent_fee,
            "delivered_count": delivered["n"],
            "avg_check": round(revenue / delivered["n"]) if delivered["n"] else 0,
            "by_status": {k: by_status.get(k, 0) for k in STATUS_TITLES},
            "calls": calls_n["n"] or 0,
            "unique_callers": calls_n["u"] or 0,
            "missed_calls": calls_n["m"] or 0,
            "new_contacts": new_contacts,
            "conversion": round(delivered["n"] / decided * 100, 1) if decided else 0,
            "sources": sources,
            "top_products": top,
        }

    # ------------------------------------------------------------ integratsiyalar (Akobir)
    def base_url(request: Request) -> str:
        configured = db.get_setting(conn, "public_url") or cfg.public_url
        if configured:
            return configured.rstrip("/")
        proto = request.headers.get("x-forwarded-proto", request.url.scheme)
        host = request.headers.get("x-forwarded-host", request.headers.get("host", request.url.netloc))
        return f"{proto}://{host}"

    @app.get("/api/integrations")
    def integrations(request: Request, c: Ctx = Depends(admin_only), conn=Depends(get_db)):
        out = {}
        for k, secret in INTEGRATION_KEYS.items():
            v = db.get_setting(conn, k)
            out[k] = ("••••" + v[-4:] if len(v) > 4 else "••••") if (secret and v) else v
        out["twilio_callerid_mode"] = out["twilio_callerid_mode"] or "caller"
        base = base_url(request)
        key = db.get_setting(conn, "webhook_key")
        if not key:
            key = secrets.token_urlsafe(18)
            db.set_setting(conn, "webhook_key", key)
            conn.commit()
        out["voice_webhook"] = f"{base}/twilio/voice"
        out["pbx_webhook"] = f"{base}/hooks/call?key={key}"
        out["numbers"] = db.rows(conn.execute(
            """SELECT n.*, b.name AS business_name FROM phone_numbers n JOIN businesses b ON b.id=n.business_id
               ORDER BY b.id, n.id"""
        ).fetchall())
        out["businesses"] = db.rows(conn.execute("SELECT id,name,operator_phone FROM businesses ORDER BY id").fetchall())
        out["sources"] = telephony.SOURCES
        return out

    @app.put("/api/integrations")
    def save_integrations(data: dict, c: Ctx = Depends(admin_only), conn=Depends(get_db)):
        for k, v in data.items():
            if k not in INTEGRATION_KEYS or v is None:
                continue
            v = str(v).strip()
            if INTEGRATION_KEYS[k] and v.startswith("••••"):
                continue  # yashirin qiymat o'zgartirilmagan
            if k == "twilio_sms_from":
                v = normalize_phone(v) if v else ""
            if k == "twilio_callerid_mode" and v not in ("caller", "twilio"):
                bad("Noto'g'ri rejim")
            db.set_setting(conn, k, v)
        conn.commit()
        return {"ok": True}

    @app.post("/api/integrations/test")
    def test_integration(data: TestIn, c: Ctx = Depends(admin_only), conn=Depends(get_db)):
        try:
            if data.channel == "sms":
                notify.send_sms(conn, normalize_phone(data.to), "BovariCRM: test SMS. Integratsiya ishlayapti ✅")
            else:
                notify.send_email(conn, data.to.strip(), "BovariCRM test", "Email integratsiyasi ishlayapti ✅")
        except Exception as e:
            bad(str(e))
        return {"ok": True}

    @app.post("/api/numbers")
    def add_number(data: NumberIn, c: Ctx = Depends(admin_only), conn=Depends(get_db)):
        number = normalize_phone(data.number)
        if len(number) < 8:
            bad("Raqam noto'g'ri")
        if not conn.execute("SELECT 1 FROM businesses WHERE id=?", (data.business_id,)).fetchone():
            bad("Biznes topilmadi")
        if conn.execute("SELECT 1 FROM phone_numbers WHERE number=?", (number,)).fetchone():
            bad("Bu raqam allaqachon ulangan")
        cur = conn.execute(
            "INSERT INTO phone_numbers(business_id,number,source,label) VALUES(?,?,?,?)",
            (data.business_id, number, data.source, data.label.strip()),
        )
        conn.commit()
        return {"id": cur.lastrowid}

    @app.delete("/api/numbers/{nid}")
    def delete_number(nid: int, c: Ctx = Depends(admin_only), conn=Depends(get_db)):
        conn.execute("DELETE FROM phone_numbers WHERE id=?", (nid,))
        conn.commit()
        return {"ok": True}

    # ------------------------------------------------------------ Twilio va ATS webhooklari
    async def twilio_params(request: Request) -> dict:
        form = await request.form()
        params = {k: str(v) for k, v in form.items()}
        token = db.get_setting(conn, "twilio_token")
        if token:
            path_q = request.url.path + (("?" + request.url.query) if request.url.query else "")
            urls = {base_url(request) + path_q, str(request.url)}
            urls |= {u.replace("http://", "https://", 1) for u in list(urls)}
            if not telephony.valid_twilio_request(token, list(urls), params, request.headers.get("x-twilio-signature", "")):
                log.warning("Twilio imzosi mos kelmadi: %s", request.url.path)
                raise HTTPException(403, "Invalid signature")
        return params

    def xml(body: str) -> Response:
        return Response(content=body, media_type="application/xml")

    @app.post("/twilio/voice")
    async def twilio_voice(request: Request):
        params = await twilio_params(request)
        with lock:
            res = telephony.register_call(conn, params.get("From", ""), params.get("To", ""), params.get("CallSid"))
            if res is None:
                log.warning("Noma'lum Twilio raqamiga qo'ng'iroq: %s", params.get("To"))
                return xml(telephony.twiml("<Reject/>"))
            mode = db.get_setting(conn, "twilio_callerid_mode", "caller") or "caller"
            return xml(telephony.dial_twiml(
                res["business"]["operator_phone"], normalize_phone(params.get("From", "")),
                normalize_phone(params.get("To", "")), mode, base_url(request) + "/twilio/dial-status",
            ))

    @app.post("/twilio/dial-status")
    async def twilio_dial_status(request: Request):
        params = await twilio_params(request)
        with lock:
            telephony.finish_call(
                conn, params.get("CallSid", ""), params.get("DialCallStatus", ""),
                int(params.get("DialCallDuration", "0") or 0),
            )
        return xml(telephony.twiml("<Hangup/>"))

    @app.api_route("/hooks/call", methods=["GET", "POST"])
    async def pbx_hook(request: Request, key: str = ""):
        """Boshqa ATS (OnlinePBX, Sipuni, virtual ATS) uchun: from, to, (ixtiyoriy) call_id, status."""
        with lock:
            expected = db.get_setting(conn, "webhook_key")
        if not expected or not secrets.compare_digest(key, expected):
            raise HTTPException(403, "Invalid key")
        params = dict(request.query_params)
        ctype = request.headers.get("content-type", "")
        if "json" in ctype:
            params.update({k: str(v) for k, v in (await request.json()).items()})
        elif request.method == "POST":
            params.update({k: str(v) for k, v in (await request.form()).items()})
        frm = params.get("from") or params.get("caller") or params.get("From", "")
        to = params.get("to") or params.get("callee") or params.get("To", "")
        call_id = params.get("call_id") or params.get("uuid")
        with lock:
            status = params.get("status", "")
            if call_id and status in ("answered", "missed", "completed", "no-answer", "busy"):
                telephony.finish_call(conn, f"pbx:{call_id}", "completed" if status in ("answered", "completed") else "missed",
                                      int(params.get("duration", "0") or 0))
                return {"ok": True}
            res = telephony.register_call(conn, frm, to, f"pbx:{call_id}" if call_id else None)
        if res is None:
            raise HTTPException(404, "Raqam hech bir biznesga ulanmagan")
        return {"ok": True, "call_id": res["call_id"], "contact_name": res["contact"]["name"]}

    # ------------------------------------------------------------ statik
    app.mount("/static", StaticFiles(directory=STATIC), name="static")

    @app.get("/healthz")
    def health():
        return PlainTextResponse("ok")

    @app.get("/")
    def index():
        return FileResponse(os.path.join(STATIC, "index.html"), headers={"Cache-Control": "no-cache"})

    return app
