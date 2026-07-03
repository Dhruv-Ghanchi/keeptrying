@echo off
echo ========================================
echo Starting Backend Server
echo ========================================
echo.
echo Make sure PostgreSQL is running!
echo.
cd /d "%~dp0"
call npm start
pause



