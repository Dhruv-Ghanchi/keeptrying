@echo off
echo ========================================
echo Travel Planner - Server Setup & Start
echo ========================================
echo.

REM Check if .env exists
if not exist .env (
    echo Creating .env file...
    (
        echo PORT=3000
        echo NODE_ENV=development
        echo.
        echo DB_HOST=localhost
        echo DB_PORT=5432
        echo DB_NAME=travel_planner
        echo DB_USER=postgres
        echo DB_PASSWORD=postgres
        echo.
        echo JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
        echo JWT_EXPIRES_IN=7d
        echo.
        echo CORS_ORIGIN=http://localhost:5173
    ) > .env
    echo ✅ .env file created!
    echo.
    echo ⚠️  IMPORTANT: Edit .env file and set your PostgreSQL password!
    echo.
    pause
) else (
    echo ✅ .env file exists
    echo.
)

REM Check if node_modules exists
if not exist node_modules (
    echo Installing dependencies...
    call npm install
    echo.
)

REM Initialize database schema (checks and fixes automatically)
echo Initializing database schema...
node scripts/init-database.js
if errorlevel 1 (
    echo.
    echo ⚠️  Database initialization failed!
    echo Please check your database connection and .env file.
    echo.
    pause
    exit /b 1
)
echo.

REM Start the server
echo ========================================
echo Starting Backend Server...
echo ========================================
echo.
echo Keep this window open while using the app!
echo.
echo Press Ctrl+C to stop the server
echo.
node server.js

pause


