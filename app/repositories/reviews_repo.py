from app.core.db import get_connection

def create(user_id: int, text: str) -> None:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("INSERT INTO reviews (user_id, text) VALUES (%s, %s)",
                (user_id, text),)
    conn.commit()
    conn.close()

def get_all() -> list:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT reviews.id, users.username, users.role,
            reviews.text, reviews.created_at
        FROM reviews
        JOIN users ON users.id = reviews.user_id
        ORDER BY reviews.created_at DESC
    """)
    rows = cur.fetchall()
    conn.close()
    return [
        {"id": r[0], "username": r[1], "role": r[2],
         "text": r[3], "date": str(r[4].date())}
        for r in rows
    ]

def get_author(review_id: int):
    """id автора отзыва или None, если отзыва нет."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT user_id FROM reviews WHERE id = %s", (review_id,))
    row = cur.fetchone()
    conn.close()
    return row[0] if row else None

def delete(review_id: int) -> None:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM reviews WHERE id = %s", (review_id,))
    conn.commit()
    conn.close()
