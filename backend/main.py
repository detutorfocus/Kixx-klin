"""main.py — FastAPI application entry point"""
from __future__ import annotations

import logging
import os

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from config import settings
from database import init_db
from routers import admin, bookings, chat
from routers.portfolio import router as portfolio_router
from routers.reviews   import router as reviews_router
from services.birthday_service import send_birthday_wishes

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s — %(message)s",
)
logger = logging.getLogger(__name__)

# ── App ────────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Kixx Kleen API",
    description="Backend for Kixx Kleen Company Limited",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# ── CORS ───────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL, "http://localhost:5173", "http://localhost:4173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ────────────────────────────────────────────────────────────────────
app.include_router(admin.router)
app.include_router(bookings.router)
app.include_router(chat.router)
app.include_router(portfolio_router)
app.include_router(reviews_router)

# ── Static uploads ─────────────────────────────────────────────────────────────
UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# ── Scheduler ─────────────────────────────────────────────────────────────────
scheduler = AsyncIOScheduler()


@app.on_event("startup")
async def on_startup():
    init_db()
    logger.info("✅  Database initialised — Kixx Kleen API is live")
    logger.info("📖  Docs: http://localhost:8000/api/docs")

    # Birthday wishes: every day at 08:00 AM server local time
    scheduler.add_job(
        send_birthday_wishes,
        CronTrigger(hour=8, minute=0),
        id="birthday_wishes",
        replace_existing=True,
        misfire_grace_time=3600,
    )
    scheduler.start()
    logger.info("🎂  Birthday scheduler started — runs daily at 08:00")


@app.on_event("shutdown")
async def on_shutdown():
    scheduler.shutdown(wait=False)


# ── Health ─────────────────────────────────────────────────────────────────────
@app.get("/api/health", tags=["health"])
def health():
    return {"status": "ok", "service": "Kixx Kleen API"}


# ── Global error handler ───────────────────────────────────────────────────────
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error("Unhandled error: %s", exc, exc_info=True)
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})
