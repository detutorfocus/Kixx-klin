"""
database.py — SQLAlchemy engine, session, and all ORM models
"""
from __future__ import annotations

import enum
from datetime import datetime, timezone

from sqlalchemy import (
    Boolean, Column, DateTime, Enum, ForeignKey,
    Integer, String, Text, create_engine, event,
)
from sqlalchemy.orm import DeclarativeBase, Session, relationship, sessionmaker

from config import settings

# ── Engine ─────────────────────────────────────────────────────────────────────
engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in settings.DATABASE_URL else {},
    echo=False,
)

# Enable WAL mode for SQLite (better concurrent reads)
@event.listens_for(engine, "connect")
def set_sqlite_pragma(dbapi_connection, _):
    if "sqlite" in settings.DATABASE_URL:
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA journal_mode=WAL")
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    pass


# ── Enums ──────────────────────────────────────────────────────────────────────
class BookingStatus(str, enum.Enum):
    pending   = "pending"
    confirmed = "confirmed"
    completed = "completed"
    cancelled = "cancelled"


class MessageSender(str, enum.Enum):
    user  = "user"
    bot   = "bot"
    admin = "admin"


class PortfolioType(str, enum.Enum):
    single       = "single"
    before_after = "before_after"


class EmailTag(str, enum.Enum):
    inquiry    = "inquiry"
    system     = "system"
    reschedule = "reschedule"
    business   = "business"
    sent       = "sent"


class EmailStatus(str, enum.Enum):
    delivered = "delivered"
    failed    = "failed"
    pending   = "pending"


# ── Models ─────────────────────────────────────────────────────────────────────
class Booking(Base):
    __tablename__ = "bookings"

    id         = Column(Integer, primary_key=True, index=True)
    name       = Column(String(120), nullable=False)
    email      = Column(String(200), nullable=False)
    phone      = Column(String(30), nullable=True)
    service    = Column(String(80), nullable=False)
    date       = Column(String(20), nullable=False)   # ISO date string
    time       = Column(String(20), nullable=True)
    address    = Column(String(300), nullable=True)
    notes      = Column(Text, nullable=True)
    budget     = Column(Integer, nullable=True)
    dob_day    = Column(Integer, nullable=True)    # 1-31
    dob_month  = Column(Integer, nullable=True)    # 1-12
    status     = Column(Enum(BookingStatus), default=BookingStatus.pending, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc),
                        onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    messages   = relationship("ChatMessage", back_populates="booking", cascade="all, delete")


