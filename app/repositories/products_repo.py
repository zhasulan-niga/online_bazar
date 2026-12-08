from app.core.db import get_connection

def get_active_price(product_id: int):
    """Цена активного товара или None, если его нет."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT price FROM products WHERE id = %s AND is_active = TRUE", (product_id,))
    row = cur.fetchone()
    conn.close()
    return row[0] if row else None
