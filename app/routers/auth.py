import secrets
import psycopg2
from fastapi import APIRouter, Cookie, Depends, HTTPException, Response
from pydantic import BaseModel
from app.core.db import get_connection
from app.core.security import hash_password, require_user

router = APIRouter()


class LoginIn(BaseModel):
    username: str
    password: str


class RegisterIn(BaseModel):
    username: str
    password: str
    role: str
    first_name: str
    last_name: str


@router.get("/api/me")
def api_me(user=Depends(require_user)):
    return {"username": user[1], "role": user[2]}


@router.post("/api/login")
def api_login(data: LoginIn, response: Response):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        "SELECT id, password, role FROM users WHERE username = %s",
        (data.username,),
    )
    row = cur.fetchone()
    if row is None or row[1] != hash_password(data.password):
        conn.close()
        raise HTTPException(status_code=401, detail="Неверный логин или пароль")

    token = secrets.token_hex(32)
    cur.execute(
        "INSERT INTO sessions (token, user_id, expires_at) "
        "VALUES (%s, %s, NOW() + INTERVAL '1 hour')",
        (token, row[0]),
    )
    conn.commit()
    conn.close()
    response.set_cookie("token", token, max_age=3600)
    return {"message": "Вы вошли", "role": row[2]}


@router.post("/api/register")
def api_register(data: RegisterIn):
    if data.role not in ("buyer", "seller"):
        raise HTTPException(status_code=400, detail="Неверная роль")
    conn = get_connection()
    cur = conn.cursor()
    try:
        cur.execute(
            "INSERT INTO users (username, password, role, first_name, last_name) "
            "VALUES (%s, %s, %s, %s, %s)",
            (data.username, hash_password(data.password), data.role,
             data.first_name, data.last_name),
        )
        conn.commit()
    except psycopg2.errors.UniqueViolation:
        conn.rollback()
        conn.close()
        raise HTTPException(status_code=400, detail="Такой логин уже занят")
    conn.close()
    return {"message": "Регистрация успешна, теперь войдите"}


@router.post("/api/logout")
def api_logout(response: Response, token: str = Cookie(None)):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM sessions WHERE token = %s", (token,))
    conn.commit()
    conn.close()
    response.delete_cookie("token")
    return {"message": "Вы вышли"}