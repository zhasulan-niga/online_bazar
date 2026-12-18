from fastapi import APIRouter, Depends
from app.core.constants import ROLE_MANAGER
from app.core.security import require_role, require_user
from app.schemas.support import AnswerIn, SupportIn
from app.services import support_service

router = APIRouter()
manager_only = require_role(ROLE_MANAGER)


# ---- покупатели и продавцы ----

@router.post("/api/support")
def create_request(item: SupportIn, user=Depends(require_user)):
    support_service.create_request(user[0], item.subject, item.message)
    return {"message": "Обращение отправлено менеджеру"}


@router.get("/api/support/my")
def my_requests(user=Depends(require_user)):
    return support_service.get_my_requests(user[0])


# ---- менеджер ----

@router.get("/api/manager/support")
def all_requests(user=Depends(manager_only)):
    return support_service.get_all_requests()


@router.put("/api/manager/support/{request_id}/answer")
def answer_request(request_id: int, item: AnswerIn, user=Depends(manager_only)):
    support_service.answer_request(request_id, item.text)
    return {"message": "Ответ отправлен"}


@router.put("/api/manager/support/{request_id}/close")
def close_request(request_id: int, user=Depends(manager_only)):
    support_service.close_request(request_id)
    return {"message": "Обращение закрыто"}
