"""services/email_service.py — async Gmail SMTP + template rendering"""
from __future__ import annotations

import logging
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Optional

import aiosmtplib
from sqlalchemy.orm import Session

from config import settings
from database import Booking, BookingStatus, EmailLog, EmailStatus, EmailTag, EmailTemplate

logger = logging.getLogger(__name__)


def _render_template(body: str, booking: Booking) -> str:
    """Fill template placeholders from a Booking object."""
    return (
        body
        .replace("{name}", booking.name or "Valued Client")
        .replace("{service}", booking.service or "")
        .replace("{date}", booking.date or "")
        .replace("{time}", booking.time or "TBD")
        .replace("{address}", booking.address or "Address on file")
        .replace("{email}", booking.email or "")
        .replace("{phone}", booking.phone or "")
        .replace("{notes}", booking.notes or "N/A")
    )


async def _smtp_send(to: str, subject: str, body: str) -> bool:
    """Core SMTP send. Returns True on success."""
    if not settings.SMTP_PASSWORD:
        logger.warning("SMTP_PASSWORD not set — email not sent (dev mode)")
        return False
    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"]    = f"{settings.EMAIL_FROM_NAME} <{settings.EMAIL_FROM}>"
        msg["To"]      = to

        # Plain text part
        msg.attach(MIMEText(body, "plain", "utf-8"))

        # Simple HTML wrapper
        html = f"""
        <html><body style="font-family:sans-serif;color:#1a1a2e;padding:32px;max-width:600px">
          <div style="border-bottom:3px solid #00c9a7;padding-bottom:16px;margin-bottom:24px">
            <h2 style="color:#0a1628;margin:0">Kixx Kleen Company Limited</h2>
            <p style="color:#00c9a7;font-size:12px;margin:4px 0 0">Your Cleanliness Is Our Value</p>
          </div>
          <div style="white-space:pre-line;line-height:1.7;font-size:15px">{body}</div>
          <div style="margin-top:32px;padding-top:16px;border-top:1px solid #eee;font-size:12px;color:#888">
            Kixx Kleen Company Limited · Road 32, Federal Housing Estate, Woji, Port Harcourt<br>
            WhatsApp: +234 816 734 0954 · kixxgideon@gmail.com
          </div>
        </body></html>"""
        msg.attach(MIMEText(html, "html", "utf-8"))

        await aiosmtplib.send(
            msg,
            hostname=settings.SMTP_HOST,
            port=settings.SMTP_PORT,
            username=settings.SMTP_USER,
            password=settings.SMTP_PASSWORD,
            start_tls=True,
        )
        return True
    except Exception as exc:
        logger.error("SMTP error: %s", exc)
        return False


async def send_booking_email(db: Session, booking: Booking, template_name: str) -> None:
    """Find active template by name, render it, send it, and log the result."""
    template: Optional[EmailTemplate] = (
        db.query(EmailTemplate)
        .filter(EmailTemplate.name == template_name, EmailTemplate.is_active == True)
        .first()
    )
    if not template:
        logger.info("Template '%s' not found or disabled — skipping", template_name)
        return

    subject = _render_template(template.subject, booking)
    body    = _render_template(template.body, booking)

    ok = await _smtp_send(booking.email, subject, body)

    log = EmailLog(
        to_email=booking.email,
        from_name=settings.EMAIL_FROM_NAME,
        subject=subject,
        body=body,
        tag=EmailTag.system,
        status=EmailStatus.delivered if ok else EmailStatus.failed,
        is_inbound=False,
    )
    db.add(log)
    db.commit()


async def send_custom_email(
    db: Session,
    to: str,
    subject: str,
    body: str,
    tag: EmailTag = EmailTag.sent,
) -> bool:
    """Send a one-off custom email (from admin compose)."""
    ok = await _smtp_send(to, subject, body)

    log = EmailLog(
        to_email=to,
        from_name=settings.EMAIL_FROM_NAME,
        subject=subject,
        body=body,
        tag=tag,
        status=EmailStatus.delivered if ok else EmailStatus.failed,
        is_inbound=False,
    )
    db.add(log)
    db.commit()
    return ok


async def send_broadcast(db: Session, subject: str, body: str) -> int:
    """Send to ALL clients who have bookings. Returns sent count."""
    emails = (
        db.query(Booking.email, Booking.name)
        .distinct(Booking.email)
        .all()
    )
    sent = 0
    for row in emails:
        personalised = body.replace("{name}", row.name or "Valued Client")
        ok = await _smtp_send(row.email, subject, personalised)
        log = EmailLog(
            to_email=row.email,
            from_name=settings.EMAIL_FROM_NAME,
            subject=subject,
            body=personalised,
            tag=EmailTag.sent,
            status=EmailStatus.delivered if ok else EmailStatus.failed,
            is_inbound=False,
        )
        db.add(log)
        if ok:
            sent += 1
    db.commit()
    return sent
