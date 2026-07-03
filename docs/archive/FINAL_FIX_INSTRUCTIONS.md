# Final Fix: ECONNREFUSED Error

## The Problem
You're seeing `ECONNREFUSED` errors because the backend server wasn't running or got stuck.

## ✅ SOLUTION: Start Both Servers

You need **TWO terminal windows**:

### Step 1: Start Backend Server (Terminal 1)

**Option A: Use the batch file (Easiest!)**
```bash
start-backend.bat
```

**Option B: Manual start**
```bash
cd "C:\Users\Ghanchi\Desktop\Odoo GlobeTrotter"
npm start
```

You should see:
```
🚀 Server running on port 3000
✅ Database connection established
✅ Server is ready! Keep this window open.
```

**⚠️ KEEP THIS TERMINAL OPEN!** Don't close it.

### Step 2: Start Frontend Server (Terminal 2)

Open a **NEW** terminal window:

**Option A: Use the batch file**
```bash
start-frontend.bat
```

**Option B: Manual start**
```bash
cd "C:\Users\Ghanchi\Desktop\Odoo GlobeTrotter\frontend"
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:3001/
```

### Step 3: Open Browser

Go to the URL shown in Terminal 2 (usually `http://localhost:3001` or `http://localhost:3002`)

### Step 4: Try Login/Signup

Now try to login or signup - it should work! ✅

## Important Notes

1. **Both servers must be running at the same time**
   - Backend on port 3000
   - Frontend on port 3001/3002

2. **Keep both terminal windows open**
   - Closing Terminal 1 stops the backend server
   - Closing Terminal 2 stops the frontend server

3. **If you see ECONNREFUSED errors:**
   - Check Terminal 1 - is the backend server running?
   - Restart the backend server if needed
   - Wait a few seconds after starting backend before using frontend

## Quick Checklist

Before trying to login/signup:
- [ ] Backend server running? (Check Terminal 1)
- [ ] Frontend server running? (Check Terminal 2)
- [ ] Browser opened to frontend URL?
- [ ] No ECONNREFUSED errors in Terminal 2?

## Still Having Issues?

1. **Backend server won't start:**
   - Check if port 3000 is in use: `netstat -ano | findstr :3000`
   - Kill any process using port 3000: `taskkill /F /PID <PID>`
   - Check database connection (PostgreSQL must be running)

2. **Still getting ECONNREFUSED:**
   - Make sure backend server started successfully
   - Wait 5 seconds after starting backend before using frontend
   - Check Terminal 1 for error messages
   - Restart both servers

3. **Database errors:**
   - Run: `npm run db:init`
   - Check PostgreSQL service is running

## Batch Files Created

I've created two batch files to make this easier:
- `start-backend.bat` - Starts the backend server
- `start-frontend.bat` - Starts the frontend server

Just double-click them or run from terminal!



