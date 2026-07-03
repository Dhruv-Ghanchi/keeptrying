# GlobeTrotter 🌍

> Enterprise-grade travel planning platform built on a modern microservices architecture.

[![GitLab CI/CD](https://img.shields.io/badge/CI/CD-GitLab-orange?logo=gitlab)](https://gitrepo.futurescapetech.com/developers/odoo-globe-trotter)
[![Docker](https://img.shields.io/badge/Docker-Compose-blue?logo=docker)](./docker-compose.yml)
[![Keycloak](https://img.shields.io/badge/Auth-Keycloak-green?logo=keycloak)](https://www.keycloak.org/)
[![Kong](https://img.shields.io/badge/Gateway-Kong-blue)](https://konghq.com/)

---

## Architecture Overview

```
Browser (React + Vite)
        │
        │ HTTPS :3001
        ▼
┌─────────────────┐
│    Frontend     │  React 18, Vite, TailwindCSS
│  (port 3001)    │  Keycloak OIDC authentication
└────────┬────────┘
         │ API calls to :8000
         ▼
┌─────────────────┐
│  Kong Gateway   │  API Gateway, JWT validation,
│  (port 8000)    │  rate limiting, routing
└────────┬────────┘
         │ proxied to :3000
         ▼
┌─────────────────┐
│    Backend      │  Node.js + Express
│  (port 3000)    │  REST API, RBAC, business logic
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌───────┐  ┌──────────┐
│  PG   │  │ Keycloak │
│:5432  │  │  :8080   │
└───────┘  └──────────┘
PostgreSQL   Identity Provider
```

---

## Quick Start (Local Development)

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (v24+)
- [Git](https://git-scm.com/)

### 1. Clone the repository

```bash
git clone https://gitrepo.futurescapetech.com/developers/odoo-globe-trotter.git
cd odoo-globe-trotter
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env with your local values (see .env.example for reference)
```

### 3. Start all services

```bash
docker compose up -d
```

### 4. Access the application

| Service    | URL                                 |
|------------|-------------------------------------|
| Frontend   | http://localhost:3001               |
| Kong API   | http://localhost:8000/api           |
| Keycloak   | http://localhost:8080               |
| Kong Admin | http://localhost:8001               |

### 5. Health check

```bash
docker compose ps           # all containers should be "healthy"
curl http://localhost:8000/api/health
```

---

## Services

| Service    | Image / Source          | Purpose                            |
|------------|-------------------------|------------------------------------|
| `postgres` | `postgres:16-alpine`    | Primary database                   |
| `keycloak` | `keycloak:25.0`         | OIDC Identity Provider & RBAC      |
| `backend`  | `./apps/backend`        | REST API (Node.js + Express)       |
| `kong`     | `kong:3.7`              | API Gateway (declarative mode)     |
| `frontend` | `./apps/frontend`       | React SPA (Vite + TailwindCSS)     |

---

## Project Structure

```
odoo-globe-trotter/
├── apps/
│   ├── backend/          # Node.js Express API
│   │   ├── controllers/  # Route handlers
│   │   ├── middleware/   # Auth, validation, error handling
│   │   ├── routes/       # Express router definitions
│   │   ├── services/     # Business logic layer
│   │   ├── config/       # DB, app configuration
│   │   └── Dockerfile
│   └── frontend/         # React + Vite SPA
│       ├── src/
│       │   ├── components/
│       │   ├── context/
│       │   ├── hooks/
│       │   ├── pages/
│       │   └── services/
│       └── Dockerfile
├── docker/
│   ├── kong/kong.yml     # Kong declarative config
│   └── postgres/         # PostgreSQL init scripts
├── docs/                 # Architecture & API documentation
├── .env.example          # Environment variable template
├── .gitlab-ci.yml        # GitLab CI/CD pipeline
├── docker-compose.yml    # Full stack orchestration
└── nx.json               # Nx workspace configuration
```

---

## CI/CD Pipeline

The GitLab pipeline runs automatically on every push:

| Stage      | Job(s)                        | Description                        |
|------------|-------------------------------|------------------------------------|
| `validate` | `validate:workspace`          | File presence & git hygiene checks |
| `install`  | `install:backend/frontend`    | npm install for each app           |
| `lint`     | `lint:backend/frontend`       | ESLint (non-fatal for missing cfg) |
| `build`    | `build:frontend/backend`      | Vite build + syntax check          |
| `test`     | `test:backend/frontend`       | Unit tests (pass-with-no-tests)    |
| `docker`   | `docker:build`                | Build both Docker images           |
| `security` | `security:secrets`            | Scan for committed secrets         |
| `deploy`   | `deploy:production`           | SSH deploy to production server    |
| `verify`   | `verify:health`               | Post-deploy health checks          |

### Required GitLab CI/CD Variables (Protected)

Set these in **Settings → CI/CD → Variables**:

| Variable                 | Description                                      |
|--------------------------|--------------------------------------------------|
| `DEPLOY_HOST`            | Production server IP / hostname                  |
| `DEPLOY_USER`            | SSH username                                     |
| `DEPLOY_SSH_KEY`         | Private SSH key for deployment                   |
| `DEPLOY_PATH`            | App directory on server (e.g. `/opt/globetrotter`) |
| `VITE_API_URL`           | Production API URL (e.g. `http://server:8000/api`) |
| `VITE_KEYCLOAK_URL`      | Production Keycloak realm URL                    |
| `DB_PASSWORD`            | Production database password                     |
| `KEYCLOAK_ADMIN_PASSWORD`| Production Keycloak admin password               |

---

## API Endpoints

All API calls go through Kong Gateway at `http://localhost:8000/api`.

| Method | Endpoint                          | Auth | Description                  |
|--------|-----------------------------------|------|------------------------------|
| GET    | `/api/health`                     | ❌   | Backend health check         |
| GET    | `/api/trips`                      | ✅   | List user's trips            |
| POST   | `/api/trips`                      | ✅   | Create a new trip            |
| GET    | `/api/trips/:id`                  | ✅   | Get trip details             |
| PUT    | `/api/trips/:id`                  | ✅   | Update trip                  |
| DELETE | `/api/trips/:id`                  | ✅   | Delete trip                  |
| GET    | `/api/trips/:id/activities`       | ✅   | List activities for trip     |
| POST   | `/api/trips/:id/activities`       | ✅   | Add activity to trip         |
| PUT    | `/api/activities/:id`             | ✅   | Update activity              |
| DELETE | `/api/activities/:id`             | ✅   | Delete activity              |

---

## Authentication

Authentication uses **Keycloak OIDC** (Authorization Code Flow + PKCE).

- Login redirects to Keycloak
- Token stored in memory (oidc-client-ts)
- Kong validates JWT on every API request
- Backend extracts Keycloak `sub` UUID as `user_id`

**Default Keycloak Admin**: `admin` / see `.env`  
**Default Realm**: `globetrotter`

---

## License

This project is proprietary software developed for FutureScapeTech.  
© 2026 FutureScapeTech. All rights reserved.
