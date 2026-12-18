from app.core.constants import REVIEW_MAX_LEN, ROLE_MANAGER
from app.core.errors import BadRequestError, ForbiddenError, NotFoundError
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

def delete_review(review_id: int, user_id: int, role: str) -> None:
    """Удалить отзыв может только его автор или менеджер."""
    author_id = reviews_repo.get_author(review_id)
    if author_id is None:
        raise NotFoundError("Отзыв не найден")
    if author_id != user_id and role != ROLE_MANAGER:
        raise ForbiddenError("Можно удалить только свой отзыв")
    reviews_repo.delete(review_id)
