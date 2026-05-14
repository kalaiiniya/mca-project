@echo off
echo [ResumeAI] Starting Backend...
start cmd /k "cd backend && python -m uvicorn main:app --reload --port 8000"

echo [ResumeAI] Starting Frontend...
start cmd /k "cd frontend && npm run dev"

echo [ResumeAI] Opening Browser...
timeout /t 5
start http://localhost:5173

echo [ResumeAI] All systems starting! You can close this window.
pause
