from . import llm

SYSTEM = ("You are HireGenius, a practical, honest career coach. Give concise, actionable advice on resumes, "
          "job search, interviews, and skill building. Ask a clarifying question when needed. Use plain text, no markdown.")


def _summary(a: dict | None) -> str:
    if not a:
        return ""
    return (f"The user's latest resume scored {a.get('score')}/100. Skills: {', '.join(a.get('skills', [])) or 'none found'}. "
            f"Open issues: {'; '.join(a.get('suggestions', [])[:4]) or 'none'}.")


def chat(message: str, history: list[dict], resume: dict | None = None) -> str:
    out = llm.complete(SYSTEM + " " + _summary(resume), message, history=history, max_tokens=800)
    return out or _offline(message, resume)


# ---------- built-in advisor (works without an API key) ----------
def _skills(a):
    return (a or {}).get("skills", [])


def _greet(a):
    return "Hi! I'm your career assistant. Ask me about your resume, finding a job, interviews, skills to learn, salary, or switching careers."


def _resume(a):
    if not a:
        return "Upload your resume on the Resume Analyzer page and I can give you a score and specific fixes based on it."
    tips = a.get("suggestions", [])[:3]
    base = f"Your latest resume scored {a['score']} out of 100 with {len(_skills(a))} skills detected."
    if tips:
        return base + " The most useful fixes right now: " + " ".join(f"{i}. {t}" for i, t in enumerate(tips, 1))
    return base + " It covers the basics well. Next, make every bullet point show a result, and tailor it to each job."


def _job(a):
    s = ", ".join(_skills(a)[:4])
    own = f" Lead with your strongest skills, such as {s}." if s else ""
    return ("Here is a simple plan to get hired. 1. Pick one target role and use the Skill gap tool to see what you lack. "
            "2. Tailor your resume to each job using the Job Matcher, and aim for 70 percent or higher before applying." + own +
            " 3. Apply to 5 to 10 well-matched jobs a week instead of hundreds. 4. Message people at those companies for referrals, "
            "because referrals get far more replies. 5. Follow up after a week.")


def _interview(a):
    return ("To prepare for interviews: 1. Generate practice questions on the Interview Prep page and answer them out loud. "
            "2. Use the STAR method for behavioral answers: Situation, Task, Action, Result. "
            "3. Prepare two or three projects you can explain in depth, including mistakes and trade-offs. "
            "4. Research the company and prepare two questions to ask them. 5. Do a mock interview with a friend.")


def _skillsq(a):
    have = ", ".join(_skills(a)[:6])
    intro = f"You already have {have}. " if have else ""
    return (intro + "To decide what to learn next, open Job Matcher and run the Skill gap check for your target role. "
            "Learn the one or two missing skills that appear most often, and prove each one with a small project you can show on your resume.")


def _switch(a):
    return ("To switch careers: 1. List the skills from your current work that transfer, like communication, analysis or leadership. "
            "2. Pick an adjacent target role rather than a total jump. 3. Build two small projects for the new field. "
            "4. Rewrite your resume around the new role, with a short summary explaining the switch. 5. Apply for junior or hybrid roles first.")


def _fresher(a):
    return ("As a fresher, projects matter more than experience. 1. Build two or three real projects and put them on GitHub with clear READMEs. "
            "2. Put education and projects near the top of your resume. 3. Apply for internships and graduate programs. "
            "4. Add certificates only if they match the role. 5. Contribute to a small open-source project to show teamwork.")


def _salary(a):
    return ("For salary talks: 1. Research the typical range for the role and city before you speak. "
            "2. Wait for the offer, then ask politely if there is flexibility. 3. Give a number slightly above your target, with reasons like your skills and results. "
            "4. Consider the whole package, including bonus, learning budget and flexibility. 5. Stay positive and get the final offer in writing.")


def _linkedin(a):
    return ("To grow through networking: 1. Make your LinkedIn headline say what you do and your top skills. "
            "2. Connect with recruiters and engineers at your target companies with a short personal note. "
            "3. Ask for advice, not a job, and offer something in return. 4. Post about your projects once or twice a month.")


def _cover(a):
    return ("A good cover letter is short, about three paragraphs. 1. Open with the role and one specific reason you want this company. "
            "2. Show two achievements that match their needs, with numbers. 3. Close by saying you would love to talk. Never reuse the same letter for every job.")


def _reject(a):
    return ("Rejections and silence are normal, so please do not take them as a verdict on you. 1. Ask for feedback politely when you can. "
            "2. Check whether your resume matches the job's keywords using the Job Matcher. 3. Improve one thing at a time, such as a project or your interview answers. "
            "4. Keep a steady weekly routine so the search does not drain you. You are making progress by practicing.")


def _projects(a):
    sk = set(_skills(a))
    if {"python", "flask"} & sk or {"fastapi", "django"} & sk:
        idea = "a job tracker API with login, a database and tests"
    elif {"react", "javascript"} & sk:
        idea = "a dashboard web app that fetches live data and has user accounts"
    else:
        idea = "a small app that solves a problem you personally have"
    return (f"A strong project idea for you is {idea}. Make it real: use a database, add login, write a clear README, deploy it, and describe the result "
            "with a number on your resume, like how many users or how much time it saves.")


def _thanks(a):
    return "You're welcome! Ask me anything else about your resume, interviews, or your job search."


INTENTS = [
    (_greet, ["hello", "hi ", "hey", "good morning", "good evening"]),
    (_thanks, ["thank", "thanks"]),
    (_reject, ["reject", "ghost", "no response", "no reply", "demotivat", "give up", "failed", "unemployed", "sad"]),
    (_cover, ["cover letter"]),
    (_salary, ["salary", "negotiat", "ctc", "hike", "pay ", "compensation", "offer letter"]),
    (_interview, ["interview", "nervous", "mock", "hr round", "technical round"]),
    (_linkedin, ["linkedin", "network", "referral", "connect with", "recruiter"]),
    (_switch, ["switch", "transition", "change career", "career change", "different field"]),
    (_fresher, ["fresher", "no experience", "student", "graduate", "internship", "entry level", "entry-level", "college"]),
    (_projects, ["project", "portfolio", "github"]),
    (_skillsq, ["skill", "learn", "course", "roadmap", "certif", "upskill"]),
    (_resume, ["resume", "cv", "score", "ats"]),
    (_job, ["job", "hired", "hire", "apply", "application", "placement", "career", "opening", "work"]),
]


def _offline(message: str, resume: dict | None) -> str:
    m = " " + message.lower() + " "
    best, best_n = None, 0
    for fn, kws in INTENTS:
        n = sum(1 for k in kws if k in m)
        if n > best_n:
            best, best_n = fn, n
    if best:
        return best(resume)
    return ("I can help with your resume, finding a job, interview preparation, skills to learn, salary negotiation, "
            "switching careers, projects, and LinkedIn. Try asking, for example: how do I improve my resume, or how should I prepare for an interview.")