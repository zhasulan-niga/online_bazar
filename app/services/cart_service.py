from app.core.errors import NotFoundError, BadRequestError
from app.repositories import cart_repo, products_repo

def get_cart(user_id: int) -> dict:
    items = cart_repo.get_items(user_id)
    total = sum(item["price"] * item["quantity"] for item in items)
    return {"items": items, "total": total}

def add_to_cart(user_id: int, product_id: int) -> None:
    if products_repo.get_active_price(product_id) is None:
        raise NotFoundError("Товар не найден")
    cart_repo.add_item(user_id, product_id)

def remove_from_cart(user_id: int, product_id: int) -> None:
    if not cart_repo.remove_item(user_id, product_id):
        raise NotFoundError("Этого товара нет в корзине")

def change_quantity(user_id: int, product_id: int, quantity: int) -> None:
    if quantity < 0:
        raise BadRequestError("Количество не может быть отрицательным")
    if quantity == 0:
        remove_from_cart(user_id, product_id)
        return
    if not cart_repo.set_quantity(user_id, product_id, quantity):
        raise NotFoundError("Этого товара нет в корзине")
    