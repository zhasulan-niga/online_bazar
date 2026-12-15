from pydantic import BaseModel

class OrderIn(BaseModel):
    promo_code: str = ""