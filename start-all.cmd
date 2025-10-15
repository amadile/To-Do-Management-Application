@echo off
REM Start backend
start "To-Do Backend" cmd /k "cd /d "%~dp0backend" && npm start"
REM Start frontend (React dev server)
start "To-Do Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

