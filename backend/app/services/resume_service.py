from fastapi import HTTPException
from sqlalchemy.orm import Session

from ai_engine.resume_analyzer import analyze_resume
from app.models.resume import Resume
from app.utils.file_parser import extract_text


def create_resume(db: Session, user_id: int, filename: str, data: bytes) -> Resume:
    text = extract_text(filename, data).strip()
    if len(text) < 30:
        raise HTTPException(422, "Resume appears to be empty")
    r = Resume(user_id=user_id, filename=filename, text=text, analysis=analyze_resume(text))
    db.add(r)
    db.commit()
    db.refresh(r)
    return r


def get_owned(db: Session, resume_id: int, user_id: int) -> Resume:
    r = db.get(Resume, resume_id)
    if not r or r.user_id != user_id:
        raise HTTPException(404, "Resume not found")
    return r
