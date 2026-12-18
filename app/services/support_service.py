from app.core.constants import SUPPORT_MESSAGE_MAX_LEN, SUPPORT_SUBJECT_MAX_LEN
from app.core.errors import BadRequestError, NotFoundError
from app.repositories import support_repo


def create_request(user_id: int, subject: str, message: str) -> None:
    subject = subject.strip()
    message = message.strip()
    if not subject or not message:
        raise BadRequestError("Заполните тему и текст обращения")
    if len(subject) > SUPPORT_SUBJECT_MAX_LEN:
        raise BadRequestError(f"Тема не длиннее {SUPPORT_SUBJECT_MAX_LEN} символов")
    if len(message) > SUPPORT_MESSAGE_MAX_LEN:
        raise BadRequestError(f"Текст не длиннее {SUPPORT_MESSAGE_MAX_LEN} символов")
    support_repo.create(user_id, subject, message)


def get_my_requests(user_id: int) -> list:
    return support_repo.get_by_user(user_id)


def get_all_requests() -> list:
    return support_repo.get_all()


def answer_request(request_id: int, text: str) -> None:
    text = text.strip()
    if not text:
        raise BadRequestError("Ответ не может быть пустым")
    if len(text) > SUPPORT_MESSAGE_MAX_LEN:
        raise BadRequestError(f"Ответ не длиннее {SUPPORT_MESSAGE_MAX_LEN} символов")
    if not support_repo.answer(request_id, text):
        raise NotFoundError("Обращение не найдено")


def close_request(request_id: int) -> None:
    if not support_repo.close(request_id):
        raise NotFoundError("Обращение не найдено")
