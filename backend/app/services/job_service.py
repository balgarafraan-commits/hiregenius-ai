from sqlalchemy.orm import Session

from ai_engine.job_matcher import match_resume_to_job
from ai_engine.skills import extract_skills
from app.models.job import Job


def create_job(db: Session, owner_id: int, data) -> Job:
    job = Job(owner_id=owner_id, **data.model_dump(), skills=extract_skills(data.description))
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


def rank_jobs(db: Session, resume_text: str, owner_id: int) -> list[dict]:
    results = []
    for j in db.query(Job).filter_by(owner_id=owner_id).all():
        m = match_resume_to_job(resume_text, j.description)
        results.append({"job_id": j.id, "title": j.title, "company": j.company, **m})
    return sorted(results, key=lambda x: x["score"], reverse=True)