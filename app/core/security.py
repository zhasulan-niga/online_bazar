import hashlib
from fastapi import Cookie, Depends, HTTPException
from app.core.db import get_connection

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def get_current_user(token: str | None = Cookie(None)):
    """Вернуть (id, username, role) по токену или None, если не вошёл."""
    if token is None:
        return None
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT users.id, users.username, users.role
        FROM sessions
        JOIN users ON users.id = sessions.user_id
        WHERE sessions.token = %s AND sessions.expires_at > NOW()
    """, (token,))
    user = cur.fetchone()
    conn.close()
    return user

def require_user(user=Depends(get_current_user)):
    """Пускает только вошедших, иначе 401."""
    if user is None:
        raise HTTPException(status_code=401, detail="Сначала войдите")
    return user

def require_role(role: str):
    """Пускает только пользователей с нужной ролью, иначе 403."""
    def checker(user=Depends(require_user)):
        if user[2] != role:
            raise HTTPException(status_code=403, detail="Нет доступа для этой роли")
        return user
    return checker