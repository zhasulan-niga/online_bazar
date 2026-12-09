from app.core.db import get_connection
from app.core.constants import OFFER_ACCEPTED, OFFER_USED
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
        SELECT orders.id, orders.created_at, orders.status,
               SUM(order_items.quantity * order_items.price)
        FROM orders
        JOIN order_items ON order_items.order_id = orders.id
        WHERE orders.buyer_id = %s
        GROUP BY orders.id
        ORDER BY orders.created_at DESC
    """, (buyer_id,))
    rows = cur.fetchall()
    conn.close()
    return [
        {"id": r[0], "date": r[1], "status": r[2], "total": float(r[3])}
        for r in rows
    ]