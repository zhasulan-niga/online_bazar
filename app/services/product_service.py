from app.core.constants import CATEGORIES, UNITS
from app.core.errors import BadRequestError, NotFoundError
from app.repositories import products_repo


def _check_price_and_quantity(price: float, quantity: int) -> None:
    """Общая проверка для добавления и изменения (DRY)."""
    if price <= 0:
        raise BadRequestError("Цена должна быть больше 0")
    if quantity < 0:
        raise BadRequestError("Количество не может быть отрицательным")


def get_seller_products(seller_id: int) -> list[dict]:
    return products_repo.get_by_seller(seller_id)


def add_product(seller_id: int, item) -> None:
    _check_price_and_quantity(item.price, item.quantity)
    if not item.name.strip():
        raise BadRequestError("Введите название товара")
    if item.category not in CATEGORIES:
        raise BadRequestError("Неизвестная категория")
    if item.unit not in UNITS:
        raise BadRequestError("Неизвестная единица измерения")
    products_repo.create(seller_id, item.name, item.price, item.quantity,
                         item.category, item.unit)


def update_product(seller_id: int, product_id: int, price: float, quantity: int) -> None:
    _check_price_and_quantity(price, quantity)
    if not products_repo.update_price_quantity(product_id, seller_id, price, quantity):
        raise NotFoundError("Товар не найден")


def delete_product(seller_id: int, product_id: int) -> None:
    if not products_repo.deactivate(product_id, seller_id):
        raise NotFoundError("Товар не найден")

def get_catalog() -> list[dict]:
    products = products_repo.get_catalog()
    for product in products:
        product["cheapest"] = product.pop("place") == 1
    return products