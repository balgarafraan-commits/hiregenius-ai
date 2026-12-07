import re

from . import llm
from .skills import extract_skills

SECTIONS = {
    "summary": r"summary|objective|profile|about me",
    "experience": r"experience|employment|work history|internship",
    "education": r"education|degree|university|college",
    "skills": r"skills|technologies|tech stack",
    "projects": r"projects",
}
VERBS = ["built", "developed", "designed", "implemented", "led", "created", "optimized", "improved", "reduced",
         "increased", "launched", "automated", "deployed", "migrated", "architected", "managed", "delivered",
         "analyzed", "integrated", "engineered", "mentored", "resolved", "streamlined", "collaborated"]
WEAK = ["responsible for", "worked on", "helped with", "duties included", "tasked with"]
METRIC = (r"\b\d+(?:\.\d+)?\s?%|\$\s?\d[\d,]*|"
          r"\b\d[\d,]*\+?\s?(?:users|customers|clients|projects|members|requests|records|students|engineers|downloads|hours|ms)\b")


def analyze_resume(text: str) -> dict:
    t = text.lower()
    words = len(text.split())
    skills = extract_skills(text)
    present = [s for s, p in SECTIONS.items() if re.search(p, t)]
    verbs = [v for v in VERBS if re.search(r"\b" + v + r"\b", t)]
    metrics = len(re.findall(METRIC, t))
    weak = [w for w in WEAK if w in t]
    has_email = bool(re.search(r"[\w.+-]+@[\w-]+\.\w+", text))
    has_phone = bool(re.search(r"\+?\d[\d\s().-]{8,}\d", text))
    has_link = bool(re.search(r"linkedin\.com|github\.com", t))
    years = len(re.findall(r"\b(?:19|20)\d{2}\b", t))

    b = {
        "contact": 5 * has_email + 5 * has_phone + 5 * has_link,
        "sections": 7 * len(present),
        "skills": round(15 * min(len(skills), 12) / 12),
        "results": 3 * min(metrics, 5),
        "action_verbs": min(len(verbs), 10),
        "length": 5 if 300 <= words <= 800 else 3 if 200 <= words <= 1000 else 0,
        "dates": 5 if years >= 2 else 0,
    }
    score = max(0, min(100, sum(b.values()) - min(5 * len(weak), 10)))

    tips = [f"Add a {s} section." for s in SECTIONS if s not in present]
    if not has_email: tips.append("Add a contact email.")
    if not has_phone: tips.append("Add a phone number.")
    if not has_link: tips.append("Add a LinkedIn or GitHub link.")
    if metrics < 3: tips.append("Quantify your impact with numbers (e.g. 'cut load time by 40%', 'served 2,000 users').")
    if len(verbs) < 6: tips.append("Start bullet points with strong verbs such as built, led, optimized or reduced.")
    if weak: tips.append(f"Replace weak phrases ({', '.join(weak)}) with what you actually achieved.")
    if len(skills) < 8: tips.append("List more of your technical skills so recruiters' filters can find you.")
    if years < 2: tips.append("Add dates to your experience and education.")
    if words < 300: tips.append("The resume is short; add detail on your projects and impact.")
    if words > 800: tips.append("The resume is long; aim for one or two pages.")

    result = {"score": score, "skills": skills, "sections_found": present, "word_count": words,
              "breakdown": b, "suggestions": tips, "ai_feedback": None}
    result["ai_feedback"] = llm.complete_json(
        "You are an expert technical recruiter reviewing a resume.",
        'Return {"strengths":[...],"weaknesses":[...],"rewrite_tips":[...]} (max 4 items each) for:\n' + text[:6000])
    return result