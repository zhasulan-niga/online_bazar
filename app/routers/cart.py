from fastapi import APIRouter, Cookie, HTTPException
from pydantic import BaseModel
from app.core.db import get_connection
from app.core.security import get_current_user

router = APIRouter()


class CartItemIn(BaseModel):
    product_id: int          

@router.get("/api/cart")
def api_cart(token: str = Cookie(None)):
    user = get_current_user(token)
    if user == None:
        raise HTTPException(status_code=401, detail="Сначала войдите")
    elif user[2] != "buyer":
        raise HTTPException(status_code=403, detail="Покупать могут только покупатели")
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
            SELECT products.name, products.price, cart_items.quantity, products.unit
            FROM cart_items
            JOIN products ON products.id = cart_items.product_id
            WHERE cart_items.user_id = %s
        """, (user[0],))
    rows = cur.fetchall()
    conn.close()
    items = []
    total = 0
    for row in rows:
        items.append({
            "name": row[0],
            "price": row[1],
            "quantity": row[2],
            "unit": row[3]
        })
        total = total + row[1] * row[2]
    return {"items": items, "total": total}

@router.post("/api/cart/add")
def api_add_to_cart(item: CartItemIn, token: str = Cookie(None)):
    user = get_current_user(token)

    if user == None:
        raise HTTPException(status_code=401, detail="Сначала войдите")
    elif user[2] != "buyer":
        raise HTTPException(status_code=403, detail="Покупать могут только покупатели")
    
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""INSERT INTO cart_items (user_id, product_id, quantity) VALUES (%s, %s, 1)
    ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = cart_items.quantity + 1""", (user[0], item.product_id))
    conn.commit()
    conn.close()

    return {"message": "Товар добавлен в корзину"}