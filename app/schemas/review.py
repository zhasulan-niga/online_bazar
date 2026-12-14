from pydantic import BaseModel

class ReviewIn(BaseModel):
    text: str