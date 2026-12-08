from fastapi import APIRouter, Cookie, HTTPException
from app.core.db import get_connection
from app.core.security import get_current_user

router = APIRouter()

@router.post("/api/order")
def api_make_order(token: str = Cookie(None)):
    user = get_current_user(token)
    if user == None:
        raise HTTPException(status_code=401, detail="Сначала войдите")
    elif user[2] != "buyer":
        raise HTTPException(status_code=403, detail="Покупать могут только покупатели")
    else:
        conn = get_connection()
        cur = conn.cursor()
        cur.execute("""
                SELECT cart_items.product_id, cart_items.quantity,
                COALESCE((SELECT MIN (offers.price)
                    FROM offers
                    WHERE offers.product_id = products.id
                        AND offers.buyer_id = %s
                        AND offers.status = 'accepted'), products.price
                ), products.quantity, products.name
                FROM cart_items
                JOIN products ON products.id = cart_items.product_id
                WHERE cart_items.user_id = %s
            """, (user[0], user[0]))
        rows = cur.fetchall()
    if not rows:
            conn.close()
            raise HTTPException(status_code=400, detail="Корзина пуста")

    for row in rows:
        if row[1] > row[3]:
            conn.close()
            raise HTTPException(status_code=400, detail="Недостаточно товара: " + row[4]
+ " (осталось " + str(row[3]) + ")")
        
    try:
        cur.execute("INSERT INTO orders (buyer_id) VALUES (%s) RETURNING id", (user[0],))
        order_id = cur.fetchone()[0]
        for row in rows:
            cur.execute("""INSERT INTO order_items(order_id, product_id, quantity, price) VALUES (%s, %s, %s, %s)
            """, (order_id, row[0], row[1], row[2]))
            cur.execute("""UPDATE products SET quantity = quantity - %s
            WHERE id = %s""", (row[1], row[0])) 
            cur.execute("""UPDATE offers SET status = 'used'
            WHERE buyer_id = %s AND product_id = %s AND status = 'accepted'""", (user[0], row[0]))
        cur.execute("DELETE FROM cart_items WHERE user_id = %s", (user[0],))
        conn.commit()
    except Exception:
        conn.rollback()
        conn.close()
        raise HTTPException(status_code=500, detail="Ошибка при оформлении заказа")
    conn.close()
    return {"message": "Заказ №" + str(order_id) + " оформлен!"}

@router.get("/api/orders/my")
def api_orders_my(token: str = Cookie(None)):
    user = get_current_user(token)
    if user == None:
        raise HTTPException(status_code=401, detail="Сначала войдите")
    elif user[2] != "buyer":
        raise HTTPException(status_code=403, detail="Покупать могут только покпатели")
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
    """, (user[0],))
    rows = cur.fetchall()
    conn.close()
    result = []
    for row in rows:
        result.append({
            "id": row[0],
            "date": row[1],
            "status": row[2],
            "total": row[3]
        })
    return result
