from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ai_engine.career_assistant import chat
from app.core.security import get_current_user
from app.database import get_db
from app.models.resume import Resume
from app.schemas.job import ChatRequest

router = APIRouter(prefix="/assistant", tags=["assistant"])


@router.post("/chat")
def chat_endpoint(body: ChatRequest, user=Depends(get_current_user), db: Session = Depends(get_db)):
    latest = db.query(Resume).filter_by(user_id=user.id).order_by(Resume.id.desc()).first()
    history = [m.model_dump() for m in body.history][-10:]
    return {"reply": chat(body.message, history, latest.analysis if latest else None)}