from app.core.db import get_connection

def get_stats() -> dict:
    """Цифры для панели менеджера."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT
            (SELECT COUNT(*) FROM users WHERE role = 'buyer'),
            (SELECT COUNT(*) FROM users WHERE role = 'seller'),
            (SELECT COUNT(*) FROM orders),
            (SELECT COALESCE(SUM(price * quantity), 0) FROM order_items),
            (SELECT COUNT(*) FROM products WHERE is_active = TRUE),
            (SELECT COUNT(*) FROM reviews)
    """)
    r = cur.fetchone()
    conn.close()
    return {"buyers": r[0], "sellers": r[1], "orders": r[2],
            "revenue": float(r[3]), "products": r[4], "reviews": r[5]}

def get_all_orders() -> list[dict]:
    """Все позиции всех заказов: кто купил, у кого, статус."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT orders.id, orders.created_at, buyers.username, sellers.username,
               products.name, order_items.quantity, products.unit,
               order_items.price, order_items.id, order_items.status
        FROM order_items
        JOIN orders ON orders.id = order_items.order_id
        JOIN products ON products.id = order_items.product_id
        JOIN users AS buyers ON buyers.id = orders.buyer_id
        JOIN users AS sellers ON sellers.id = products.seller_id
        ORDER BY orders.created_at DESC, order_items.id
    """)
    rows = cur.fetchall()
    conn.close()
    return [
        {"order_id": r[0], "date": r[1], "buyer": r[2], "seller": r[3],
         "name": r[4], "quantity": r[5], "unit": r[6],
         "price": float(r[7]), "item_id": r[8], "status": r[9]}
        for r in rows
    ]

def get_all_products() -> list[dict]:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT products.id, products.name, products.category, products.price,
               products.quantity, products.unit, users.username
        FROM products
        JOIN users ON users.id = products.seller_id
        WHERE products.is_active = TRUE
        ORDER BY products.category, products.name
    """)
    rows = cur.fetchall()
    conn.close()
    return [
        {"id": r[0], "name": r[1], "category": r[2], "price": float(r[3]),
         "quantity": r[4], "unit": r[5], "seller": r[6]}
        for r in rows
    ]

def hide_product(product_id: int) -> bool:
    """Снять товар с витрины (как удаление у продавца, но для любого товара)."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("UPDATE products SET is_active = FALSE WHERE id = %s AND is_active = TRUE",
                (product_id,))
    updated = cur.rowcount
    conn.commit()
    conn.close()
    return updated > 0


def get_all_users() -> list[dict]:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT users.id, users.username, users.role, users.first_name, users.last_name,
               (SELECT COUNT(*) FROM orders WHERE orders.buyer_id = users.id),
               (SELECT COUNT(*) FROM products
                WHERE products.seller_id = users.id AND products.is_active = TRUE)
        FROM users
        ORDER BY users.role, users.username
    """)
    rows = cur.fetchall()
    conn.close()
    return [
        {"id": r[0], "username": r[1], "role": r[2], "first_name": r[3],
         "last_name": r[4], "orders": r[5], "products": r[6]}
        for r in rows
    ]
