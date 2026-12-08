from app.core.db import get_connection
from fastapi import APIRouter, Cookie, HTTPException,Response
from pydantic import BaseModel
import secrets
from app.core.db import get_connection, hash_password
import psycopg2

router = APIRouter()

def get_current_user(token):
    if token == None:
        return None
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT users.id, users.username, users.role
        FROM sessions
        JOIN users ON users.id = sessions.user_id
        WHERE sessions.token = %s AND sessions.expires_at > NOW()
    """, (token,))
    row = cur.fetchone()
    conn.close()
    return row 

@router.get("/api/me")
def api_me(token: str = Cookie(None)):
    user = get_current_user(token)
    if user == None:
        raise HTTPException(status_code=401, detail="Вы не вошли")
    return {"username": user[1], "role":user[2]}

class LoginIn(BaseModel):
    username: str
    password: str

@router.post("/api/login")
def api_login(data: LoginIn, response: Response):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""SELECT id, password, role 
                FROM users 
                WHERE username = %s""",
            (data.username,),)
    row = cur.fetchone()
    if row == None or row[1] != hash_password(data.password):
        conn.close() 
        raise HTTPException(status_code=401, detail="Неверный логин или пароль")    
    token = secrets.token_hex(32)
    cur.execute("""INSERT INTO sessions (token, user_id, expires_at) 
    VALUES (%s, %s, NOW() + INTERVAL '1 hour'
    )""", (token, row[0]))
    conn.commit()
    conn.close()
    response.set_cookie("token", token, max_age=3600)
    return {"message": "Вы вошли", "role": row[2]}

class RegisterIn(BaseModel):
    username: str
    password: str
    role: str
    first_name: str
    last_name: str

@router.post("/api/register")
def api_register(data: RegisterIn):
    if data.role not in ("buyer", "seller"):
        raise HTTPException(status_code=400, detail="Неверная роль")
    conn = get_connection()
    cur = conn.cursor()
    try:
        cur.execute("INSERT INTO users (username, password, role, first_name, last_name) VALUES (%s, %s, %s, %s, %s)",
            (data.username ,hash_password(data.password), data.role, data.first_name, data.last_name),
        )
        conn.commit()
    except psycopg2.errors.UniqueViolation:
        conn.rollback()
        conn.close()
        raise HTTPException(status_code=400, detail="Такой логин уже занят")
    conn.close()
    return {"message": "Регистрация успешнаб теперь войдите"}

@router.post("/api/logout")
def api_logout(response: Response, token: str = Cookie(None)):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM sessions WHERE token = %s", (token,))
    conn.commit()
    conn.close()
    response.delete_cookie("token")
    return {"message": "Вы вышли"}


