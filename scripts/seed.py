import csv
from pathlib import Path
from app.core.db import get_connection
from app.core.security import hash_password

CSV_PATH = Path(__file__).parent / "products.csv"

# Пароль для всех демо-продавцов (если их ещё нет в базе).
DEMO_SELLER_PASSWORD = "Seller2026"

# Демо-продавцы: логин -> (имя, название лавки)
SELLER_NAMES = {
    "ogorod_aidar": ("Айдар", "Огород Айдара"),
    "bakhsha_almaty": ("Сауле", "Бахша Алматы"),
    "sad_aport": ("Нурлан", "Сад Апорт"),
    "fruit_bakyt": ("Бакыт", "Фрукты от Бакыта"),
    "zelen_gulnara": ("Гульнара", "Зелень Гульнары"),
    "yagodka_kz": ("Алия", "Ягодка"),
    "tropik_shop": ("Тимур", "Тропик"),
    "spice_bazar": ("Рустам", "Спайс Базар"),
    "zira_master": ("Фарида", "Зира Мастер"),
    "myaso_erlan": ("Ерлан", "Мясо от Ерлана"),
    "kazy_karta": ("Серик", "Казы-Карта"),
    "sut_auyl": ("Айгуль", "Сүт Ауыл"),
    "kumys_dala": ("Болат", "Кумыс Дала"),
    "nan_pekarnya": ("Динара", "Нан пекарня"),
    "baursak_house": ("Асель", "Баурсак Хаус"),
    "shirin_sweets": ("Мадина", "Ширин"),
    "medovik_kz": ("Арман", "Медовик"),
    "shai_uyi": ("Жанар", "Шай үйі"),
    "sok_bagy": ("Даурен", "Сок бағы"),
    "muzdai_tagam": ("Сая", "Мұздай тағам"),
}

# Первые продавцы проекта: остаются навсегда, только с новыми логинами.
# Пароли у них прежние.
RENAMED_SELLERS = {
    "fermer1": "aul_fermer",
    "fermer2": "dala_onimderi",
    "fermer3": "zhasyl_bau",
    "fermer4": "altyn_dan",
    "fermer5": "bereke_bazar",
}


# Газировки переименованы в настоящие марки (старые названия -> новые)
RENAMED_PRODUCTS = {
    "Кола": "Coca-Cola",
    "Кола без сахара": "Coca-Cola Zero",
    "Апельсиновая газировка": "Fanta Апельсин",
    "Ситро": "Sprite",
    "Тоник": "Schweppes Тоник",
}


# Эти товары раньше были в «Мясе», теперь в «Полуфабрикатах»
MOVED_TO_FROZEN = ("Манты замороженные", "Пельмени домашние", "Котлеты домашние")


def move_to_frozen(cur) -> None:
    cur.execute(
        "UPDATE products SET category = 'frozen' WHERE name IN %s AND category <> 'frozen'",
        (MOVED_TO_FROZEN,),
    )
    if cur.rowcount:
        print("Перенесены в полуфабрикаты:", cur.rowcount)


def rename_products(cur) -> None:
    for old, new in RENAMED_PRODUCTS.items():
        cur.execute("UPDATE products SET name = %s WHERE name = %s", (new, old))
        if cur.rowcount:
            print("Товар переименован:", old, "->", new, "|", cur.rowcount, "шт.")


def rename_old_sellers(cur) -> None:
    """fermer1..5 -> новые логины. Делается один раз: потом старых логинов уже нет."""
    for old, new in RENAMED_SELLERS.items():
        cur.execute("SELECT id FROM users WHERE username = %s", (old,))
        row = cur.fetchone()
        if row is None:
            continue
        cur.execute("SELECT 1 FROM users WHERE username = %s", (new,))
        if cur.fetchone():
            print("Логин уже занят, не переименован:", old, "->", new)
            continue
        cur.execute("UPDATE users SET username = %s WHERE id = %s", (new, row[0]))
        # раньше их товары снимались с витрины — возвращаем
        cur.execute("UPDATE products SET is_active = TRUE WHERE seller_id = %s", (row[0],))
        print("Продавец переименован:", old, "->", new, "| товаров на витрине:", cur.rowcount)


def get_or_create_seller(cur, username: str) -> int:
    first_name, last_name = SELLER_NAMES.get(username, ("Продавец", username))
    cur.execute("SELECT id FROM users WHERE username = %s", (username,))
    row = cur.fetchone()
    if row:
        return row[0]
    cur.execute(
        "INSERT INTO users (username, password, role, first_name, last_name) "
        "VALUES (%s, %s, 'seller', %s, %s) RETURNING id",
        (username, hash_password(DEMO_SELLER_PASSWORD), first_name, last_name),
    )
    print("Создан продавец:", username)
    return cur.fetchone()[0]


def seed_products() -> None:
    conn = get_connection()
    cur = conn.cursor()
    added = 0

    rename_old_sellers(cur)
    rename_products(cur)
    move_to_frozen(cur)
    conn.commit()
    with open(CSV_PATH, encoding="utf-8") as f:
        for row in csv.DictReader(f):
            seller_id = get_or_create_seller(cur, row["seller_username"])

            # если у этого продавца такой товар уже есть — второй раз не добавляем
            cur.execute(
                "SELECT 1 FROM products WHERE seller_id = %s AND name = %s AND is_active = TRUE",
                (seller_id, row["name"]),
            )
            if cur.fetchone():
                continue

            try:
                cur.execute(
                    "INSERT INTO products (seller_id, name, category, price, quantity, unit) "
                    "VALUES (%s, %s, %s, %s, %s, %s)",
                    (seller_id, row["name"], row["category"],
                     row["price"], row["quantity"], row["unit"]),
                )
                conn.commit()   # сохраняем по одному: ошибка в одном товаре не ломает остальные
                added += 1
            except Exception as e:
                conn.rollback()
                print("Не добавлен:", row["name"], "-", e)
    conn.commit()
    conn.close()
    print("Демо-товары: добавлено", added)


# Аккаунт менеджера. Через регистрацию менеджером стать нельзя — только так.
MANAGER_USERNAME = "manager1"
MANAGER_PASSWORD = "Manager2026"


def create_manager() -> None:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT 1 FROM users WHERE username = %s", (MANAGER_USERNAME,))
    if cur.fetchone() is None:
        cur.execute(
            "INSERT INTO users (username, password, role, first_name, last_name) "
            "VALUES (%s, %s, 'manager', 'Менеджер', 'Сайта')",
            (MANAGER_USERNAME, hash_password(MANAGER_PASSWORD)),
        )
        conn.commit()
        print("Создан менеджер:", MANAGER_USERNAME)
    conn.close()


if __name__ == "__main__":
    seed_products()
    create_manager()
