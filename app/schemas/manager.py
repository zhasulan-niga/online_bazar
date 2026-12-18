from pydantic import BaseModel


class StatusIn(BaseModel):
    status: str
