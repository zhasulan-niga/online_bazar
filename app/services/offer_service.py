from app.core.constants import OFFER_ACCEPTED, OFFER_REJECTED
from app.core.errors import BadRequestError, NotFoundError
from app.repositories import offers_repo, products_repo

def make_offer(buyer_id: int, product_id: int, price: float) -> None:
    if price <= 0:
        raise BadRequestError("Цена должна быть больше 0")
    current_price = products_repo.get_active_price(product_id)
    if current_price is None:
        raise NotFoundError("Товар не найден")
    elif price >= current_price:
        raise BadRequestError("Предложите цену ниже текущей")
    offers_repo.create(product_id, buyer_id, price)

def answer_offer(seller_id: int, offer_id: int, status: str) -> None:
    if status not in (OFFER_ACCEPTED, OFFER_REJECTED):
        raise BadRequestError("Статус должен быть accepted или rejected")
    elif not offers_repo.set_status(offer_id, seller_id, status):
        raise NotFoundError("Предложение не найдено")

def get_seller_offers(seller_id: int) -> list[dict]:
    return offers_repo.get_by_seller(seller_id)

def get_buyer_offers(buyer_id: int) -> list[dict]:
    return offers_repo.get_by_buyer(buyer_id)
