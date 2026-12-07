# HireGenius AI

AI-powered recruitment and career intelligence platform.

## Features
- Register and login
- Resume Analyzer: PDF, DOCX or TXT upload, score with breakdown, skill detection, fixes
- Job Matcher: match percentage and skill gap for target roles
- Interview Prep: role-based questions and a voice mock interview with feedback
- Career Assistant: typed or spoken questions, advice based on your resume

## Stack
React 19, Vite, Tailwind | FastAPI, SQLAlchemy | MySQL 8

## Run locally
1. Create the MySQL database `hiregenius` and a user.
2. Copy `backend/.env.example` to `backend/.env` and fill in your values.
3. Backend: `cd backend`, create a venv, `pip install -r requirements.txt`, then `python -m uvicorn app.main:app --reload`
4. Frontend: `cd frontend`, `npm install`, `npm run dev`
5. Open http://localhost:5173
