from fastapi import APIRouter, Depends
from app.core.constants import ROLE_SELLER
from app.core.security import require_role
from app.schemas.product import ProductIn, ProductUpdate
from app.services import order_service, product_service

router = APIRouter()
seller_only = require_role(ROLE_SELLER)


@router.get("/api/seller/products")
def my_products(user=Depends(seller_only)):
    return product_service.get_seller_products(user[0])


@router.post("/api/seller/add")
def add_product(item: ProductIn, user=Depends(seller_only)):
    product_service.add_product(user[0], item)
    return {"message": "Товар добавлен"}


@router.put("/api/seller/products/{product_id}")
def update_product(product_id: int, item: ProductUpdate, user=Depends(seller_only)):
    product_service.update_product(user[0], product_id, item.price, item.quantity)
    return {"message": "Товар обновлён"}


@router.delete("/api/seller/products/{product_id}")
def delete_product(product_id: int, user=Depends(seller_only)):
    product_service.delete_product(user[0], product_id)
    return {"message": "Товар удалён"}


@router.get("/api/seller/orders")
def seller_orders(user=Depends(seller_only)):
    return order_service.get_seller_orders(user[0])

@router.put("/api/seller/orders/{item_id}/next")
def advance_order_status(item_id: int, user=Depends(seller_only)):
    new_status = order_service.advance_status(user[0], item_id)
    return {"message": "Статус изменён", "status": new_status}

