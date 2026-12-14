from app.core.constants import REVIEW_MAX_LEN
from app.core.errors import BadRequestError
from app.repositories import reviews_repo

def add_review(user_id: int, text: str) -> None:
    text = text.strip()
    if not text:
        raise BadRequestError("Отзыв не может быть пустым")
    if len(text) > REVIEW_MAX_LEN:
        raise BadRequestError(f"Отзыв не длинее {REVIEW_MAX_LEN} символов")
    reviews_repo.create(user_id, text)

def get_reviews() -> list:
    return reviews_repo.get_all()