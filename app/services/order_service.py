from app.core.constants import (
    LOYAL_DISCOUNT, LOYAL_ORDERS, ORDER_RECEIVED, ORDER_SHIPPING,
    PROMO_CODE, PROMO_DISCOUNT, SELLER_NEXT_STATUS,
)
from app.core.errors import BadRequestError, NotFoundError
from app.repositories import orders_repo


def get_seller_orders(seller_id: int) -> list[dict]:
    return orders_repo.get_by_seller(seller_id)


def get_buyer_orders(buyer_id: int) -> list[dict]:
    return orders_repo.get_by_buyer(buyer_id)


def make_order(buyer_id: int, promo_code: str = "") -> dict:
    items = orders_repo.get_cart_for_order(buyer_id)
    if not items:
        raise BadRequestError("Корзина пуста")
    for item in items:
        if item["quantity"] > item["stock"]:
            raise BadRequestError(
                f"Недостаточно товара: {item['name']} (осталось {item['stock']})"
            )

    count = orders_repo.count_orders(buyer_id)
    promo_code = promo_code.strip().upper()
    discount = 0
    if promo_code:
        if promo_code != PROMO_CODE:
            raise BadRequestError("Неверный промокод")
        if count > 0:
            raise BadRequestError("Промокод действует только на первый заказ")
        discount = PROMO_DISCOUNT
    elif count >= LOYAL_ORDERS:
        discount = LOYAL_DISCOUNT

    for item in items:
        item["price"] = round(float(item["price"]) * (1 - discount), 2)

    order_id = orders_repo.create_from_cart(buyer_id, items)
    total = sum(float(item["price"]) * float(item["quantity"]) for item in items)
    return {"order_id": order_id, "total": round(total, 2), "discount": int(discount * 100)}


def get_client_status(buyer_id: int) -> dict:
    count = orders_repo.count_orders(buyer_id)
    return {
        "orders_count": count,
        "promo_available": count == 0,
        "loyal": count >= LOYAL_ORDERS,
        "loyal_goal": LOYAL_ORDERS,
    }


def advance_status(seller_id: int, item_id: int) -> str:
    """Продавец двигает статус позиции на шаг вперёд."""
    item = orders_repo.get_item(item_id)
    if item is None or item["seller_id"] != seller_id:
        raise NotFoundError("Позиция заказа не найдена")
    next_status = SELLER_NEXT_STATUS.get(item["status"])
    if next_status is None:
        raise BadRequestError("Этот статус продавец уже не меняет")
    orders_repo.set_item_status(item_id, next_status)
    return next_status


def confirm_received(buyer_id: int, item_id: int) -> None:
    """Покупатель подтверждает, что получил товар."""
    item = orders_repo.get_item(item_id)
    if item is None or item["buyer_id"] != buyer_id:
        raise NotFoundError("Позиция заказа не найдена")
    if item["status"] != ORDER_SHIPPING:
        raise BadRequestError("Получить можно только товар, который в пути")
    orders_repo.set_item_status(item_id, ORDER_RECEIVED)