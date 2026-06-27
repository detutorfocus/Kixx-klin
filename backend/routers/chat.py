"""routers/chat.py — WebSocket endpoints + REST history"""
from __future__ import annotations

import uuid
from typing import List

from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session

from database import ChatMessage, ChatSession, get_db
from schemas import ChatMessageOut, ChatSessionOut
from services.auth import get_current_admin
from services.chat_manager import manager

router = APIRouter(prefix="/api/chat", tags=["chat"])


# ── Client WebSocket ───────────────────────────────────────────────────────────
@router.websocket("/ws/{session_id}")
async def client_ws(websocket: WebSocket, session_id: str):
    """Public visitor connects. session_id is generated client-side (UUID)."""
    db: Session = next(get_db())
    await manager.connect_client(websocket, session_id)
    try:
        while True:
            raw = await websocket.receive_text()
            await manager.handle_client_message(session_id, raw, db)
    except WebSocketDisconnect:
        manager.disconnect_client(session_id)
        # Mark session inactive
        session = db.query(ChatSession).filter(ChatSession.id == session_id).first()
        if session:
            session.is_active = False
            db.commit()
    finally:
        db.close()


# ── Admin WebSocket ────────────────────────────────────────────────────────────
@router.websocket("/ws/admin/live")
async def admin_ws(websocket: WebSocket):
    """Admin dashboard connects — receives all incoming messages, can reply."""
    db: Session = next(get_db())
    await manager.connect_admin(websocket)
    try:
        while True:
            raw = await websocket.receive_text()
            await manager.handle_admin_message(raw, db)
    except WebSocketDisconnect:
        manager.disconnect_admin(websocket)
    finally:
        db.close()


# ── REST: list active sessions ─────────────────────────────────────────────────
@router.get("/sessions", response_model=List[ChatSessionOut])
def list_sessions(
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    sessions = (
        db.query(ChatSession)
        .order_by(ChatSession.created_at.desc())
        .limit(100)
        .all()
    )
    result = []
    for s in sessions:
        count = db.query(ChatMessage).filter(ChatMessage.session_id == s.id).count()
        result.append(ChatSessionOut(
            id=s.id,
            name=s.name,
            email=s.email,
            is_active=s.is_active,
            created_at=s.created_at,
            message_count=count,
        ))
    return result


# ── REST: get message history for a session ────────────────────────────────────
@router.get("/sessions/{session_id}/messages", response_model=List[ChatMessageOut])
def session_messages(
    session_id: str,
    db: Session = Depends(get_db),
    _: str = Depends(get_current_admin),
):
    return (
        db.query(ChatMessage)
        .filter(ChatMessage.session_id == session_id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )
