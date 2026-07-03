# Quick Fix for Login/Signup 500 Errors

## The Problem
You're seeing 500 Internal Server Errors when trying to login or signup from the browser.

## Quick Solution

### Step 1: Make sure the backend server is running

Open a terminal and run:
```bash
npm start
```

Or:
```bash
node server.js
```

You should see:
```
🚀 Server running on port 3000
✅ Database connection established
```

**IMPORTANT: Keep this terminal window open!** The server must stay running.

### Step 2: Verify the database schema is correct

In a NEW terminal window, run:
```bash
npm run db:init
```

This ensures all database columns exist. You should see:
```
✅ Database schema is up to date!
✅ You can now start the server safely.
```

### Step 3: Start the frontend

Open ANOTHER terminal window and run:
```bash
cd frontend
npm run dev
```

The frontend should start on port 3001 (or 5173).

### Step 4: Try login/signup again

Go to your browser and try logging in or signing up. It should work now!

## Common Issues

### Issue 1: "Port 3000 already in use"
**Solution:** Another process is using port 3000. Either:
- Close the other process, OR
- Change PORT in your `.env` file to 3002 (and update frontend API URL)

### Issue 2: Server starts but shows database errors
**Solution:** Run the database initialization:
```bash
npm run db:init
```

### Issue 3: "Connection refused" errors
**Solution:** The backend server is not running. Start it with `npm start`

### Issue 4: Still seeing 500 errors
**Solution:** Check the server terminal for error messages. The error.log file also contains detailed error information.

## Testing the API Directly

To verify the backend is working, you can test it directly:

```bash
# Test login endpoint (replace with your credentials)
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@example.com\",\"password\":\"yourpassword\"}"
```

If this works but the browser doesn't, it's a frontend/CORS issue.

## Still Not Working?

1. **Check error.log file** - Look for the latest errors
2. **Check server terminal** - Look for error messages when you try to login
3. **Verify database connection** - Run `npm run db:verify`
4. **Restart everything** - Stop both servers, restart backend first, then frontend



