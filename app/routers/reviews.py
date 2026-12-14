from fastapi import APIRouter, Depends
from app.core.security import require_user
from app.schemas.review import ReviewIn 
from app.services import review_service

router = APIRouter()

@router.get("/api/reviews")
def get_reviews():
    return review_service.get_reviews()

@router.post("/api/reviews")
def add_reviews(item: ReviewIn, user=Depends(require_user)):
    review_service.add_review(user[0], item.text)
    return {"message": "Спасибо за отзыв"}