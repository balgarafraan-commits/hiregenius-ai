from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ai_engine.skill_gap_analyzer import analyze_skill_gap
from app.core.security import get_current_user
from app.database import get_db
from app.models.job import Job
from app.schemas.job import JobCreate, JobOut, MatchRequest
from app.services import job_service, resume_service

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.post("/", response_model=JobOut, status_code=201)
def create_job(body: JobCreate, user=Depends(get_current_user), db: Session = Depends(get_db)):
    return job_service.create_job(db, user.id, body)


@router.get("/", response_model=list[JobOut])
def list_jobs(user=Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Job).filter_by(owner_id=user.id).all()


@router.post("/match")
def match(body: MatchRequest, user=Depends(get_current_user), db: Session = Depends(get_db)):
    r = resume_service.get_owned(db, body.resume_id, user.id)
    return job_service.rank_jobs(db, r.text, user.id)


@router.get("/skill-gap")
def skill_gap(resume_id: int, role: str, user=Depends(get_current_user), db: Session = Depends(get_db)):
    r = resume_service.get_owned(db, resume_id, user.id)
    return analyze_skill_gap(r.text, role)