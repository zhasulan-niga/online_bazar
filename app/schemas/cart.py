from pydantic import BaseModel

class CartItemIn(BaseModel):
    product_id: int

class CartQuantityIn(BaseModel):
    quantity: int
    