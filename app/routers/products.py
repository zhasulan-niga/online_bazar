from fastapi import APIRouter
from app.services import product_service

router = APIRouter()

@router.get("/api/products")
def catalog():
    return product_service.get_catalog()