class ChatSession(Base):
    __tablename__ = "chat_sessions"

    id         = Column(String(64), primary_key=True)   # UUID
    client_id  = Column(String(120), nullable=True)     # ws connection id
    name       = Column(String(120), nullable=True)
    email      = Column(String(200), nullable=True)
    is_active  = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    messages   = relationship("ChatMessage", back_populates="session", cascade="all, delete")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id         = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(64), ForeignKey("chat_sessions.id"), nullable=False)
    booking_id = Column(Integer, ForeignKey("bookings.id"), nullable=True)
    sender     = Column(Enum(MessageSender), nullable=False)
    text       = Column(Text, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    session    = relationship("ChatSession", back_populates="messages")
    booking    = relationship("Booking", back_populates="messages")


class ScheduleEntry(Base):
    __tablename__ = "schedule_entries"

    id         = Column(Integer, primary_key=True, index=True)
    booking_id = Column(Integer, ForeignKey("bookings.id"), nullable=True)
    client     = Column(String(120), nullable=False)
    service    = Column(String(80), nullable=False)
    date       = Column(String(20), nullable=False)
    time       = Column(String(20), nullable=False)
    address    = Column(String(300), nullable=True)
    status     = Column(Enum(BookingStatus), default=BookingStatus.confirmed)
    color      = Column(String(20), default="#00c9a7")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class Portfolio(Base):
    __tablename__ = "portfolio"

    id             = Column(Integer, primary_key=True, index=True)
    title          = Column(String(160), nullable=False)
    tag            = Column(String(60), nullable=False, default="General")
    description    = Column(Text, nullable=True)
    type           = Column(Enum(PortfolioType), default=PortfolioType.single)
    # Single image
    image_url      = Column(String(400), nullable=True)
    # Before/After pair
    before_url     = Column(String(400), nullable=True)
    after_url      = Column(String(400), nullable=True)
    is_featured    = Column(Boolean, default=False)
    created_at     = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class Review(Base):
    __tablename__ = "reviews"

    id         = Column(Integer, primary_key=True, index=True)
    name       = Column(String(120), nullable=False)
    email      = Column(String(200), nullable=True)
    service    = Column(String(80), nullable=True)
    rating     = Column(Integer, nullable=False, default=5)   # 1–5
    text       = Column(Text, nullable=False)
    is_approved= Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class EmailLog(Base):
    __tablename__ = "email_logs"

    id         = Column(Integer, primary_key=True, index=True)
    to_email   = Column(String(200), nullable=False)
    from_name  = Column(String(120), nullable=True)
    subject    = Column(String(300), nullable=False)
    body       = Column(Text, nullable=False)
    tag        = Column(Enum(EmailTag), default=EmailTag.system)
    status     = Column(Enum(EmailStatus), default=EmailStatus.pending)
    is_read    = Column(Boolean, default=False)
    is_inbound = Column(Boolean, default=False)     # True = received, False = sent
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class EmailTemplate(Base):
    __tablename__ = "email_templates"

    id          = Column(Integer, primary_key=True, index=True)
    name        = Column(String(120), nullable=False)
    trigger     = Column(String(120), nullable=False)
    description = Column(Text, nullable=True)
    subject     = Column(String(300), nullable=False)
    body        = Column(Text, nullable=False)
    is_active   = Column(Boolean, default=True)
    created_at  = Column(DateTime, default=lambda: datetime.now(timezone.utc))


# ── DB Dependency ──────────────────────────────────────────────────────────────
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ── Seed default email templates ───────────────────────────────────────────────
DEFAULT_TEMPLATES = [
    {
        "name": "Booking Confirmation",
        "trigger": "On booking",
        "description": "Sent immediately when a booking is created",
        "subject": "✅ Booking Confirmed — Kixx Kleen Company",
        "body": (
            "Dear {name},\n\n"
            "Thank you for booking with Kixx Kleen Company Limited! 🎉\n\n"
            "Here are your booking details:\n"
            "• Service: {service}\n"
            "• Date: {date}\n"
            "• Time: {time}\n"
            "• Address: {address}\n\n"
            "Our team will arrive promptly. For queries, WhatsApp us at +234 816 734 0954 "
            "or reply to this email.\n\n"
            "Best regards,\nKixx Kleen Company Limited\n"
            "Your Cleanliness Is Our Value"
        ),
        "is_active": True,
    },
    {
        "name": "24-Hour Reminder",
        "trigger": "24h before appointment",
        "description": "Reminds client of upcoming service",
        "subject": "⏰ Reminder: Your Kixx Kleen Service is Tomorrow",
        "body": (
            "Dear {name},\n\n"
            "This is a friendly reminder that your {service} appointment is scheduled for "
            "tomorrow, {date} at {time}.\n\n"
            "Address: {address}\n\n"
            "Please ensure access is available. If you need to reschedule, contact us "
            "immediately at +234 816 734 0954.\n\n"
            "We look forward to serving you!\n\n"
            "Kixx Kleen Company Limited"
        ),
        "is_active": True,
    },
    {
        "name": "Service Completion",
        "trigger": "After service marked complete",
        "description": "Thank you + feedback request",
        "subject": "🏆 Service Complete — Thank You from Kixx Kleen!",
        "body": (
            "Dear {name},\n\n"
            "Your {service} has been completed successfully! We hope you are delighted "
            "with the results.\n\n"
            "Your cleanliness is our value — and we take that seriously every single time.\n\n"
            "We would love your feedback. Please reply to this email or WhatsApp us at "
            "+234 816 734 0954.\n\n"
            "Thank you for trusting Kixx Kleen!\n\n"
            "Warm regards,\nKixx Kleen Company Limited"
        ),
        "is_active": True,
    },
    {
        "name": "Follow-Up Review Request",
        "trigger": "2 days after completion",
        "description": "Ask for Google/social review",
        "subject": "⭐ How was your experience with Kixx Kleen?",
        "body": (
            "Dear {name},\n\n"
            "We hope you are still enjoying your spotless space! 😊\n\n"
            "We would be incredibly grateful if you could spare 60 seconds to leave us "
            "a review. Your feedback helps other Port Harcourt residents find reliable "
            "cleaning services.\n\n"
            "Just reply to this email — your words mean the world to us.\n\n"
            "Thank you,\nKixx Kleen Company Limited\n+234 816 734 0954"
        ),
        "is_active": False,
    },
    {
        "name": "Re-engagement Campaign",
        "trigger": "30 days of inactivity",
        "description": "Promotional offer to inactive clients",
        "subject": "💎 We Miss You — Exclusive 15% Off Your Next Clean",
        "body": (
            "Dear valued client,\n\n"
            "It has been a while! We would love to welcome you back to Kixx Kleen.\n\n"
            "As a thank-you for your past loyalty, we are offering you an EXCLUSIVE 15% "
            "discount on your next booking. Simply mention this email when you book.\n\n"
            "Book now: WhatsApp +234 816 734 0954\n"
            "Email: kixxgideon@gmail.com\n\n"
            "Offer valid for 7 days from this email.\n\n"
            "Kixx Kleen Company Limited — Your Cleanliness Is Our Value"
        ),
        "is_active": True,
    },
    {
        "name": "Birthday Wishes",
        "trigger": "On client's birthday (auto-daily)",
        "description": "Automatically sent every year on the client's birthday",
        "subject": "🎂 Happy Birthday from Kixx Kleen!",
        "body": (
            "Dear {name},\n\n"
            "🎉 Wishing you a very Happy Birthday from all of us at Kixx Kleen Company Limited!\n\n"
            "May this new year of your life be filled with joy, prosperity, good health, "
            "and many blessings. You deserve nothing but the best!\n\n"
            "As a special birthday treat, enjoy **10% OFF** your next cleaning service. "
            "Simply mention this email when you book.\n\n"
            "Book now: WhatsApp +234 816 734 0954\n"
            "Email: kixxgideon@gmail.com\n\n"
            "With warm wishes,\n"
            "The Kixx Kleen Family 🧹❤️\n"
            "Your Cleanliness Is Our Value"
        ),
        "is_active": True,
    },
]


def init_db():
    """Create all tables and seed default data."""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        # Seed email templates if table is empty
        if db.query(EmailTemplate).count() == 0:
            for t in DEFAULT_TEMPLATES:
                db.add(EmailTemplate(**t))
            db.commit()
    finally:
        db.close()
