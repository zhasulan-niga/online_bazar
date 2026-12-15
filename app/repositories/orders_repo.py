from app.core.db import get_connection
from app.core.constants import OFFER_ACCEPTED, OFFER_USED

def get_by_seller(seller_id: int) -> list[dict]:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT orders.id, orders.created_at, users.username,
                products.name, order_items.quantity, products.unit, 
                order_items.price, order_items.id, order_items.status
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
         "price": float(r[6]), "item_id": r[7],
         "status": r[8]
         }
        for r in rows
    ]

def get_cart_for_order(buyer_id: int) -> list[dict]:
    """Корзина покупателя с ценой (из принятого предложения или обычной) и остатком."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT cart_items.product_id, cart_items.quantity,
               COALESCE(
                   (SELECT MIN(offers.price) FROM offers
                    WHERE offers.product_id = products.id
                      AND offers.buyer_id = %s AND offers.status = %s),
                   products.price
               ),
               products.quantity, products.name
        FROM cart_items
        JOIN products ON products.id = cart_items.product_id
        WHERE cart_items.user_id = %s
    """, (buyer_id, OFFER_ACCEPTED, buyer_id))
    rows = cur.fetchall()
    conn.close()
    return [
        {"product_id": r[0], "quantity": r[1], "price": r[2], "stock": r[3], "name": r[4]}
        for r in rows
    ]


def create_from_cart(buyer_id: int, items: list[dict]) -> int:
    """Транзакция: заказ + позиции + склад + скидки used + очистка корзины. Вернёт id заказа."""
    conn = get_connection()
    cur = conn.cursor()
    try:
        cur.execute("INSERT INTO orders (buyer_id) VALUES (%s) RETURNING id", (buyer_id,))
        order_id = cur.fetchone()[0]
        for item in items:
            cur.execute(
                "INSERT INTO order_items (order_id, product_id, quantity, price) "
                "VALUES (%s, %s, %s, %s)",
                (order_id, item["product_id"], item["quantity"], item["price"]),
            )
            cur.execute(
                "UPDATE products SET quantity = quantity - %s WHERE id = %s",
                (item["quantity"], item["product_id"]),
            )
            cur.execute(
                "UPDATE offers SET status = %s "
                "WHERE buyer_id = %s AND product_id = %s AND status = %s",
                (OFFER_USED, buyer_id, item["product_id"], OFFER_ACCEPTED),
            )
        cur.execute("DELETE FROM cart_items WHERE user_id = %s", (buyer_id,))
        conn.commit()
        return order_id
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def get_by_buyer(buyer_id: int) -> list[dict]:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT orders.id, orders.created_at, products.name,
        order_items.quantity, products.unit, order_items.price,
        order_items.id, order_items.status
        FROM order_items
        JOIN orders ON orders.id = order_items.order_id
        JOIN products ON products.id = order_items.product_id
        WHERE orders.buyer_id = %s
        ORDER BY orders.created_at DESC
    """, (buyer_id,))
    rows = cur.fetchall()
    conn.close()
    return [
        {"order_id": r[0], "date": r[1], 
         "name": r[2], "quantity": r[3],
         "unit": r[4], "price": float(r[5]),
         "item_id": r[6], "status": r[7]}
        for r in rows
    ]
def get_item(item_id: int) -> dict | None:
    """Позиций заказа: её статус, продавец и покпатель (для проверки прав). """
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT order_items.status, products.seller_id,
            orders.buyer_id
        FROM order_items
        JOIN products ON products.id = order_items.product_id
        JOIN orders ON orders.id = order_items.order_id
        WHERE order_items.id = %s 
    """, (item_id,))
    row = cur.fetchone()
    conn.close()
    if row is None:
        return None
    return {"status": row[0], "seller_id": row[1], "buyer_id": row[2]}

def set_item_status(item_id: int, status: str) -> None:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        UPDATE order_items 
        SET status = %s
        WHERE id = %s 
    """, (status, item_id),)
    conn.commit()
    conn.close()

def count_orders(buyer_id: int) -> int:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT COUNT(*) FROM orders WHERE buyer_id = %s", (buyer_id,))
    count = cur.fetchone()[0]
    conn.close()
    return count