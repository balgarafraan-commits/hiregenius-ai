from pydantic import BaseModel, Field


class UserCreate(BaseModel):
    email: str = Field(pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    name: str = Field(min_length=1)
    password: str = Field(min_length=8)


class UserOut(BaseModel):
    id: int
    email: str
    name: str
    target_role: str = ""
    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    name: str | None = None
    target_role: str | None = None


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
