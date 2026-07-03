# Quick Start Guide - Fixing Signup/Login Issues

## Problem: ERR_CONNECTION_REFUSED

This error means the backend server is not running. Follow these steps:

## Step 1: Start the Backend Server

### Option A: Using the batch file (Windows)
Double-click `start-server.bat` or run:
```bash
start-server.bat
```

### Option B: Using Node.js directly
Open a terminal in the project folder and run:
```bash
node server.js
```

You should see:
```
🚀 Server running on port 3000
📝 Environment: development
🌐 API available at http://localhost:3000/api
✅ Database connection established
```

## Step 2: Verify Database Setup

If you see database errors, run:
```bash
node diagnose-signup.js
```

This will check:
- ✅ Database connection
- ✅ Users table exists
- ✅ Table structure is correct

## Step 3: Create Database Tables (if needed)

If tables are missing, run:
```bash
node create-tables.js
```

## Step 4: Keep Server Running

**IMPORTANT:** Keep the server terminal window open while using the app. The server must be running for login/signup to work.

## Step 5: Start Frontend (in a separate terminal)

Open a new terminal and run:
```bash
cd frontend
npm run dev
```

## Troubleshooting

### Server won't start?
1. Check if port 3000 is already in use
2. Verify your `.env` file has correct database credentials
3. Make sure PostgreSQL is running

### Still getting connection errors?
1. Check the server terminal for error messages
2. Verify the server is running on port 3000
3. Check that your frontend is pointing to `http://localhost:3000/api`

### Database connection errors?
1. Make sure PostgreSQL is installed and running
2. Check your `.env` file has:
   - `DB_HOST=localhost`
   - `DB_PORT=5432`
   - `DB_NAME=travel_planner`
   - `DB_USER=postgres`
   - `DB_PASSWORD=your_password`
   - `JWT_SECRET=your_secret_key`




