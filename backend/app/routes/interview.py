from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ai_engine.interview_generator import generate_questions
from app.core.security import get_current_user
from app.database import get_db
from app.schemas.job import InterviewRequest
from app.services import resume_service

router = APIRouter(prefix="/interview", tags=["interview"])


@router.post("/generate")
def generate(body: InterviewRequest, user=Depends(get_current_user), db: Session = Depends(get_db)):
    text = resume_service.get_owned(db, body.resume_id, user.id).text if body.resume_id else ""
    return {"role": body.role, "questions": generate_questions(body.role, text, min(max(body.count, 1), 20))}
