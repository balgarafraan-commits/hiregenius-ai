import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))  # backend folder, contains ai_engine

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[1] / ".env")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.database import Base, engine
from app.models import job, resume, user  # noqa: F401  (register tables)
from app.routes import assistant, auth, interview, jobs, users
from app.routes import resume as resume_routes

Base.metadata.create_all(engine)

app = FastAPI(title="HireGenius AI", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS.split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)
for r in (auth.router, users.router, resume_routes.router, jobs.router, interview.router, assistant.router):
    app.include_router(r)


@app.get("/health")
def health():
    return {"status": "ok"}
