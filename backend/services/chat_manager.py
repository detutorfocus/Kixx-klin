"""services/chat_manager.py — WebSocket connection manager"""
from __future__ import annotations

import json
import logging
import uuid
from datetime import datetime, timezone
from typing import Dict, Optional

from fastapi import WebSocket
from sqlalchemy.orm import Session

from database import ChatMessage, ChatSession, MessageSender, SessionLocal

logger = logging.getLogger(__name__)


class ConnectionManager:
    """
    Manages all active WebSocket connections.

    Two pools:
    • clients  — public visitors on the website
    • admins   — admin dashboard connections
    """

    def __init__(self):
        # session_id → WebSocket
        self.clients: Dict[str, WebSocket] = {}
        # list of admin websockets (broadcast all chat activity)
        self.admins: list[WebSocket] = []

    # ── Connect / Disconnect ────────────────────────────────────────────────
    async def connect_client(self, websocket: WebSocket, session_id: str):
        await websocket.accept()
        self.clients[session_id] = websocket
        logger.info("Client connected: %s", session_id)

    async def connect_admin(self, websocket: WebSocket):
        await websocket.accept()
        self.admins.append(websocket)
        logger.info("Admin connected — total admins: %d", len(self.admins))

    def disconnect_client(self, session_id: str):
        self.clients.pop(session_id, None)
        logger.info("Client disconnected: %s", session_id)

    def disconnect_admin(self, websocket: WebSocket):
        if websocket in self.admins:
            self.admins.remove(websocket)

    # ── Send helpers ────────────────────────────────────────────────────────
    async def send_to_client(self, session_id: str, payload: dict):
        ws = self.clients.get(session_id)
        if ws:
            try:
                await ws.send_text(json.dumps(payload))
            except Exception:
                self.disconnect_client(session_id)

    async def broadcast_to_admins(self, payload: dict):
        dead = []
        for ws in self.admins:
            try:
                await ws.send_text(json.dumps(payload))
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect_admin(ws)

    # ── Message persistence ─────────────────────────────────────────────────
    @staticmethod
    def _save_message(
        db: Session,
        session_id: str,
        sender: MessageSender,
        text: str,
    ) -> ChatMessage:
        msg = ChatMessage(
            session_id=session_id,
            sender=sender,
            text=text,
        )
        db.add(msg)
        db.commit()
        db.refresh(msg)
        return msg

    # ── Auto-bot responses ──────────────────────────────────────────────────
    @staticmethod
    def _bot_reply(text: str) -> Optional[str]:
        t = text.lower().strip()
        if any(w in t for w in ["hello", "hi", "hey", "good morning", "good afternoon"]):
            return (
                "👋 Hello! Welcome to **Kixx Kleen Company Limited**.\n\n"
                "How can we help you today? You can ask about:\n"
                "• Our services & pricing\n"
                "• Booking an appointment\n"
                "• Our service areas\n"
                "• Contact details"
            )
        if any(w in t for w in ["service", "offer", "provide", "do you"]):
            return (
                "🧹 We offer the following services:\n\n"
                "1. **Industrial Cleaning** — factories, offices, warehouses\n"
                "2. **Fumigation Service** — pest control for homes & offices\n"
                "3. **Upholstery Cleaning** — sofas, chairs, car seats\n"
                "4. **Carwash & Laundry** — professional vehicle & fabric care\n\n"
                "Which service are you interested in?"
            )
        if any(w in t for w in ["price", "cost", "how much", "rate", "charge", "fee"]):
            return (
                "💰 Our pricing depends on the size of the job and service type.\n\n"
                "For an accurate quote, please:\n"
                "• **WhatsApp us:** +234 816 734 0954\n"
                "• **Email:** kixxgideon@gmail.com\n"
                "• Or use the **Book a Service** form on our website\n\n"
                "We typically respond within 30 minutes! ⚡"
            )
        if any(w in t for w in ["book", "appointment", "schedule", "reserve"]):
            return (
                "📅 Great! To book a service, you can:\n\n"
                "1. Fill out our **Booking Form** on the website\n"
                "2. **WhatsApp us** at +234 816 734 0954\n"
                "3. **Email us** at kixxgideon@gmail.com\n\n"
                "We offer same-day service when available! 🚀"
            )
        if any(w in t for w in ["location", "area", "where", "port harcourt", "ph", "address"]):
            return (
                "📍 We are based in **Port Harcourt, Rivers State** and serve:\n\n"
                "• GRA Phase 1 & 2\n• Woji & Rumuola\n• Trans Amadi\n"
                "• Eliozu & Rumuokoro\n• Rumuodara & Obia\n• And surrounding areas\n\n"
                "Office: Road 32, Federal Housing Estate, Woji, PHC"
            )
        if any(w in t for w in ["contact", "phone", "whatsapp", "call", "number"]):
            return (
                "📞 You can reach us through:\n\n"
                "• **WhatsApp:** +234 816 734 0954\n"
                "• **Email:** kixxgideon@gmail.com\n"
                "• **Address:** Road 32, Federal Housing Estate, Woji, PHC\n\n"
                "We're available Mon–Sat 7AM–7PM. 🕐"
            )
        if any(w in t for w in ["thank", "thanks", "appreciate"]):
            return "😊 You're welcome! Is there anything else we can help you with?"
        if any(w in t for w in ["bye", "goodbye", "see you", "later"]):
            return "👋 Thank you for reaching out to Kixx Kleen! Have a wonderful day! 🌟"
        # fallback
        return (
            "Thanks for your message! 🙏 Our team will respond shortly.\n\n"
            "For urgent inquiries, please:\n"
            "• **WhatsApp:** +234 816 734 0954\n"
            "• **Email:** kixxgideon@gmail.com"
        )

    # ── Main handler ─────────────────────────────────────────────────────────
    async def handle_client_message(
        self,
        session_id: str,
        raw: str,
        db: Session,
    ):
        """Process incoming client message, persist, notify admins, send bot reply."""
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            data = {"text": raw}

        text      = data.get("text", "").strip()
        user_name = data.get("name")
        user_email= data.get("email")

        if not text:
            return

        # Upsert chat session
        session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
        if not session:
            session = ChatSession(
                id=session_id,
                name=user_name,
                email=user_email,
                is_active=True,
            )
            db.add(session)
        else:
            if user_name:
                session.name  = user_name
            if user_email:
                session.email = user_email
        db.commit()

        # Persist user message
        user_msg = self._save_message(db, session_id, MessageSender.user, text)

        # Notify admins
        await self.broadcast_to_admins({
            "type":       "new_message",
            "session_id": session_id,
            "sender":     "user",
            "name":       session.name or "Visitor",
            "email":      session.email,
            "text":       text,
            "id":         user_msg.id,
            "created_at": user_msg.created_at.isoformat(),
        })

        # Confirm receipt to client
        await self.send_to_client(session_id, {
            "type":       "message",
            "sender":     "user",
            "text":       text,
            "id":         user_msg.id,
            "created_at": user_msg.created_at.isoformat(),
        })

        # Bot auto-reply (only if no admin is connected)
        bot_text = self._bot_reply(text)
        if bot_text and not self.admins:
            bot_msg = self._save_message(db, session_id, MessageSender.bot, bot_text)
            await self.send_to_client(session_id, {
                "type":       "message",
                "sender":     "bot",
                "text":       bot_text,
                "id":         bot_msg.id,
                "created_at": bot_msg.created_at.isoformat(),
            })

    async def handle_admin_message(self, raw: str, db: Session):
        """Admin sends a message to a specific client session."""
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            return

        session_id = data.get("session_id")
        text       = data.get("text", "").strip()

        if not session_id or not text:
            return

        # Persist
        msg = self._save_message(db, session_id, MessageSender.admin, text)

        # Forward to client
        await self.send_to_client(session_id, {
            "type":       "message",
            "sender":     "admin",
            "text":       text,
            "id":         msg.id,
            "created_at": msg.created_at.isoformat(),
        })

        # Echo to all admins so they all see it
        await self.broadcast_to_admins({
            "type":       "admin_reply",
            "session_id": session_id,
            "text":       text,
            "id":         msg.id,
            "created_at": msg.created_at.isoformat(),
        })


# Singleton instance
manager = ConnectionManager()
