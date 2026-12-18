from pydantic import BaseModel


class SupportIn(BaseModel):
    subject: str
    message: str


class AnswerIn(BaseModel):
    text: str
