from pydantic import BaseModel

class OfferIn(BaseModel):
    product_id: int
    price: float

class OfferAnswer(BaseModel):
    status: str
    