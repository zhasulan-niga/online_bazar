from fastapi import APIRouter, Depends
from app.core.constants import ROLE_MANAGER
from app.core.security import require_role
from app.schemas.manager import StatusIn
from app.services import manager_service

router = APIRouter()
manager_only = require_role(ROLE_MANAGER)


@router.get("/api/manager/stats")
def stats(user=Depends(manager_only)):
    return manager_service.get_stats()


@router.get("/api/manager/orders")
def all_orders(user=Depends(manager_only)):
    return manager_service.get_orders()


@router.put("/api/manager/orders/{item_id}/status")
def change_status(item_id: int, item: StatusIn, user=Depends(manager_only)):
    manager_service.set_order_status(item_id, item.status)
    return {"message": "Статус изменён"}


@router.get("/api/manager/products")
def all_products(user=Depends(manager_only)):
    return manager_service.get_products()


@router.delete("/api/manager/products/{product_id}")
def hide_product(product_id: int, user=Depends(manager_only)):
    manager_service.hide_product(product_id)
    return {"message": "Товар снят с витрины"}


@router.get("/api/manager/users")
def all_users(user=Depends(manager_only)):
    return manager_service.get_users()
