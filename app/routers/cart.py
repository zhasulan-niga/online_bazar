from fastapi import APIRouter, Depends

from app.core.constants import ROLE_BUYER
from app.core.security import require_role
from app.schemas.cart import CartItemIn
from app.services import cart_service

router = APIRouter()


@router.get("/api/cart")
def get_cart(user=Depends(require_role(ROLE_BUYER))):
    return cart_service.get_cart(user[0])


@router.post("/api/cart/add")
def add_to_cart(item: CartItemIn, user=Depends(require_role(ROLE_BUYER))):
    cart_service.add_to_cart(user[0], item.product_id)
    return {"message": "Товар добавлен в корзину"}