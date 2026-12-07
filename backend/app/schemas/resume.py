from pydantic import BaseModel


class ResumeOut(BaseModel):
    id: int
    filename: str
    analysis: dict
    model_config = {"from_attributes": True}
