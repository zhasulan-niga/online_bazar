from app.core.constants import ORDER_NEW, ORDER_PREPARING, ORDER_RECEIVED, ORDER_SHIPPING
from app.core.errors import BadRequestError, NotFoundError
from app.repositories import manager_repo, orders_repo

ALL_STATUSES = (ORDER_NEW, ORDER_PREPARING, ORDER_SHIPPING, ORDER_RECEIVED)


def get_stats() -> dict:
    return manager_repo.get_stats()


def get_orders() -> list[dict]:
    return manager_repo.get_all_orders()


def set_order_status(item_id: int, status: str) -> None:
    """Менеджер может поставить любой статус — например, если продавец забыл отправить."""
    if status not in ALL_STATUSES:
        raise BadRequestError("Неизвестный статус")
    if orders_repo.get_item(item_id) is None:
        raise NotFoundError("Позиция заказа не найдена")
    orders_repo.set_item_status(item_id, status)


def get_products() -> list[dict]:
    return manager_repo.get_all_products()


def hide_product(product_id: int) -> None:
    if not manager_repo.hide_product(product_id):
        raise NotFoundError("Товар не найден")


def get_users() -> list[dict]:
    return manager_repo.get_all_users()
