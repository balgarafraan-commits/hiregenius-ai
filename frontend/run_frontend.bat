@echo off
title HireGenius Frontend
cd /d "%~dp0"
call npm install
echo.
echo Frontend running at http://localhost:5173
call npm run dev
pause
