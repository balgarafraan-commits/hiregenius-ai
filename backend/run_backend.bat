@echo off
title HireGenius Backend
cd /d "%~dp0"
if not exist .venv python -m venv .venv
call .venv\Scripts\activate
pip install -r requirements.txt
echo.
echo Backend running at http://localhost:8000/docs
python -m uvicorn app.main:app --reload
pause
