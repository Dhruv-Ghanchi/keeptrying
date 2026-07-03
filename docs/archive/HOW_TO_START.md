# How to Start the Servers

## Option 1: Double-Click the Batch Files (Easiest!)

1. **Double-click `start-backend.bat`** - This starts the backend server
2. **Double-click `start-frontend.bat`** in a separate window - This starts the frontend server

That's it! The batch files will open in separate windows automatically.

---

## Option 2: Using PowerShell

If you're using PowerShell, you need to use `.\` before the filename:

### Start Backend:
```powershell
.\start-backend.bat
```

### Start Frontend (in a NEW PowerShell window):
```powershell
.\start-frontend.bat
```

---

## Option 3: Using Command Prompt (cmd)

Just run:
```cmd
start-backend.bat
```

---

## Option 4: Manual Start

### Terminal 1 - Backend:
```bash
cd "C:\Users\Ghanchi\Desktop\Odoo GlobeTrotter"
npm start
```

### Terminal 2 - Frontend:
```bash
cd "C:\Users\Ghanchi\Desktop\Odoo GlobeTrotter\frontend"
npm run dev
```

---

## Quick Reference

| Method | Backend Command | Frontend Command |
|--------|----------------|------------------|
| **Double-click** | Double-click `start-backend.bat` | Double-click `start-frontend.bat` |
| **PowerShell** | `.\start-backend.bat` | `.\start-frontend.bat` |
| **Command Prompt** | `start-backend.bat` | `start-frontend.bat` |
| **Manual** | `npm start` | `cd frontend && npm run dev` |

---

## Important Notes

1. **Keep both terminal windows open** - Closing them stops the servers
2. **Start backend first** - The frontend needs the backend to be running
3. **Wait a few seconds** after starting backend before using the frontend

