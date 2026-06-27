"""routers/bookings.py — public booking form + admin CRUD"""
from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from database import Booking, BookingStatus, ScheduleEntry, get_db
from schemas import BookingCreate, BookingOut, BookingStatusUpdate, ScheduleCreate, ScheduleOut
from services.auth import get_current_admin
from services.email_service import send_booking_email

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


# ── Public: create booking ─────────────────────────────────────────────────────
@router.post("", response_model=BookingOut, status_code=201)
async def create_booking(
    payload: BookingCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    booking = Booking(**payload.model_dump())
    db.add(booking)
    db.commit()
    db.refresh(booking)

    # Queue confirmation email in background (won't block the HTTP response)
    background_tasks.add_task(send_booking_email, db, booking, "Booking Confirmation")

    # Auto-add to schedule
    entry = ScheduleEntry(
        booking_id=booking.id,
        client=booking.name,
        service=booking.service,
        date=booking.date,
        time=booking.time or "TBD",
        address=booking.address or "",
        status=BookingStatus.pending,
        color="#f4c430",
    )
    db.add(entry)
    db.commit()

    return booking


# ── Admin: list all bookings ───────────────────────────────────────────────────
@router.get("", response_model=List[BookingOut])
def list_bookings(
    status: Optional[BookingStatus] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, le=500),
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    q = db.query(Booking)
    if status:
        q = q.filter(Booking.status == status)
    return q.order_by(Booking.created_at.desc()).offset(skip).limit(limit).all()


# ── Admin: get single booking ──────────────────────────────────────────────────
@router.get("/{booking_id}", response_model=BookingOut)
def get_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    b = db.query(Booking).filter(Booking.id == booking_id).first()
    if not b:
        raise HTTPException(404, "Booking not found")
    return b


# ── Admin: update status ───────────────────────────────────────────────────────
@router.patch("/{booking_id}/status", response_model=BookingOut)
async def update_booking_status(
    booking_id: int,
    payload: BookingStatusUpdate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    b = db.query(Booking).filter(Booking.id == booking_id).first()
    if not b:
        raise HTTPException(404, "Booking not found")

    old_status = b.status
    b.status   = payload.status
    db.commit()
    db.refresh(b)

    # Sync schedule entry colour
    entry = db.query(ScheduleEntry).filter(ScheduleEntry.booking_id == booking_id).first()
    if entry:
        colors = {
            BookingStatus.pending:   "#f4c430",
            BookingStatus.confirmed: "#00c9a7",
            BookingStatus.completed: "#7c83fd",
            BookingStatus.cancelled: "#ff6b6b",
        }
        entry.status = payload.status
        entry.color  = colors.get(payload.status, "#00c9a7")
        db.commit()

    # Trigger auto-emails on status change
    if payload.status == BookingStatus.confirmed and old_status != BookingStatus.confirmed:
        background_tasks.add_task(send_booking_email, db, b, "24-Hour Reminder")
    elif payload.status == BookingStatus.completed:
        background_tasks.add_task(send_booking_email, db, b, "Service Completion")

    return b


# ── Admin: delete booking ──────────────────────────────────────────────────────
@router.delete("/{booking_id}", status_code=204)
def delete_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    b = db.query(Booking).filter(Booking.id == booking_id).first()
    if not b:
        raise HTTPException(404, "Booking not found")
    db.delete(b)
    db.commit()


# ── Admin: schedule entries ────────────────────────────────────────────────────
@router.get("/schedule/all", response_model=List[ScheduleOut])
def get_schedule(
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    return db.query(ScheduleEntry).order_by(ScheduleEntry.date, ScheduleEntry.time).all()


@router.post("/schedule", response_model=ScheduleOut, status_code=201)
async def add_schedule_entry(
    payload: ScheduleCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    entry = ScheduleEntry(**payload.model_dump(), color="#00c9a7")
    db.add(entry)
    db.commit()
    db.refresh(entry)

    # If linked to a booking, queue reminder email
    if payload.booking_id:
        booking = db.query(Booking).filter(Booking.id == payload.booking_id).first()
        if booking:
            background_tasks.add_task(send_booking_email, db, booking, "24-Hour Reminder")

    return entry
