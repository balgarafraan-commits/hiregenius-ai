from .skills import extract_skills


def match_resume_to_job(resume_text: str, job_description: str) -> dict:
    have, need = set(extract_skills(resume_text)), set(extract_skills(job_description))
    if not need:
        return {"score": 0, "matched_skills": [], "missing_skills": []}
    matched = sorted(have & need)
    return {
        "score": round(100 * len(matched) / len(need)),
        "matched_skills": matched,
        "missing_skills": sorted(need - have),
    }
