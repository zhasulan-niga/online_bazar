import psycopg2
from app.core.db import get_connection

def get_by_username(username: str) -> dict | None: 
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT id, password, role
        FROM users
        WHERE username = %s
    """, (username,))
    row = cur.fetchone()
    conn.close()
    if row is None: 
        return None
    return {"id": row[0], "password": row[1], "role": row[2]}

def create(username: str, password_hash: str, role: str, first_name: str, last_name: str) -> bool:
    conn = get_connection()
    cur = conn.cursor()
    try:
        cur.execute("""
            INSERT INTO users (username, password, role, first_name, last_name)
            VALUES (%s, %s, %s, %s, %s)
        """, (username, password_hash, role, first_name, last_name),)
        conn.commit()
        return True
    except psycopg2.errors.UniqueViolation:
        conn.rollback()
        return False
    finally: 
        conn.close()
        