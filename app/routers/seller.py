from fastapi import APIRouter, Cookie, HTTPException
from pydantic import BaseModel
from app.core.db import get_connection
from app.core.security import get_current_user

router = APIRouter()

@router.get("/api/seller/products")
def api_seller_products(token: str=Cookie(None)):
    user = get_current_user(token)
    if user == None:
        raise HTTPException(status_code=401, detail="Сначала войдите")
    elif user[2]!="seller":
        raise HTTPException(status_code=403, detail="Только для продавцов")
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
            SELECT id, name, category, price, quantity, unit
            FROM products
            WHERE seller_id = %s AND is_active = TRUE
            ORDER BY id
        """, (user[0],))
    rows = cur.fetchall()
    conn.close()
    result = []
    for row in rows:
        result.append({"id": row[0], "name": row[1], "category": row[2], "price": row[3], "quantity": row[4], "unit": row[5]})
    return result 

class ProductIn(BaseModel):
    name: str
    price: float
    quantity: int
    category: str
    unit: str

@router.post("/api/seller/add")
def api_seller_add(item: ProductIn, token: str = Cookie(None)):
    user = get_current_user(token)
    if user == None:
        raise HTTPException(status_code=401, detail="Вы не вошли")
    elif user[2] != "seller":
        raise HTTPException(status_code=403, detail="Вы не являетесь продавцом")
    elif item.price <= 0:
        raise HTTPException(status_code=400, detail="Цена должна быть больше 0")
    elif item.quantity < 0:
        raise HTTPException(status_code=400, detail="Количество не может быть отрицательным")
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("INSERT INTO products (seller_id, name, price, quantity, category, unit) VALUES (%s, %s, %s, %s, %s, %s)",
                (user[0], item.name, item.price, item.quantity, item.category, item.unit),
        )
    conn.commit()
    conn.close()
    return {"message": "Товар добавлен"}

@router.delete("/api/seller/products/{product_id}")
def api_seller_delete(product_id: int, token: str = Cookie(None)):
    user = get_current_user(token)
    if user == None:
        raise HTTPException(status_code=401, detail="Сначала войдите")
    elif user[2] != "seller":
        raise HTTPException(status_code=403, detail="Вы не являетесь продавцом")
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("UPDATE products SET is_active = FALSE WHERE id = %s AND seller_id = %s AND is_active = TRUE", (product_id, user[0]))
    deleted = cur.rowcount
    conn.commit()
    conn.close()
    if deleted == 0:
        raise HTTPException(status_code=404, detail="Товар не найден")
    return {"message": "Товар удален"}

class ProductUpdate(BaseModel):
    price: float
    quantity: int

@router.put("/api/seller/products/{product_id}")
def api_seller_update(product_id: int, item: ProductUpdate, token: str =Cookie(None)):
    user = get_current_user(token)
    if user == None:
        raise HTTPException(status_code=401, detail="Сначала войдите")
    elif user[2] != "seller":
        raise HTTPException(status_code=403, detail="Вы не являетесь продавцом")
    elif item.price <= 0:
        raise HTTPException(status_code=400, detail="Цена должна быть больше 0")
    elif item.quantity < 0:
        raise HTTPException(status_code=400, detail="Количество не может быть отрицательным")
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        UPDATE products SET price =%s, quantity = %s
        WHERE id =%s AND seller_id = %s AND is_active = TRUE
    """, (item.price, item.quantity, product_id, user[0]))
    updated = cur.rowcount
    conn.commit()
    conn.close()
    if updated == 0:
        raise HTTPException(status_code=404, detail="Товар не найден")
    return {"message": "Товар обновлен"}

@router.get("/api/seller/orders")
def api_seller_orders(token: str = Cookie(None)):
    user = get_current_user(token)
    if user == None:
        raise HTTPException(status_code=401, detail="Сначала войдите")
    elif user[2] != "seller":
        raise HTTPException(status_code=403, detail="Вы не являетесь продавцом")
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
    """, (user[0],))
    rows = cur.fetchall()
    conn.close()
    result = []
    for row in rows:
        result.append({
            "order_id": row[0],
            "date": row[1],
            "buyer": row[2],
            "name": row[3],
            "quantity": row[4],
            "unit": row[5],
            "price": float(row[6])
        })
    return result


