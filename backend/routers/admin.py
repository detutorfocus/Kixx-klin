"""routers/admin.py — login, dashboard stats, email inbox/compose, templates"""
from __future__ import annotations

from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import Booking, BookingStatus, ChatSession, EmailLog, EmailTemplate, get_db
from schemas import (
    DashboardStats, EmailLogOut, EmailSend, EmailTemplateOut,
    LoginRequest, TemplateToggle, TokenResponse,
)
from services.auth import authenticate_admin, create_access_token, get_current_admin
from services.email_service import send_broadcast, send_custom_email

router = APIRouter(prefix="/api/admin", tags=["admin"])


# ── Auth ───────────────────────────────────────────────────────────────────────
@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest):
    if not authenticate_admin(payload.username, payload.password):
        raise HTTPException(401, "Incorrect username or password")
    token = create_access_token({"sub": payload.username})
    return TokenResponse(access_token=token)


@router.get("/me")
def me(username: str = Depends(get_current_admin)):
    return {"username": username, "role": "admin"}


# ── Dashboard stats ────────────────────────────────────────────────────────────
@router.get("/stats", response_model=DashboardStats)
def dashboard_stats(
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    bookings = db.query(Booking).all()
    statuses = [b.status for b in bookings]

    revenue = sum(
        b.budget or 0
        for b in bookings
        if b.status == BookingStatus.completed
    )

    return DashboardStats(
        total_bookings=len(bookings),
        pending=statuses.count(BookingStatus.pending),
        confirmed=statuses.count(BookingStatus.confirmed),
        completed=statuses.count(BookingStatus.completed),
        cancelled=statuses.count(BookingStatus.cancelled),
        unread_emails=db.query(EmailLog).filter(
            EmailLog.is_read == False, EmailLog.is_inbound == True
        ).count(),
        active_chats=db.query(ChatSession).filter(ChatSession.is_active == True).count(),
        total_revenue_estimate=revenue,
    )


# ── Email inbox (sent + received logs) ─────────────────────────────────────────
@router.get("/emails", response_model=List[EmailLogOut])
def list_emails(
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    return (
        db.query(EmailLog)
        .order_by(EmailLog.created_at.desc())
        .limit(200)
        .all()
    )


@router.patch("/emails/{email_id}/read", response_model=EmailLogOut)
def mark_email_read(
    email_id: int,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    e = db.query(EmailLog).filter(EmailLog.id == email_id).first()
    if not e:
        raise HTTPException(404, "Email not found")
    e.is_read = True
    db.commit()
    db.refresh(e)
    return e


@router.delete("/emails/{email_id}", status_code=204)
def delete_email(
    email_id: int,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    e = db.query(EmailLog).filter(EmailLog.id == email_id).first()
    if not e:
        raise HTTPException(404, "Email not found")
    db.delete(e)
    db.commit()


# ── Compose / Send email ───────────────────────────────────────────────────────
@router.post("/emails/send")
async def send_email(
    payload: EmailSend,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    if payload.to == "all-clients@broadcast":
        sent = await send_broadcast(db, payload.subject, payload.body)
        return {"message": f"Broadcast sent to {sent} clients"}

    ok = await send_custom_email(db, payload.to, payload.subject, payload.body, payload.tag)
    if not ok:
        raise HTTPException(502, "Email failed to send — check SMTP config in .env")
    return {"message": "Email sent successfully"}


# ── Email templates ────────────────────────────────────────────────────────────
@router.get("/templates", response_model=List[EmailTemplateOut])
def list_templates(
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    return db.query(EmailTemplate).order_by(EmailTemplate.id).all()


@router.patch("/templates/{template_id}/toggle", response_model=EmailTemplateOut)
def toggle_template(
    template_id: int,
    payload: TemplateToggle,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    t = db.query(EmailTemplate).filter(EmailTemplate.id == template_id).first()
    if not t:
        raise HTTPException(404, "Template not found")
    t.is_active = payload.is_active
    db.commit()
    db.refresh(t)
    return t
