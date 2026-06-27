"""routers/reviews.py — public review submission + admin moderation"""
from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field, field_validator
from sqlalchemy.orm import Session

from database import Review, get_db
from services.auth import get_current_admin

router = APIRouter(prefix="/api/reviews", tags=["reviews"])


# ── Schemas (inline to keep diff minimal) ─────────────────────────────────────
class ReviewCreate(BaseModel):
    name:    str
    email:   Optional[str] = None
    service: Optional[str] = None
    rating:  int = Field(5, ge=1, le=5)
    text:    str

    @field_validator("text")
    @classmethod
    def text_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Review text cannot be empty")
        return v.strip()

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Name cannot be empty")
        return v.strip()


class ReviewOut(BaseModel):
    id:          int
    name:        str
    email:       Optional[str]
    service:     Optional[str]
    rating:      int
    text:        str
    is_approved: bool
    created_at:  str

    model_config = {"from_attributes": True}

    @classmethod
    def from_orm_fmt(cls, r: Review) -> "ReviewOut":
        return cls(
            id=r.id, name=r.name, email=r.email, service=r.service,
            rating=r.rating, text=r.text, is_approved=r.is_approved,
            created_at=r.created_at.strftime("%B %Y"),
        )


# ── Public: submit review ──────────────────────────────────────────────────────
@router.post("", status_code=201)
def submit_review(payload: ReviewCreate, db: Session = Depends(get_db)):
    review = Review(
        name=payload.name, email=payload.email, service=payload.service,
        rating=payload.rating, text=payload.text, is_approved=False,
    )
    db.add(review); db.commit()
    return {"message": "Thank you! Your review has been submitted and is pending approval."}


# ── Public: list approved reviews ─────────────────────────────────────────────
@router.get("", response_model=List[ReviewOut])
def list_reviews(
    limit: int = Query(20, le=50),
    db: Session = Depends(get_db),
):
    reviews = (
        db.query(Review)
        .filter(Review.is_approved == True)
        .order_by(Review.created_at.desc())
        .limit(limit)
        .all()
    )
    return [ReviewOut.from_orm_fmt(r) for r in reviews]


# ── Admin: list all reviews (approved + pending) ───────────────────────────────
@router.get("/admin/all", response_model=List[ReviewOut])
def admin_list_reviews(
    db: Session = Depends(get_db),
    _:  str     = Depends(get_current_admin),
):
    reviews = db.query(Review).order_by(Review.created_at.desc()).all()
    return [ReviewOut.from_orm_fmt(r) for r in reviews]


# ── Admin: approve review ──────────────────────────────────────────────────────
@router.patch("/{review_id}/approve", response_model=ReviewOut)
def approve_review(
    review_id: int,
    db: Session = Depends(get_db),
    _:  str     = Depends(get_current_admin),
):
    r = db.query(Review).filter(Review.id == review_id).first()
    if not r:
        raise HTTPException(404, "Review not found")
    r.is_approved = not r.is_approved
    db.commit(); db.refresh(r)
    return ReviewOut.from_orm_fmt(r)


# ── Admin: delete review ───────────────────────────────────────────────────────
@router.delete("/{review_id}", status_code=204)
def delete_review(
    review_id: int,
    db: Session = Depends(get_db),
    _:  str     = Depends(get_current_admin),
):
    r = db.query(Review).filter(Review.id == review_id).first()
    if not r:
        raise HTTPException(404, "Review not found")
    db.delete(r); db.commit()
