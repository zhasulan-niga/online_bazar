from app.core.db import get_connection

def get_by_seller(seller_id: int) -> list[dict]:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT orders.id, orders.created_at, users.username,
                products.name, order_items.quantity, products.unit, order_items.price
        FROM order_items
        JOIN orders ON orders.id = order_items.order_id
        JOIN products ON products.id = order_items.product_id
        JOIN users ON users.id = orders.buyer_id
        WHERE products.seller_id = %s
        ORDER BY orders.created_at DESC
    """, (seller_id,))
    rows = cur.fetchall()
    conn.close()
    return [
        {"order_id": r[0], "date": r[1],
         "buyer": r[2], "name": r[3],
         "quantity": r[4], "unit": r[5],
         "price": float(r[6])}
        for r in rows
    ]

