"""routers/portfolio.py — public gallery fetch + admin upload/delete"""
from __future__ import annotations

import math
import os
import uuid
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from database import Portfolio, PortfolioType, get_db
from schemas import PortfolioOut, PortfolioPage
from services.auth import get_current_admin

router = APIRouter(prefix="/api/portfolio", tags=["portfolio"])

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "uploads", "portfolio")
ALLOWED    = {"image/jpeg", "image/png", "image/webp"}
MAX_SIZE   = 8 * 1024 * 1024   # 8 MB


# ── File helpers ───────────────────────────────────────────────────────────────
async def _save_file(file: UploadFile, label: str) -> str:
    if file.content_type not in ALLOWED:
        raise HTTPException(400, f"{label}: only JPEG, PNG or WebP accepted")
    content = await file.read()
    if len(content) > MAX_SIZE:
        raise HTTPException(400, f"{label} exceeds 8 MB limit")
    ext  = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else "jpg"
    name = f"{uuid.uuid4().hex}.{ext}"
    path = os.path.join(UPLOAD_DIR, name)
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    with open(path, "wb") as f:
        f.write(content)
    return f"/uploads/portfolio/{name}"


def _delete_file(url: Optional[str]):
    if not url:
        return
    rel = url.lstrip("/")
    full = os.path.join(os.path.dirname(__file__), "..", rel)
    if os.path.exists(full):
        os.remove(full)


# ── Public: paginated portfolio list ──────────────────────────────────────────
@router.get("", response_model=PortfolioPage)
def list_portfolio(
    page:  int            = Query(1, ge=1),
    limit: int            = Query(6, ge=1, le=24),
    tag:   Optional[str]  = Query(None),
    type:  Optional[str]  = Query(None),
    db:    Session        = Depends(get_db),
):
    q = db.query(Portfolio)
    if tag:
        q = q.filter(Portfolio.tag == tag)
    if type:
        q = q.filter(Portfolio.type == type)
    total  = q.count()
    items  = q.order_by(Portfolio.created_at.desc()).offset((page - 1) * limit).limit(limit).all()
    return PortfolioPage(
        items=[PortfolioOut.model_validate(i) for i in items],
        total=total,
        page=page,
        pages=max(1, math.ceil(total / limit)),
    )


# ── Public: single item ────────────────────────────────────────────────────────
@router.get("/{item_id}", response_model=PortfolioOut)
def get_portfolio_item(item_id: int, db: Session = Depends(get_db)):
    item = db.query(Portfolio).filter(Portfolio.id == item_id).first()
    if not item:
        raise HTTPException(404, "Portfolio item not found")
    return item


# ── Admin: upload single image ─────────────────────────────────────────────────
@router.post("/upload/single", response_model=PortfolioOut, status_code=201)
async def upload_single(
    title:       str        = Form(...),
    tag:         str        = Form("General"),
    description: str        = Form(""),
    is_featured: bool       = Form(False),
    image:       UploadFile = File(...),
    db:          Session    = Depends(get_db),
    _:           str        = Depends(get_current_admin),
):
    url  = await _save_file(image, "image")
    item = Portfolio(
        title=title, tag=tag, description=description or None,
        type=PortfolioType.single, image_url=url, is_featured=is_featured,
    )
    db.add(item); db.commit(); db.refresh(item)
    return item


# ── Admin: upload before/after pair ───────────────────────────────────────────
@router.post("/upload/before-after", response_model=PortfolioOut, status_code=201)
async def upload_before_after(
    title:       str        = Form(...),
    tag:         str        = Form("Before & After"),
    description: str        = Form(""),
    is_featured: bool       = Form(False),
    before:      UploadFile = File(...),
    after:       UploadFile = File(...),
    db:          Session    = Depends(get_db),
    _:           str        = Depends(get_current_admin),
):
    before_url = await _save_file(before, "before image")
    after_url  = await _save_file(after,  "after image")
    item = Portfolio(
        title=title, tag=tag, description=description or None,
        type=PortfolioType.before_after,
        before_url=before_url, after_url=after_url,
        is_featured=is_featured,
    )
    db.add(item); db.commit(); db.refresh(item)
    return item


# ── Admin: list all (no pagination cap) ───────────────────────────────────────
@router.get("/admin/all", response_model=list[PortfolioOut])
def admin_list(
    db: Session = Depends(get_db),
    _:  str     = Depends(get_current_admin),
):
    return db.query(Portfolio).order_by(Portfolio.created_at.desc()).all()


# ── Admin: toggle featured ─────────────────────────────────────────────────────
@router.patch("/{item_id}/featured", response_model=PortfolioOut)
def toggle_featured(
    item_id: int,
    db: Session = Depends(get_db),
    _:  str     = Depends(get_current_admin),
):
    item = db.query(Portfolio).filter(Portfolio.id == item_id).first()
    if not item:
        raise HTTPException(404, "Not found")
    item.is_featured = not item.is_featured
    db.commit(); db.refresh(item)
    return item


# ── Admin: delete ──────────────────────────────────────────────────────────────
@router.delete("/{item_id}", status_code=204)
def delete_portfolio(
    item_id: int,
    db: Session = Depends(get_db),
    _:  str     = Depends(get_current_admin),
):
    item = db.query(Portfolio).filter(Portfolio.id == item_id).first()
    if not item:
        raise HTTPException(404, "Not found")
    _delete_file(item.image_url)
    _delete_file(item.before_url)
    _delete_file(item.after_url)
    db.delete(item); db.commit()
