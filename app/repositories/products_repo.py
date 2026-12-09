from app.core.db import get_connection

def get_active_price(product_id: int):
    """Цена активного товара или None, если его нет."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT price FROM products WHERE id = %s AND is_active = TRUE", (product_id,))
    row = cur.fetchone()
    conn.close()
    return row[0] if row else None

def get_by_seller(seller_id: int) -> list[dict]:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
            SELECT id, name, category, price, quantity, unit
            FROM products
            WHERE seller_id = %s AND is_active = TRUE
            ORDER BY id
        """, (seller_id,))
    rows = cur.fetchall()
    conn.close()
    return [
        {"id": r[0], "name": r[1],
         "category": r[2], "price": float(r[3]),
         "quantity": r[4], "unit": r[5]}
        for r in rows
    ]

def create(seller_id: int, name: str, price: float, quantity: int, category: str, unit: str) -> None:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("INSERT INTO products (seller_id, name, price, quantity, category, unit) VALUES (%s, %s, %s, %s, %s, %s)",
                (seller_id, name, price, quantity, category, unit),
        )
    conn.commit()
    conn.close()

def deactivate(product_id: int, seller_id) -> bool:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""UPDATE products
      SET is_active = FALSE 
      WHERE id = %s AND seller_id = %s 
            AND is_active = TRUE""", 
            (product_id, seller_id))
    updated = cur.rowcount
    conn.commit()
    conn.close()
    return updated > 0

def update_price_quantity(product_id: int, seller_id: int, price: float, quantity: int) -> bool:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        UPDATE products 
        SET price =%s, quantity = %s
        WHERE id =%s AND seller_id = %s 
                AND is_active = TRUE
    """, (price, quantity, product_id, seller_id))
    updated = cur.rowcount
    conn.commit()
    conn.close()
    return updated == 0

def get_catalog() -> list[dict]:
    """Все активные товары с местом по цене внутри категории (RANK)."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT products.id, products.name, products.category, products.price, products.unit, users.username, 
                RANK() OVER(PARTITION BY products.category ORDER BY products.price) AS place
        FROM products
        JOIN users ON users.id = products.seller_id
        WHERE products.is_active = TRUE
        ORDER BY products.id
    """)
    rows = cur.fetchall()
    conn.close()
    return [
        {"id": r[0], "name": r[1],
         "category": r[2], "price": float(r[3]),
         "unit": r[4], "username": r[5], "place": r[6]}
        for r in rows
    ]
