# How to Start Both Servers

## The Problem
You're seeing `ECONNREFUSED` errors because the **backend server is not running**.

## Solution: Start the Backend Server

You need **TWO terminals** running:

### Terminal 1: Backend Server (Port 3000)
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

**⚠️ KEEP THIS TERMINAL OPEN!** The server must keep running.

### Terminal 2: Frontend Server (Port 3001/3002)
```bash
cd "C:\Users\Ghanchi\Desktop\Odoo GlobeTrotter\frontend"
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:3001/
```

## Quick Checklist

✅ Backend server running on port 3000? (Terminal 1)
✅ Frontend server running? (Terminal 2)
✅ Browser opened to frontend URL (usually http://localhost:3001 or 3002)?

If all three are checked, login/signup should work!

## Common Mistakes

❌ **Only starting the frontend** - Backend must run too!
❌ **Closing the backend terminal** - Server stops when terminal closes
❌ **Backend server crashed** - Check Terminal 1 for error messages

## Using the Batch File (Easier!)

Instead of manual commands, you can use:
```bash
setup-and-start.bat
```

This automatically starts the backend server. Then start the frontend separately in another terminal.



