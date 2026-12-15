from app.repositories import orders_repo
from app.core.errors import BadRequestError, NotFoundError
from app.core.constants import ORDER_RECEIVED, ORDER_SHIPPING, SELLER_NEXT_STATUS, PROMO_CODE, PROMO_DISCOUNT 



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

def advance_status(seller_id: int, item_id: int) -> str:
    """Продавец двигает статусу позиций на шаг вперёд."""
    item = orders_repo.get_item(item_id)
    if  item is None or item["seller_id"] != seller_id:
        raise NotFoundError("Позиция заказа не найдена")
    next_status = SELLER_NEXT_STATUS.get(item["status"])
    if next_status is None:
        raise BadRequestError("Этот статус продавец уже не меняет")
    orders_repo.set_item_status(item_id, next_status)
    return next_status

def confirm_received(buyer_id: int, item_id: int) -> None:
    """Поупатель потверждает, чот получил товар."""
    item = orders_repo.get_item(item_id)
    if item is None or item["buyer_id"] != buyer_id:
        raise NotFoundError("Позиция заказа не найдена")
    if item["status"] != ORDER_SHIPPING:
        raise BadRequestError("Получить можно только товар, который в пути")
    orders_repo.set_item_status(item_id, ORDER_RECEIVED)

def make_order(buyer_id: int, promo_code: str = "") -> dict:
    items = orders_repo.get_cart_for_order(buyer_id)
    if not items: 
        raise BadRequestError("Корзина пуста")
    for item in items:
        if item["quantity"] > item["stock"]:
            raise BadRequestError(
                f"Недостаточно товара: {item['name']} (осталось {item['stock']})")
    promo_code = promo_code.strip().upper()
    promo_used = False
    if promo_code:
        if promo_code != PROMO_CODE:
            raise BadRequestError("Неверный промокод")
        if orders_repo.count_orders(buyer_id) > 0:
            raise BadRequestError("Промокод действует только на первый заказ")
        for item in items:
            item["price"] = round(float(item["price"]) * (1 - PROMO_DISCOUNT), 2)
        promo_used = True

    order_id = orders_repo.create_from_cart(buyer_id, items)
    total = sum(float(item["price"]) * float(item["quantity"]) for item in items)
    return {"order_id": order_id, "total": round(total, 2), "promo_used": promo_used}


def get_promo_status(buyer_id: int) -> dict:
    return {"promo_available": orders_repo.count_orders(buyer_id) == 0}