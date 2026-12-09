from pydantic import BaseModel

class CartItemIn(BaseModel):
    product_id: int