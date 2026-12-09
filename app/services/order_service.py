from app.repositories import orders_repo
from app.core.errors import BadRequestError


def get_seller_orders(seller_id: int) -> list[dict]:
    return orders_repo.get_by_seller(seller_id)

def make_order(buyer_id: int) -> int:
    items = orders_repo.get_cart_for_order(buyer_id)
    if not items:
        raise BadRequestError("Корзина пуста")
    for item in items:
        if item["quantity"] > item["stock"]:
            raise BadRequestError(
                f"Недостаточно товара: {item['name']} (осталось {item['stock']})"
            )
    return orders_repo.create_from_cart(buyer_id, items)


def get_buyer_orders(buyer_id: int) -> list[dict]:
    return orders_repo.get_by_buyer(buyer_id)