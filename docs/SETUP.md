# GlobeTrotter — Setup Guide

Authoritative setup instructions for local development. For product context see `PRODUCT_REQUIREMENTS_DOCUMENT.md`.

---

## Prerequisites

- **Node.js** 18 or later
- **PostgreSQL** installed and running
- **npm** (included with Node.js)

---

## 1. Clone and install

```bash
# Backend dependencies (repository root)
npm install

# Frontend dependencies
cd frontend
npm install
cd ..
```

---

## 2. Database

Create the database (PostgreSQL superuser or `createdb`):

```bash
createdb -U postgres travel_planner
```

Initialize schema (creates `users`, `trips`, `activities`):

```bash
npm run db:init
```

Verify schema:

```bash
npm run db:verify
```

**Note:** `scripts/init-database.js` is the canonical schema source. The root `schema.sql` file contains PostgreSQL grant statements only.

### Optional scripts

| Command | Purpose |
|---------|---------|
| `npm run db:create` | Recreate all tables (destructive) via `create-tables.js` |
| `npm run db:fix-columns` | Add missing user profile columns |
| `npm run seed:test-user` | Create `test@example.com` / `password123` |

---

## 3. Environment variables

Create `.env` in the repository root:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=travel_planner
DB_USER=postgres
DB_PASSWORD=your_postgres_password

JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=7d

CORS_ORIGIN=http://localhost:3001
```

Or run the helper (then edit `DB_PASSWORD`):

```bash
node scripts/dev/create-env-file.js
```

---

## 4. Start the application

### Option A — Two terminals

**Terminal 1 — Backend (port 3000):**

```bash
npm run dev
```

**Terminal 2 — Frontend (port 3001):**

```bash
cd frontend
npm run dev
```

Open [http://localhost:3001](http://localhost:3001)

### Option B — Windows batch files

- `start-backend.bat` — API server
- `start-frontend.bat` — Vite dev server
- `setup-and-start.bat` — Combined setup helper

---

## 5. Verify

| Check | URL / command |
|-------|----------------|
| API health | `GET http://localhost:3000/api/health` |
| API root | `GET http://localhost:3000/` |
| Frontend | `http://localhost:3001` |
| Dev diagnostics | `node scripts/dev/diagnose-server.js` |

---

## 6. Docker Enterprise Stack (Phase 0)

Run PostgreSQL, Keycloak, Kong, backend, and frontend together:

```bash
docker compose up --build
```

This stack uses one shared Docker network (`globetrotter-network`) and persistent volumes for PostgreSQL and Keycloak.

### Docker URLs

| Service | URL |
|---------|-----|
| Frontend | `http://localhost:3001` |
| Kong Proxy | `http://localhost:8000` |
| Keycloak | `http://localhost:8080` |
| Backend via Kong health | `http://localhost:8000/api/health` |

### Docker checks

```bash
docker compose ps
docker compose logs --tail=100
```

Stop stack:

```bash
docker compose down
```

Stop and remove persisted data (destructive):

```bash
docker compose down -v
```

---

## 7. Project structure (summary)

```text
├── app.js, server.js          # Express application
├── config/                    # Environment & database pool
├── controllers/               # HTTP handlers
├── middleware/                # Auth, validation, errors
├── routes/                    # API route definitions
├── services/                  # Business logic & SQL
├── scripts/                   # Database & dev utilities
├── docs/                      # Product & engineering documentation
└── frontend/
    └── src/
        ├── pages/             # Route-level screens
        ├── components/        # Reusable UI & feature widgets
        ├── components/layout/ # Header, ProtectedRoute
        ├── context/           # AuthContext
        ├── services/          # API clients
        └── utils/             # Shared helpers
```

---

## Troubleshooting

| Symptom | Action |
|---------|--------|
| `Database tables not found` | Run `npm run db:init` |
| `ECONNREFUSED` on API | Start backend; check `DB_*` in `.env` |
| Login network error | Ensure backend on 3000; frontend proxy targets 3000 |
| Port in use | Change `PORT` in `.env` or stop conflicting process |

Historical troubleshooting notes are archived in `docs/archive/`.

---

*For API details see `API_DOCUMENTATION.md`. For architecture see `PROJECT_STRUCTURE.md`.*
