from fastapi import APIRouter, Depends
from app.core.constants import ROLE_BUYER, ROLE_SELLER
from app.core.security import require_role
from app.schemas.offer import OfferAnswer, OfferIn
from app.services import offer_service

router = APIRouter()


@router.post("/api/offers")
def create_offer(item: OfferIn, user=Depends(require_role(ROLE_BUYER))):
    offer_service.make_offer(user[0], item.product_id, item.price)
    return {"message": "Предложение отправлено продавцу"}


@router.get("/api/offers/my")
def my_offers(user=Depends(require_role(ROLE_BUYER))):
    return offer_service.get_buyer_offers(user[0])


@router.get("/api/seller/offers")
def seller_offers(user=Depends(require_role(ROLE_SELLER))):
    return offer_service.get_seller_offers(user[0])


@router.put("/api/seller/offers/{offer_id}")
def answer_offer(offer_id: int, item: OfferAnswer, user=Depends(require_role(ROLE_SELLER))):
    offer_service.answer_offer(user[0], offer_id, item.status)
    return {"message": "Ответ сохранён"}