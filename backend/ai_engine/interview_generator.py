import math

from . import llm
from .skill_gap_analyzer import ROLE_SKILLS
from .skills import extract_skills

SOFT = {"communication", "leadership", "problem solving", "teamwork", "product management",
        "agile", "scrum", "jira", "figma", "algorithms", "data structures", "oop"}

TECH = [
    ("Walk me through a project where you used {s}. What trade-offs did you make?", "Depth, concrete decisions, honest limitations."),
    ("What are common mistakes when working with {s}, and how do you avoid them?", "Real experience, awareness of pitfalls, good habits."),
    ("How would you debug a performance or reliability problem in a system that uses {s}?", "Structured thinking: measure, isolate, fix, verify."),
    ("Explain {s} to a teammate who has never used it.", "Clear communication and solid fundamentals."),
    ("When would you decide not to use {s}, and what would you use instead?", "Judgment, knowledge of alternatives."),
]
BEHAVIORAL = [
    "Tell me about yourself and why you want this {role} role.",
    "Describe a challenging project and how you handled setbacks.",
    "Tell me about a time you disagreed with a teammate. How did you resolve it?",
    "How do you prioritize when everything seems urgent?",
    "Tell me about something you built that you are proud of, and what you would improve.",
    "Where do you see your career in three years?",
]


def _role_skills(role: str) -> list[str]:
    key = role.strip().lower()
    return next((v for k, v in ROLE_SKILLS.items() if key in k or k in key), [])


def generate_questions(role: str, resume_text: str, count: int = 8) -> list[dict]:
    skills = extract_skills(resume_text)
    ai = llm.complete_json(
        "You are a senior interviewer.",
        f'Write {count} interview questions for a {role}. Candidate skills: {skills}. '
        'Return [{"type":"technical|behavioral","question":"...","what_to_look_for":"..."}].',
    )
    if isinstance(ai, list) and ai:
        return ai[:count]

    wanted = _role_skills(role)
    tech = [s for s in skills if s not in SOFT]
    tech.sort(key=lambda s: (s not in wanted, s))          # role-relevant skills first
    n_tech = min(len(tech), math.ceil(count * 0.6))
    qs = []
    for i, s in enumerate(tech[:n_tech]):
        q, look = TECH[i % len(TECH)]
        qs.append({"type": "technical", "question": q.format(s=s), "what_to_look_for": look})
    if not tech:
        qs.append({"type": "technical", "question": f"What does a {role} do day to day, and what makes someone excellent at it?",
                   "what_to_look_for": "Understanding of the role and honest self-assessment."})
    for q in BEHAVIORAL:
        if len(qs) >= count:
            break
        qs.append({"type": "behavioral", "question": q.format(role=role), "what_to_look_for": "Structure (STAR), ownership, reflection."})
    return qs[:count]