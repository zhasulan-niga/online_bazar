import re
import secrets
from app.core.constants import (
    PASSWORD_MAX_LEN, PASSWORD_MIN_LEN, PASSWORD_PATTERN,
    ROLE_BUYER, ROLE_SELLER, USERNAME_MAX_LEN, USERNAME_MIN_LEN, USERNAME_PATTERN)
from app.core.errors import BadRequestError, UnauthorizedError
from app.core.security import hash_password 
from app.repositories import sessions_repo, users_repo
from app.schemas.auth import RegisterIn

def _check_username(username:str) -> None:
    if not USERNAME_MIN_LEN <= len(username) <= USERNAME_MAX_LEN:
        raise BadRequestError(f"Логин должен быть от {USERNAME_MIN_LEN} до {USERNAME_MAX_LEN} символов")
    if not re.fullmatch(USERNAME_PATTERN, username):
        raise BadRequestError("В логине можно только латинские буквы, цифры и _")

def _check_password(password: str) -> None:
    if not PASSWORD_MIN_LEN <= len(password) <= PASSWORD_MAX_LEN:
        raise BadRequestError(f"Пароль должен быть от {PASSWORD_MIN_LEN} до {PASSWORD_MAX_LEN} символов")
    if not re.fullmatch(PASSWORD_PATTERN, password):
        raise BadRequestError("В пароле можно только латинские буквы, цифры и !@#$%^&*_-")
    if not re.search(r"[A-Za-z]", password) or not re.search(r"\d", password):
        raise BadRequestError("В пароле должна быть хотя бы одна буква и одна цифра")

def login(username: str, password: str) -> dict:
    user = users_repo.get_by_username(username)
    if user is None or user["password"] != hash_password(password):
        raise UnauthorizedError("Неыерный логин и пароль")
    token = secrets.token_hex(32)
    sessions_repo.create(token, user["id"])
    return {"token": token, "role": user["role"]}

def register(data: RegisterIn) -> None:
    _check_username(data.username)
    _check_password(data.password)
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