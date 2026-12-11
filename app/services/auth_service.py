import secrets
from app.core.constants import ROLE_BUYER, ROLE_SELLER
from app.core.errors import BadRequestError, UnauthorizedError
from app.core.security import hash_password 
from app.repositories import sessions_repo, users_repo
from app.schemas.auth import RegisterIn

def login(username: str, password: str) -> dict:
    user = users_repo.get_by_username(username)
    if user is None or user["password"] != hash_password(password):
        raise UnauthorizedError("Неыерный логин и пароль")
    token = secrets.token_hex(32)
    sessions_repo.create(token, user["id"])
    return {"token": token, "role": user["role"]}

def register(data: RegisterIn) -> None:
    if data.role not in (ROLE_BUYER, ROLE_SELLER):
        raise BadRequestError("Неверная роль")
    created = users_repo.create(
        data.username, hash_password(data.password),
        data.role, data.first_name, data.last_name,
    )
    if not created:
        raise BadRequestError("Такой логин уже занять")

def logout(token: str|None) -> None:
    if token is not None:
        sessions_repo.delete(token)