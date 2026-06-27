"""services/birthday_service.py — daily birthday email scheduler"""
from __future__ import annotations

import logging
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from database import Booking, EmailLog, EmailStatus, EmailTag, EmailTemplate, SessionLocal
from services.email_service import _smtp_send

logger = logging.getLogger(__name__)


async def send_birthday_wishes():
    """
    Called daily at 8 AM.
    Finds all unique clients whose birthday (day + month) matches today,
    sends them a birthday email using the active 'Birthday Wishes' template.
    """
    now   = datetime.now(timezone.utc)
    today_day   = now.day
    today_month = now.month

    db: Session = SessionLocal()
    try:
        template = (
            db.query(EmailTemplate)
            .filter(EmailTemplate.name == "Birthday Wishes", EmailTemplate.is_active == True)
            .first()
        )
        if not template:
            logger.info("Birthday template inactive or missing — skipping")
            return

        # Find unique clients with matching birthday
        # Subquery approach works on both SQLite and PostgreSQL
        seen_emails = set()
        all_matches = (
            db.query(Booking.email, Booking.name)
            .filter(
                Booking.dob_day   == today_day,
                Booking.dob_month == today_month,
                Booking.email     != None,
            )
            .all()
        )
        clients = []
        for row in all_matches:
            if row.email not in seen_emails:
                seen_emails.add(row.email)
                clients.append(row)

        if not clients:
            logger.info("No birthdays today (%02d/%02d)", today_day, today_month)
            return

        logger.info("🎂 %d birthday(s) today — sending wishes", len(clients))
        sent = 0

        for row in clients:
            subject = template.subject
            body    = (
                template.body
                .replace("{name}", row.name or "Valued Client")
            )
            ok = await _smtp_send(row.email, subject, body)
            log = EmailLog(
                to_email  = row.email,
                from_name = "Kixx Kleen Company",
                subject   = subject,
                body      = body,
                tag       = EmailTag.system,
                status    = EmailStatus.delivered if ok else EmailStatus.failed,
                is_inbound= False,
            )
            db.add(log)
            if ok:
                sent += 1
                logger.info("🎉 Birthday wish sent to %s", row.email)
            else:
                logger.warning("❌ Failed to send birthday wish to %s", row.email)

        db.commit()
        logger.info("Birthday run complete: %d/%d sent", sent, len(clients))

    except Exception as exc:
        logger.error("Birthday scheduler error: %s", exc, exc_info=True)
    finally:
        db.close()
