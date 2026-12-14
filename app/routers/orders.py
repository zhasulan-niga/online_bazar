from fastapi import APIRouter, Depends

from app.core.constants import ROLE_BUYER
from app.core.security import require_role
from app.services import order_service

router = APIRouter()
buyer_only = require_role(ROLE_BUYER)


@router.post("/api/order")
def make_order(user=Depends(buyer_only)):
    order_id = order_service.make_order(user[0])
    return {"message": f"Заказ №{order_id} оформлен!"}

@router.get("/api/orders/my")
def my_orders(user=Depends(buyer_only)):
    return order_service.get_buyer_orders(user[0])

@router.put("/api/orders/{item_id}/received")
def confirm_received(item_id: int, user=Depends(buyer_only)):
    order_service.confirm_received(user[0], item_id)
    return {"message": "Отлично, товар получен"}
