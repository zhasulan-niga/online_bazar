from app.core.constants import OFFER_PENDING
from app.core.db import get_connection

def create(product_id: int, buyer_id: int, price: float) -> None:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("INSERT INTO offers (product_id, buyer_id, price) VALUES (%s, %s, %s)", (product_id, buyer_id, price))
    conn.commit()
    conn.close()

def get_by_seller(seller_id: int) -> list[dict]:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT offers.id, products.name, users.username,
            products.price, offers.price, offers.status, products.unit
        FROM offers
        JOIN products ON products.id = offers.product_id
        JOIN users ON users.id = offers.buyer_id
        WHERE products.seller_id = %s
        ORDER BY offers.created_at DESC  
    """, (seller_id,))
    rows = cur.fetchall()
    conn.close()
    return [
        {"id": r[0], "name": r[1], "buyer": r[2], 
         "old_price": float(r[3]), "offer_price": float(r[4]),
         "status": r[5], "unit": r[6]}
        for r in rows
    ]

def set_status(offer_id: int, seller_id: int, status: str) -> bool:
    """Меняет статус ожидающего предложения. True, если что-то обновилось"""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        UPDATE offers 
        SET status = %s
        WHERE id = %s AND status = %s
            AND product_id IN (
            SELECT id
            FROM products
            WHERE seller_id = %s) 
    """, (status, offer_id, OFFER_PENDING, seller_id))
    updated = cur.rowcount
    conn.commit()
    conn.close()
    return updated > 0

def get_by_buyer(buyer_id: int) -> list[dict]:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT offers.id, products.name, products.price,
            offers.price, offers.status 
        FROM offers
        JOIN products ON products.id = offers.product_id
        WHERE offers.buyer_id = %s\
        ORDER BY offers.created_at DESC
    """, (buyer_id,))
    rows = cur.fetchall()
    conn.close()
    return [
        {"id": r[0], "name": r[1], 
         "old_price": float(r[2]), "offer_price": float(r[3]),
         "status": r[4]}
        for r in rows
    ]
