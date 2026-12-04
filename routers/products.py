from fastapi import APIRouter
from db import get_connection

router = APIRouter()

@router.get("/api/products")
def api_products():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("""
        SELECT products.id, products.name, products.category, products.price, products.unit, users.username
        FROM products
        JOIN users ON users.id = products.seller_id
        WHERE products.is_active = TRUE
    """)
    rows = cur.fetchall()
    conn.close()
    results = []
    for row in rows:
        results.append({"id": row[0], "name": row[1], "category": row[2], "price": row[3], "unit": row[4], "username": row[5]})
    return results
