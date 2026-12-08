import csv
from app.core.db import get_connection

conn = get_connection()
cur = conn.cursor()
with open("products.csv", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for row in reader:
        cur.execute("SELECT id FROM users WHERE username = %s", (row["seller_username"],))
        seller = cur.fetchone()
        if seller == None:
            print("Продавец не найден:", row["seller_username"])
            continue
        cur.execute("INSERT INTO products (seller_id, name, category, price, quantity, unit) VALUES (%s, %s, %s, %s, %s, %s)", (seller[0], row["name"], row["category"], row["price"], row["quantity"], row["unit"]),)
conn.commit()
conn.close()
print("Готово")