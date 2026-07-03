@echo off
echo ========================================
echo Starting Frontend Server
echo ========================================
echo.
echo Make sure the backend server is running first!
echo.
cd /d "%~dp0\frontend"
call npm run dev
pause



