from pydantic import BaseModel

class ProductIn(BaseModel):
    name: str
    price: float
    quantity: int
    category: str
    unit: str

class ProductUpdate(BaseModel):
    price: float
    quantity: int