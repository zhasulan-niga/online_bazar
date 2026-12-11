from fastapi import APIRouter, Cookie, Depends, Response
from app.core.constants import SESSION_SECONDS
from app.core.security import require_user
from app.schemas.auth import LoginIn, RegisterIn
from app.services import auth_service

router = APIRouter()


@router.get("/api/me")
def api_me(user=Depends(require_user)):
    return {"username": user[1], "role": user[2]}


@router.post("/api/login")
def api_login(data: LoginIn, response: Response):
    result = auth_service.login(data.username, data.password)
    response.set_cookie("token", result["token"], max_age=SESSION_SECONDS)
    return {"message": "Вы вошли", "role": result["role"]}


@router.post("/api/register")
def api_register(data: RegisterIn):
    auth_service.register(data)
    return {"message": "Регистрация успешна, теперь войдите"}


@router.post("/api/logout")
def api_logout(response: Response, token: str = Cookie(None)):
    auth_service.logout(token)
    response.delete_cookie("token")
    return {"message": "Вы вышли"}