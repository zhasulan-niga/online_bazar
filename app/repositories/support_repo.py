from app.core.constants import SUPPORT_ANSWERED, SUPPORT_CLOSED
from app.core.db import get_connection

def create(user_id: int, subject: str, message: str) -> None:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        "INSERT INTO support_requests (user_id, subject, message) VALUES (%s, %s, %s)",
        (user_id, subject, message),
    )
    conn.commit()
    conn.close()

def get_by_user(user_id: int) -> list:
    """Обращения одного пользователя — для его страницы «Поддержка»."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT id, subject, message, status, answer, created_at
        FROM support_requests
        WHERE user_id = %s
        ORDER BY created_at DESC
    """, (user_id,))
    rows = cur.fetchall()
    conn.close()
    return [
        {"id": r[0], "subject": r[1], "message": r[2], "status": r[3],
         "answer": r[4], "date": str(r[5].date())}
        for r in rows
    ]

def get_all() -> list:
    """Все обращения — для менеджера, вместе с именем и ролью автора."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT support_requests.id, users.username, users.role,
               support_requests.subject, support_requests.message,
               support_requests.status, support_requests.answer,
               support_requests.created_at
        FROM support_requests
        JOIN users ON users.id = support_requests.user_id
        ORDER BY support_requests.created_at DESC
    """)
    rows = cur.fetchall()
    conn.close()
    return [
        {"id": r[0], "username": r[1], "role": r[2], "subject": r[3],
         "message": r[4], "status": r[5], "answer": r[6], "date": str(r[7].date())}
        for r in rows
    ]

def answer(request_id: int, text: str) -> bool:
    """Менеджер отвечает. True — если обращение нашлось."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        UPDATE support_requests
        SET answer = %s, status = %s, answered_at = NOW()
        WHERE id = %s
    """, (text, SUPPORT_ANSWERED, request_id))
    updated = cur.rowcount
    conn.commit()
    conn.close()
    return updated > 0

def close(request_id: int) -> bool:
    """Менеджер закрывает обращение. True — если обращение нашлось."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("UPDATE support_requests SET status = %s WHERE id = %s", (SUPPORT_CLOSED, request_id))
    updated = cur.rowcount
    conn.commit()
    conn.close()
    return updated > 0
