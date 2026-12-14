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
        SELECT users.username, users.role, 
            reviews.text, reviews.created_at
        FROM reviews
        JOIN users on users.id = reviews.user_id
        ORDER BY reviews.created_at DESC
    """)
    rows = cur.fetchall()
    conn.close()
    return [
        {"username": r[0], "role": r[1], 
         "text": r[2], "date": str(r[3].date())}
        for r in rows
    ]
