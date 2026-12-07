from .skills import extract_skills

ROLE_SKILLS = {
    "data scientist": ["python", "sql", "pandas", "numpy", "scikit-learn", "machine learning", "statistics", "tableau"],
    "machine learning engineer": ["python", "pytorch", "tensorflow", "docker", "aws", "machine learning", "git", "sql"],
    "backend developer": ["python", "sql", "rest", "docker", "git", "postgresql", "redis", "aws"],
    "frontend developer": ["javascript", "typescript", "react", "html", "css", "git", "figma", "rest"],
    "full stack developer": ["javascript", "react", "node.js", "sql", "docker", "git", "rest", "aws"],
    "devops engineer": ["linux", "docker", "kubernetes", "aws", "ci/cd", "git", "python", "terraform"],
    "data analyst": ["sql", "excel", "python", "tableau", "power bi", "statistics", "communication"],
}

SOFT_ADVICE = {
    "communication": "Practice explaining your projects out loud, and write a short post or give a mini talk about one.",
    "leadership": "Lead a small project or study group, then describe the outcome on your resume.",
    "problem solving": "Solve a few coding challenges each week and write down your approach.",
    "teamwork": "Contribute to a group or open-source project and list your role.",
    "statistics": "Take a short course and apply it to a real dataset, then add the result as a project.",
}


def analyze_skill_gap(resume_text: str, role: str) -> dict:
    key = role.strip().lower()
    required = ROLE_SKILLS.get(key) or next((v for k, v in ROLE_SKILLS.items() if key in k or k in key), None)
    if not required:
        return {"role": role, "known_roles": sorted(ROLE_SKILLS), "error": "Role not in catalog"}
    have = set(extract_skills(resume_text))
    missing = [s for s in required if s not in have]
    return {
        "role": role,
        "readiness": round(100 * (len(required) - len(missing)) / len(required)),
        "have": [s for s in required if s in have],
        "missing": missing,
        "learning_plan": [SOFT_ADVICE.get(s, f"Build a small project using {s} and add it to your resume.") for s in missing[:5]],
    }