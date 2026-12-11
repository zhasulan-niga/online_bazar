from pydantic import BaseModel

class LoginIn(BaseModel):
    username: str
    password: str

class RegisterIn(BaseModel):
    username: str
    password: str
    role: str
    first_name: str
    last_name: str

    