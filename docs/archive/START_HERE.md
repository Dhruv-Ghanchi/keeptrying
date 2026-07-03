# 🚀 START HERE - Fix Connection Errors

## The Problem
You're seeing `ERR_CONNECTION_REFUSED` because **the backend server is not running**.

## Quick Fix (3 Steps)

### Step 1: Create/Check .env File

Create a file named `.env` in the root folder (`C:\Users\Ghanchi\Desktop\Odoo GlobeTrotter\.env`) with this content:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=travel_planner
DB_USER=postgres
DB_PASSWORD=YOUR_POSTGRES_PASSWORD_HERE

JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRES_IN=7d

CORS_ORIGIN=http://localhost:5173
```

**⚠️ IMPORTANT:** Replace `YOUR_POSTGRES_PASSWORD_HERE` with your actual PostgreSQL password!

### Step 2: Start the Backend Server

**Option A: Use the batch file (Easiest)**
- Double-click `setup-and-start.bat`
- It will check everything and start the server

**Option B: Manual start**
1. Open Command Prompt or PowerShell
2. Navigate to the project folder:
   ```bash
   cd "C:\Users\Ghanchi\Desktop\Odoo GlobeTrotter"
   ```
3. Start the server:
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

**⚠️ KEEP THIS TERMINAL WINDOW OPEN!** The server must stay running.

### Step 3: Try Signup/Login Again

Go back to your browser and try signing up. It should work now!

---

## If You See Database Errors

### Create Database Tables

If the server starts but shows database errors, run:

```bash
node create-tables.js
```

This will create all required tables (users, trips, activities).

### Check Database Connection

Run the diagnostic script:

```bash
node diagnose-signup.js
```

This will tell you exactly what's wrong with your database setup.

---

## Common Issues

### ❌ "Port 3000 already in use"
**Solution:** Another program is using port 3000. Either:
- Close the other program, OR
- Change `PORT=3001` in your `.env` file (and update frontend API URL)

### ❌ "Database connection failed"
**Solutions:**
1. Make sure PostgreSQL is running (check Windows Services)
2. Verify your `.env` file has the correct database password
3. Make sure the database `travel_planner` exists:
   ```sql
   CREATE DATABASE travel_planner;
   ```

### ❌ "Cannot find module"
**Solution:** Install dependencies:
```bash
npm install
```

---

## Still Having Issues?

1. **Check the server terminal** - Look for error messages
2. **Check browser console** - Look for specific error messages
3. **Verify PostgreSQL is running:**
   - Press `Win + R`
   - Type `services.msc`
   - Look for "PostgreSQL" service
   - Make sure it's "Running"

---

## Summary

1. ✅ Create `.env` file with your database password
2. ✅ Run `node server.js` (keep terminal open)
3. ✅ Try signup/login in browser
4. ✅ If database errors, run `node create-tables.js`

**The server MUST be running for the app to work!**




