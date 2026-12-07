import re

# canonical skill -> every spelling that counts as that skill
SKILLS = {
    # languages
    "python": ["python"], "java": ["java"], "javascript": ["javascript", "ecmascript"],
    "typescript": ["typescript"], "c++": ["c++"], "c#": ["c#"], "go": ["golang"], "rust": ["rust"],
    "php": ["php"], "kotlin": ["kotlin"], "swift": ["swift"], "ruby": ["ruby"], "scala": ["scala"],
    "bash": ["bash", "shell scripting"],
    # databases
    "sql": ["sql"], "mysql": ["mysql"], "postgresql": ["postgresql", "postgres"],
    "mongodb": ["mongodb", "mongo db"], "redis": ["redis"], "sqlite": ["sqlite"], "oracle": ["oracle db", "oracle database"],
    "firebase": ["firebase"], "elasticsearch": ["elasticsearch"], "dynamodb": ["dynamodb"],
    # web
    "react": ["react", "reactjs", "react.js"], "angular": ["angular", "angularjs"], "vue": ["vue", "vuejs", "vue.js"],
    "next.js": ["next.js", "nextjs"], "node.js": ["node.js", "nodejs", "node js"], "express": ["express.js", "expressjs"],
    "fastapi": ["fastapi"], "django": ["django"], "flask": ["flask"], "spring": ["spring boot", "spring framework"],
    "laravel": ["laravel"], ".net": [".net", "asp.net"], "tailwind": ["tailwind", "tailwindcss"],
    "bootstrap": ["bootstrap"], "html": ["html", "html5"], "css": ["css", "css3"],
    "rest": ["rest api", "rest apis", "restful", "restful apis"], "graphql": ["graphql"], "microservices": ["microservices"],
    # data / ML
    "machine learning": ["machine learning"], "deep learning": ["deep learning"],
    "nlp": ["nlp", "natural language processing"], "computer vision": ["computer vision"],
    "pytorch": ["pytorch"], "tensorflow": ["tensorflow"], "keras": ["keras"], "pandas": ["pandas"], "numpy": ["numpy"],
    "scikit-learn": ["scikit-learn", "scikit learn", "sklearn"], "matplotlib": ["matplotlib"], "opencv": ["opencv"],
    "tableau": ["tableau"], "power bi": ["power bi", "powerbi"], "excel": ["excel", "ms excel"],
    "spark": ["apache spark", "pyspark", "spark"], "hadoop": ["hadoop"], "airflow": ["airflow"], "kafka": ["kafka"],
    "statistics": ["statistics", "statistical analysis"], "llm": ["llm", "llms", "large language models"],
    # cloud / devops
    "docker": ["docker"], "kubernetes": ["kubernetes", "k8s"], "aws": ["aws", "amazon web services"],
    "azure": ["azure"], "gcp": ["gcp", "google cloud"], "terraform": ["terraform"], "jenkins": ["jenkins"],
    "git": ["git"], "github": ["github"], "linux": ["linux"], "ci/cd": ["ci/cd", "cicd"], "nginx": ["nginx"],
    # practices and soft skills
    "agile": ["agile"], "scrum": ["scrum"], "jira": ["jira"], "figma": ["figma"], "postman": ["postman"],
    "selenium": ["selenium"], "unit testing": ["unit testing", "pytest", "jest", "junit"],
    "data structures": ["data structures"], "algorithms": ["algorithms"], "oop": ["oop", "object oriented", "object-oriented"],
    "communication": ["communication"], "leadership": ["leadership"], "problem solving": ["problem solving", "problem-solving"],
    "teamwork": ["teamwork"], "product management": ["product management"],
}

_B = r"(?<![\w+#])(?:%s)(?![\w+#])"
PATTERNS = {k: re.compile(_B % "|".join(re.escape(t) for t in v)) for k, v in SKILLS.items()}


def extract_skills(text: str) -> list[str]:
    t = text.lower()
    found = {k for k, p in PATTERNS.items() if p.search(t)}
    if "github" in found:
        found.add("git")
    if found & {"mysql", "postgresql", "sqlite"}:
        found.add("sql")
    return sorted(found)