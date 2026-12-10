from fastapi import APIRouter, Depends
from app.core.constants import ROLE_BUYER
from app.core.security import require_role
from app.schemas.cart import CartItemIn, CartQuantityIn
from app.services import cart_service

router = APIRouter()


@router.get("/api/cart")
def get_cart(user=Depends(require_role(ROLE_BUYER))):
    return cart_service.get_cart(user[0])


@router.post("/api/cart/add")
def add_to_cart(item: CartItemIn, user=Depends(require_role(ROLE_BUYER))):
    cart_service.add_to_cart(user[0], item.product_id)
    return {"message": "Товар добавлен в корзину"}

@router.put("/api/cart/{product_id}")
def change_quantity(product_id: int, item: CartQuantityIn, user=Depends(require_role(ROLE_BUYER))):
    cart_service.change_quantity(user[0], product_id, item.quantity)
    return {"message": "Количество изменено"}

@router.delete("/api/cart/{product_id}")
def remove_from_cart(product_id: int, user=Depends(require_role(ROLE_BUYER))):
    cart_service.remove_from_cart(user[0], product_id)
    return {"message": "Товар убран из корзины"}