from fastapi import APIRouter, Cookie, HTTPException
from pydantic import BaseModel
from app.core.db import get_connection
from app.routers.auth import get_current_user

router = APIRouter()

class OfferIn(BaseModel):
    product_id: int
    price: float

@router.post("/api/offers")
def api_offers(item: OfferIn, token: str = Cookie(None)):
    user = get_current_user(token)
    if user == None:
        raise HTTPException(status_code=401, detail="Сначала войдите")
    elif user[2] != "buyer":
        raise HTTPException(status_code=403, detail="Покупать могут только покупатели")
    elif item.price <= 0:
        raise HTTPException(status_code=400, detail="Цена должна быть больше 0")

    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT price FROM products WHERE id = %s AND is_active = TRUE", (item.product_id,))
    row = cur.fetchone()
    if row == None:
        conn.close()
        raise HTTPException(status_code=404, detail="Товар не найден")
    elif item.price >= row[0]:
        conn.close()
        raise HTTPException(status_code=400, detail="Предложите цену ниже текущей")

    cur.execute("INSERT INTO offers (product_id, buyer_id, price) VALUES (%s, %s, %s)", (item.product_id, user[0], item.price))
    conn.commit()
    conn.close()
    return {"message": "Предложение отправлено продавцу"}

@router.get("/api/seller/offers")
def api_seller_offers(token: str = Cookie(None)):
    user = get_current_user(token)
    if user == None:
        raise HTTPException(status_code=401, detail="Сначала войдите")
    elif user[2] != "seller":
        raise HTTPException(status_code=403, detail="Вы не являетесь продавцом")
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
    """, (user[0],))
    rows = cur.fetchall()
    conn.close()
    result = []
    for row in rows:
        result.append({
            "id": row[0],
            "name": row[1],
            "buyer": row[2],
            "old_price": float(row[3]),
            "offer_price": float(row[4]),
            "status": row[5],
            "unit": row[6]
        })
    return result

class OfferAnswer(BaseModel):
    status: str

@router.put("/api/seller/offers/{offer_id}")
def api_answer_offer(offer_id: int, item: OfferAnswer, token: str = Cookie(None)):
    user = get_current_user(token)
    if user == None:
        raise HTTPException(status_code=401, detail="Сначала войдите")
    elif user[2] != "seller":
        raise HTTPException(status_code=403, detail="Вы не являетесь продавцом")
    elif item.status not in ("accepted", "rejected"):
        raise HTTPException(status_code=400, detail="Статус accepted или rejected")
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        UPDATE offers 
        SET status = %s
        WHERE id = %s AND status = 'pending' 
            AND product_id IN 
            (SELECT id
            FROM products
            WHERE seller_id = %s)
    """, (item.status, offer_id, user[0]))
    updated = cur.rowcount
    conn.commit()
    conn.close()
    if updated == 0:
        raise HTTPException(status_code=404, detail="Предложение не найдено")
    return {"message": "Ответ сохранен"}

@router.get("/api/offers/my")
def api_my_offers(token: str = Cookie(None)):
    user = get_current_user(token)
    if user == None:
        raise HTTPException(status_code=401, detail="Сначала войдите")
    elif user[2] != "buyer":
        raise HTTPException(status_code=403, detail="Покупать могут только покупатели")
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT offers.id, products.name, products.price, 
        offers.price, offers.status
        FROM offers
        JOIN products ON products.id = offers.product_id
        WHERE offers.buyer_id = %s
        ORDER BY offers.created_at DESC
    """, (user[0],))
    rows = cur.fetchall()
    conn.close()
    result = []
    for row in rows:
        result.append({
            "id": row[0],
            "name": row[1],
            "old_price": float(row[2]),
            "offer_price": float(row[3]),
            "status": row[4]
        })
    return result