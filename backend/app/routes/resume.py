from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from app.core.security import get_current_user
from app.database import get_db
from app.models.resume import Resume
from app.schemas.resume import ResumeOut
from app.services import resume_service

router = APIRouter(prefix="/resume", tags=["resume"])


@router.post("/upload", response_model=ResumeOut, status_code=201)
async def upload(file: UploadFile = File(...), user=Depends(get_current_user), db: Session = Depends(get_db)):
    data = await file.read()
    return resume_service.create_resume(db, user.id, file.filename or "resume.txt", data)


@router.get("/", response_model=list[ResumeOut])
def list_resumes(user=Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Resume).filter_by(user_id=user.id).order_by(Resume.id.desc()).all()


@router.get("/{resume_id}", response_model=ResumeOut)
def get_resume(resume_id: int, user=Depends(get_current_user), db: Session = Depends(get_db)):
    return resume_service.get_owned(db, resume_id, user.id)
