"""Ishga tushirish: python -m bovari_bot

Bitta jarayonda jamoa boti va har bir loyihaning mijozlar boti (token berilgan bo'lsa)
birga ishlaydi. Ular bitta SQLite bazasi va bitta Claude mijozidan foydalanadi.
"""

from __future__ import annotations

import asyncio
import logging
import signal

from telegram import Update
from telegram.ext import Application

from .bot import BovariBot
from .client_bot import ClientBot
from .config import Settings, load_settings
from .projects import PROJECTS

log = logging.getLogger("bovari_bot")


def build_apps(settings: Settings) -> tuple[BovariBot, list[tuple[str, Application]]]:
    team = BovariBot(settings)
    apps: list[tuple[str, Application]] = [(f"{settings.bot_name} (jamoa)", team.build_application())]
    for project in PROJECTS.values():
        token = settings.integrations_for(project.key).client_bot_token
        if not token:
            continue
        if not project.public_info:
            log.warning(
                "%s_CLIENT_BOT_TOKEN berilgan, lekin %s loyihasida mijozlar uchun ochiq ma'lumot yo'q — "
                "mijozlar boti ishga tushirilmadi.", project.env_prefix, project.title,
            )
            continue
        if token == settings.telegram_token:
            log.error("%s_CLIENT_BOT_TOKEN jamoa boti tokeni bilan bir xil — alohida bot oching.", project.env_prefix)
            continue
        client = ClientBot(
            project=project, token=token, settings=settings,
            storage=team.storage, llm=team.llm, notify=team.notify_team,
        )
        apps.append((f"{project.title} (mijozlar)", client.build_application()))
    return team, apps


async def run(settings: Settings) -> None:
    _, apps = build_apps(settings)
    stop = asyncio.Event()
    loop = asyncio.get_running_loop()
    for sig in (signal.SIGINT, signal.SIGTERM):
        try:
            loop.add_signal_handler(sig, stop.set)
        except NotImplementedError:  # Windows
            pass

    started: list[Application] = []
    try:
        for name, app in apps:
            await app.initialize()
            if app.post_init:
                await app.post_init(app)
            await app.updater.start_polling(allowed_updates=Update.ALL_TYPES, drop_pending_updates=True)
            await app.start()
            started.append(app)
            log.info("%s ishga tushdi", name)
        log.info("Hammasi ishlayapti (model: %s). To'xtatish: Ctrl+C", settings.model)
        await stop.wait()
    finally:
        for app in reversed(started):
            try:
                if app.updater.running:
                    await app.updater.stop()
                if app.running:
                    await app.stop()
                await app.shutdown()
            except Exception:  # noqa: BLE001 — qolganlarini baribir to'xtatamiz
                log.exception("Botni to'xtatishda xato")


def main() -> None:
    logging.basicConfig(
        format="%(asctime)s %(levelname)s %(name)s: %(message)s", level=logging.INFO
    )
    logging.getLogger("httpx").setLevel(logging.WARNING)
    settings = load_settings()
    if not settings.allowed_user_ids:
        logging.warning(
            "ALLOWED_USER_IDS bo'sh — jamoa botidan istalgan odam foydalana oladi va API xarajati "
            "sizning hisobingizdan ketadi. .env faylda jamoa ID larini kiriting."
        )
    asyncio.run(run(settings))


if __name__ == "__main__":
    main()
