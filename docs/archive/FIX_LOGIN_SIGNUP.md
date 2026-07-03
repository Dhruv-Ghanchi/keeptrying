# Fix Login/Signup Issues

## The Problem

If you're getting errors when trying to login or signup, it's usually because the database schema is missing required columns (`full_name`, `avatar_url`, `preferences`).

This happens when:
- The database was created with an older schema
- Tables were created without all required columns
- Database was reset/recreated

## Quick Fix (One Command)

Run this command to fix the database schema:

```bash
npm run db:init
```

Or:

```bash
node scripts/init-database.js
```

This script will:
1. ✅ Check if all tables exist
2. ✅ Create tables if they're missing
3. ✅ Add missing columns if tables exist but are incomplete
4. ✅ Verify everything is correct

## After Running the Fix

1. Start your backend server:
   ```bash
   npm start
   ```
   or
   ```bash
   node server.js
   ```

2. Start your frontend (in a separate terminal):
   ```bash
   cd frontend
   npm run dev
   ```

3. Try signing up/login again - it should work now!

## Available Database Commands

- `npm run db:init` - Initialize/fix database schema (recommended)
- `npm run db:verify` - Verify database schema is correct
- `npm run db:create` - Create all tables from scratch (WARNING: deletes existing data)
- `npm run db:fix-columns` - Add missing columns only

## Why This Keeps Happening

If this issue keeps occurring every time you run the project, it might be because:

1. **Database is being reset** - Check if you have any scripts that drop/recreate tables
2. **Multiple databases** - Make sure you're connecting to the same database every time
3. **Wrong .env file** - Verify your `.env` file points to the correct database

## Prevention

Before starting the server, always run:

```bash
npm run db:init
```

Or use the `setup-and-start.bat` file which does this automatically.



