import csv
from pathlib import Path
from app.core.db import get_connection

CSV_PATH = Path(__file__).parent / "products.csv"


def seed_products() -> None:
    conn = get_connection()
    cur = conn.cursor()
    with open(CSV_PATH, encoding="utf-8") as f:
        for row in csv.DictReader(f):
            cur.execute(
                "SELECT id FROM users WHERE username = %s",
                (row["seller_username"],),
            )
            seller = cur.fetchone()
            if seller is None:
                print("Продавец не найден:", row["seller_username"])
                continue
            cur.execute(
                "INSERT INTO products (seller_id, name, category, price, quantity, unit) "
                "VALUES (%s, %s, %s, %s, %s, %s)",
                (seller[0], row["name"], row["category"],
                 row["price"], row["quantity"], row["unit"]),
            )
    conn.commit()
    conn.close()
    print("Готово")


if __name__ == "__main__":
    seed_products()