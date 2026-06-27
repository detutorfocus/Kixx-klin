"""schemas.py — all Pydantic request / response models"""
from __future__ import annotations

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, field_validator

from database import BookingStatus, EmailStatus, EmailTag, MessageSender


# ── Auth ───────────────────────────────────────────────────────────────────────
class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ── Bookings ───────────────────────────────────────────────────────────────────
class BookingCreate(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    service: str
    date: str
    time: Optional[str] = None
    address: Optional[str] = None
    notes: Optional[str] = None
    budget: Optional[int] = None   # Naira
    dob_day:   Optional[int] = None   # 1–31
    dob_month: Optional[int] = None   # 1–12

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Name cannot be empty")
        return v.strip()

    @field_validator("service")
    @classmethod
    def valid_service(cls, v: str) -> str:
        allowed = {"Industrial Cleaning", "Fumigation Service", "Upholstery Cleaning", "Carwash & Laundry"}
        if v not in allowed:
            raise ValueError(f"Service must be one of: {', '.join(allowed)}")
        return v


class BookingStatusUpdate(BaseModel):
    status: BookingStatus


class BookingOut(BaseModel):
    id: int
    name: str
    email: str
    phone: Optional[str]
    service: str
    date: str
    time: Optional[str]
    address: Optional[str]
    notes: Optional[str]
    budget: Optional[int]
    dob_day:   Optional[int]
    dob_month: Optional[int]
    status: BookingStatus
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# ── Chat ───────────────────────────────────────────────────────────────────────
class ChatSessionOut(BaseModel):
    id: str
    name: Optional[str]
    email: Optional[str]
    is_active: bool
    created_at: datetime
    message_count: int = 0

    model_config = {"from_attributes": True}


class ChatMessageOut(BaseModel):
    id: int
    session_id: str
    sender: MessageSender
    text: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Schedule ───────────────────────────────────────────────────────────────────
class ScheduleCreate(BaseModel):
    client: str
    service: str
    date: str
    time: str
    address: Optional[str] = None
    booking_id: Optional[int] = None


class ScheduleOut(BaseModel):
    id: int
    booking_id: Optional[int]
    client: str
    service: str
    date: str
    time: str
    address: Optional[str]
    status: BookingStatus
    color: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Email ──────────────────────────────────────────────────────────────────────
class EmailSend(BaseModel):
    to: str           # single email OR "all-clients@broadcast"
    subject: str
    body: str
    tag: EmailTag = EmailTag.sent


class EmailLogOut(BaseModel):
    id: int
    to_email: str
    from_name: Optional[str]
    subject: str
    body: str
    tag: EmailTag
    status: EmailStatus
    is_read: bool
    is_inbound: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class EmailTemplateOut(BaseModel):
    id: int
    name: str
    trigger: str
    description: Optional[str]
    subject: str
    body: str
    is_active: bool

    model_config = {"from_attributes": True}


class TemplateToggle(BaseModel):
    is_active: bool


# ── Dashboard Stats ────────────────────────────────────────────────────────────
class DashboardStats(BaseModel):
    total_bookings: int
    pending: int
    confirmed: int
    completed: int
    cancelled: int
    unread_emails: int
    active_chats: int
    total_revenue_estimate: int


# ── Portfolio ───────────────────────────────────────────────────────────────────
class PortfolioOut(BaseModel):
    id: int
    title: str
    tag: str
    description: Optional[str]
    type: str
    image_url: Optional[str]
    before_url: Optional[str]
    after_url: Optional[str]
    is_featured: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class PortfolioPage(BaseModel):
    items: list[PortfolioOut]
    total: int
    page: int
    pages: int
