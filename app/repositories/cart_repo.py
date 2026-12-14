from app.core.db import get_connection

def get_items(user_id: int) -> list[dict]:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
            SELECT products.id, products.name, products.price, cart_items.quantity, products.unit
            FROM cart_items
            JOIN products ON products.id = cart_items.product_id
            WHERE cart_items.user_id = %s
            ORDER BY products.name
        """, (user_id,))
    rows = cur.fetchall()
    conn.close()
    return [
        {"id": r[0], "name": r[1], 
         "price": float(r[2]),
         "quantity": r[3], "unit": r[4]}
        for r in rows
    ]

def add_item(user_id: int, product_id: int) -> None:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""INSERT INTO cart_items (user_id, product_id, quantity) VALUES (%s, %s, 1)
        ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = cart_items.quantity + 1""", (user_id, product_id))
    conn.commit()
    conn.close()

def set_quantity(user_id: int, product_id: int, quantity: int) -> bool:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        UPDATE cart_items
        SET quantity = %s
        WHERE user_id = %s
            AND product_id = %s
    """, (quantity, user_id, product_id))
    updated = cur.rowcount
    conn.commit()
    conn.close()
    return updated > 0

def remove_item(user_id: int, product_id: int) -> bool:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        DELETE FROM cart_items 
        WHERE user_id = %s
            AND product_id = %s
    """, (user_id, product_id))
    deleted = cur.rowcount
    conn.commit()
    conn.close()
    return deleted > 0 

