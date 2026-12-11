from app.core.constants import SESSION_SECONDS
from app.core.db import get_connection

def create(token: str, user_id: int) -> None:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        INSERT INTO sessions (token, user_id, expires_at)
        VALUES (%s, %s, NOW() + %s * INTERVAL '1 second')     
        """, (token, user_id, SESSION_SECONDS))
    conn.commit()
    conn.close()

def delete(token: str) -> None:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        DELETE FROM sessions
        WHERE token = %s
    """, (token,))
    conn.commit()
    conn.close()

