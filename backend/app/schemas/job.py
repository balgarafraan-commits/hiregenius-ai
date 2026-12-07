from pydantic import BaseModel


class JobCreate(BaseModel):
    title: str
    company: str = ""
    location: str = ""
    description: str


class JobOut(JobCreate):
    id: int
    skills: list[str] = []
    model_config = {"from_attributes": True}


class MatchRequest(BaseModel):
    resume_id: int


class InterviewRequest(BaseModel):
    role: str
    resume_id: int | None = None
    count: int = 8


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    history: list[ChatMessage] = []
