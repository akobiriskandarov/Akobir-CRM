"""Ishga tushirish:

    python -m bovari_crm                          — serverni ishga tushirish
    python -m bovari_crm reset-password LOGIN PAROL — parolni server ichidan tiklash (favqulodda)
    python -m bovari_crm demo                     — demo ma'lumotlar bilan to'ldirish (sinov uchun)
"""
import logging
import sys

from . import db
from .config import Config
from .security import detect_login, hash_password


def reset_password(cfg: Config, login: str, password: str) -> None:
    conn = db.connect(cfg.db_path)
    db.init(conn)
    login_id, _ = detect_login(login)
    cur = conn.execute("UPDATE users SET password_hash=? WHERE login=?", (hash_password(password), login_id))
    conn.execute("DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE login=?)", (login_id,))
    conn.commit()
    print("Parol yangilandi" if cur.rowcount else "Bunday login topilmadi")


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
    cfg = Config()
    args = sys.argv[1:]
    if args[:1] == ["reset-password"] and len(args) == 3:
        return reset_password(cfg, args[1], args[2])
    if args[:1] == ["demo"]:
        from .demo import seed

        return seed(cfg.db_path)
    if args:
        print(__doc__)
        sys.exit(1)
    import uvicorn

    from .app import create_app

    uvicorn.run(create_app(cfg), host=cfg.host, port=cfg.port, proxy_headers=True, forwarded_allow_ips="*")


if __name__ == "__main__":
    main()
