# GlobeTrotter — Keycloak & Kong Implementation Plan

**Document version:** 1.0  
**Status:** Proposed — awaiting architectural approval  
**Prerequisites:** `ENTERPRISE_ARCHITECTURE.md`, `ENTERPRISE_ARCHITECTURE_GRAPH.md`  
**Principle:** Phased delivery with rollback at every stage; no big-bang cutover.

---

## Plan Overview

| Phase | Name | Duration (est.) | Depends on |
|-------|------|-----------------|------------|
| 1 | Docker Infrastructure | 3–5 days | — |
| 2 | Keycloak Installation | 2–3 days | Phase 1 |
| 3 | Realm Configuration | 2–3 days | Phase 2 |
| 4 | OAuth Clients | 2 days | Phase 3 |
| 5 | Roles | 1–2 days | Phase 3 |
| 6 | Users & Migration | 3–5 days | Phase 4, 5 |
| 7 | Backend Integration | 5–7 days | Phase 6 |
| 8 | Frontend Integration | 5–7 days | Phase 4, 7 |
| 9 | Kong Installation | 2–3 days | Phase 1 |
| 10 | Kong Authentication | 3–5 days | Phase 7, 9 |
| 11 | Kong Authorization & Policies | 3–4 days | Phase 10 |
| 12 | Testing & Production Readiness | 5–7 days | Phase 8, 11 |

**Total estimate:** 6–10 weeks (1–2 senior engineers)

**Feature flag:** `USE_KEYCLOAK_AUTH=true|false` controls migration; default `false` until Phase 12 sign-off.

---

# Phase 1 — Docker Infrastructure

## Objective

Establish reproducible local and CI infrastructure for PostgreSQL, Keycloak, Kong, and the existing Express API on a shared Docker network.

## Files Affected

| Action | Path |
|--------|------|
| **Create** | `docker/docker-compose.enterprise.yml` |
| **Create** | `docker/.env.enterprise.example` |
| **Create** | `docker/networks/README.md` (optional) |
| **Update** | `docs/SETUP.md` — add enterprise stack section |
| **Update** | `README.md` — link to enterprise setup |
| **Update** | `.gitignore` — `docker/.env.enterprise` |

## Configuration Changes

```yaml
# docker/docker-compose.enterprise.yml (conceptual services)
services:
  postgres:
    image: postgres:16
    environment:
      POSTGRES_MULTIPLE_DATABASES: travel_planner,keycloak
    volumes:
      - pg_data:/var/lib/postgresql/data
    networks: [globetrotter-net]

  keycloak:
  # Phase 2 — placeholder service definition

  kong:
  # Phase 9 — placeholder

  api:
    build: ..
    environment:
      DB_HOST: postgres
      NODE_ENV: development
    networks: [globetrotter-net]
    # NO ports published to host — internal only after Phase 10

  # Optional: frontend in Docker for CI only
```

```env
# docker/.env.enterprise.example
COMPOSE_PROJECT_NAME=globetrotter-enterprise
POSTGRES_USER=postgres
POSTGRES_PASSWORD=changeme
KC_ADMIN_USER=admin
KC_ADMIN_PASSWORD=changeme
KONG_ADMIN_TOKEN=changeme
```

## Dependencies

- Docker Desktop or Docker Engine 24+
- Docker Compose v2
- Existing `package.json` / `frontend/package.json` unchanged in this phase

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Port conflicts (5432, 8080, 8000) | Document port matrix; env overrides |
| Windows Docker volume performance | Use named volumes; WSL2 backend |
| Postgres multi-DB init | Use init script or separate CREATE DATABASE |

## Testing Strategy

- `docker compose -f docker/docker-compose.enterprise.yml up postgres` — healthy
- Connect with `psql` to both databases
- `npm run db:init` against Docker postgres from host

## Rollback Plan

- `docker compose down -v` removes volumes (dev only)
- Developers continue using bare-metal `docs/SETUP.md` flow

## Success Criteria

- [ ] Single command starts PostgreSQL with `travel_planner` and `keycloak` databases
- [ ] Express connects to Docker postgres from host (published 5432 for dev)
- [ ] Documented in `docs/SETUP.md` under "Enterprise stack"

## Suggested Implementation Order

1. Create `docker/` directory structure
2. Postgres service + init script for two databases
3. Verify existing app works against Docker DB
4. Add `.env.enterprise.example`
5. Document startup commands

## Review Checkpoint

**CP1:** DevOps review — network isolation plan approved before Phase 9 publishes Kong.

---

# Phase 2 — Keycloak Installation

## Objective

Run Keycloak in Docker, accessible at `http://localhost:8080`, with admin console and dedicated database.

## Files Affected

| Action | Path |
|--------|------|
| **Update** | `docker/docker-compose.enterprise.yml` — keycloak service |
| **Create** | `docker/keycloak/Dockerfile` (optional custom image) |
| **Create** | `docker/keycloak/README.md` |
| **Update** | `docker/.env.enterprise.example` |

## Configuration Changes

```yaml
keycloak:
  image: quay.io/keycloak/keycloak:24.0
  command: start-dev  # dev only; use 'start' + HTTPS in prod
  environment:
    KC_DB: postgres
    KC_DB_URL: jdbc:postgresql://postgres:5432/keycloak
    KC_DB_USERNAME: postgres
    KC_DB_PASSWORD: ${POSTGRES_PASSWORD}
    KEYCLOAK_ADMIN: ${KC_ADMIN_USER}
    KEYCLOAK_ADMIN_PASSWORD: ${KC_ADMIN_PASSWORD}
    KC_HOSTNAME: localhost
    KC_HTTP_PORT: 8080
  ports:
    - "8080:8080"
  depends_on: [postgres]
  networks: [globetrotter-net]
```

**Production note:** Use `start` with `KC_HOSTNAME`, TLS certs, and `start-dev` disabled.

## Dependencies

- Phase 1 PostgreSQL with `keycloak` database

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Keycloak slow start (~60s) | `depends_on` + healthcheck |
| Dev mode insecure | Document; never use `start-dev` in production |
| Wrong JDBC URL | Test admin login before Phase 3 |

## Testing Strategy

- Open `http://localhost:8080/admin` — admin console loads
- Create manual test realm (deleted in Phase 3)
- Health: `GET /health/ready` (Keycloak 17+)

## Rollback Plan

- Remove keycloak service from compose
- App continues using legacy JWT auth

## Success Criteria

- [ ] Keycloak admin console accessible
- [ ] Keycloak DB persists across container restart
- [ ] Health check passes in compose

## Suggested Implementation Order

1. Add Keycloak service to compose
2. Configure JDBC to `keycloak` DB
3. Wait for readiness; verify admin login
4. Document admin URL and credentials (env only)

## Review Checkpoint

**CP2:** Security review — admin password policy, admin console not exposed in production without IP allowlist.

---

# Phase 3 — Realm Configuration

## Objective

Create the `globetrotter` realm with token lifetimes, password policies, and security settings as code.

## Files Affected

| Action | Path |
|--------|------|
| **Create** | `docker/keycloak/realm-export/globetrotter-realm.json` |
| **Create** | `docker/keycloak/import-realm.sh` |
| **Update** | `docker/docker-compose.enterprise.yml` — mount import volume |
| **Create** | `docs/keycloak/REALM_SETTINGS.md` |

## Configuration Changes

**Realm: `globetrotter`**

| Setting | Value | Rationale |
|---------|-------|-----------|
| Access token lifespan | 15 minutes | Short-lived; PROJECT_ANALYSIS XSS mitigation |
| SSO session idle | 30 minutes | Enterprise session timeout |
| SSO session max | 10 hours | Working day |
| Refresh token max reuse | 0 | Rotation enabled |
| Registration allowed | true (dev) / false (prod) | PRD signup flow |
| Brute force detection | ON | Replace custom rate limit on login |
| Password policy | length(8) + digits(1) | Stronger than current min 6 |
| SSL required | external (prod) | HTTPS enforcement |

**Export workflow:**

```bash
# After manual realm setup in dev, export for IaC:
docker exec keycloak /opt/keycloak/bin/kc.sh export \
  --dir /opt/keycloak/data/export --realm globetrotter
```

## Dependencies

- Phase 2 Keycloak running

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Realm import overwrites manual changes | Git-versioned JSON; import only on fresh deploy |
| Token lifetimes too aggressive | Tune based on UX testing in Phase 8 |

## Testing Strategy

- Realm visible in admin console
- Token endpoint returns 404 for wrong realm (negative test)
- Export JSON committed to git

## Rollback Plan

- Delete realm in admin console
- Re-import previous export from git tag

## Success Criteria

- [ ] `globetrotter` realm exists with documented settings
- [ ] Realm JSON in `docker/keycloak/realm-export/`
- [ ] `REALM_SETTINGS.md` matches configuration

## Suggested Implementation Order

1. Create realm manually in admin console (reference)
2. Configure token lifetimes and password policy
3. Export realm JSON
4. Create import script for repeatable setup
5. Test fresh `docker compose up` imports realm

## Review Checkpoint

**CP3:** Security sign-off on token lifetimes and password policy.

---

# Phase 4 — OAuth Clients

## Objective

Register OAuth 2.0 / OIDC clients for web (now) and mobile/admin (future).

## Files Affected

| Action | Path |
|--------|------|
| **Update** | `docker/keycloak/realm-export/globetrotter-realm.json` |
| **Create** | `frontend/src/auth/oidcConfig.js` |
| **Create** | `docs/keycloak/CLIENTS.md` |

## Client Definitions

### `globetrotter-web` (Phase 8 uses this)

| Setting | Value |
|---------|-------|
| Client type | Public |
| Standard flow | ON |
| PKCE | S256 required |
| Valid redirect URIs | `http://localhost:3001/*`, prod URL |
| Valid post logout redirect | `http://localhost:3001/*` |
| Web origins | `http://localhost:3001` |
| Client scopes | `openid`, `profile`, `email` |

### `globetrotter-mobile` (future)

- Public + PKCE
- Redirect: custom URL scheme `globetrotter://callback`

### `globetrotter-admin` (future)

- Public + PKCE
- Redirect: `http://localhost:3002/*`

### `globetrotter-service` (future — machine-to-machine)

- Confidential client
- Service accounts enabled
- Client credentials grant for batch jobs

```javascript
// frontend/src/auth/oidcConfig.js (conceptual)
export const oidcConfig = {
  authority: import.meta.env.VITE_KEYCLOAK_ISSUER,
  client_id: 'globetrotter-web',
  redirect_uri: `${window.location.origin}/auth/callback`,
  post_logout_redirect_uri: window.location.origin,
  scope: 'openid profile email',
  response_type: 'code',
};
```

## Environment Variables (new)

```env
VITE_KEYCLOAK_ISSUER=http://localhost:8080/realms/globetrotter
VITE_KEYCLOAK_CLIENT_ID=globetrotter-web
VITE_API_URL=http://localhost:8000/api
```

## Dependencies

- Phase 3 realm

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Redirect URI mismatch | Exact match including trailing paths |
| CORS errors | Configure Web origins on client |

## Testing Strategy

- Keycloak "Evaluate" client config
- Manual authorization URL in browser returns login page
- Invalid redirect URI rejected

## Rollback Plan

- Disable client in Keycloak admin

## Success Criteria

- [ ] `globetrotter-web` client in realm export
- [ ] `oidcConfig.js` matches client settings
- [ ] `CLIENTS.md` documents all clients

## Suggested Implementation Order

1. Create `globetrotter-web` in admin console
2. Add to realm export
3. Create `oidcConfig.js` (not wired yet)
4. Document clients

## Review Checkpoint

**CP4:** Frontend lead confirms redirect URIs match Vite dev server and production CDN URL.

---

# Phase 5 — Roles

## Objective

Define realm roles and map them to JWT claims for Kong ACL and future admin features.

## Files Affected

| Action | Path |
|--------|------|
| **Update** | `docker/keycloak/realm-export/globetrotter-realm.json` |
| **Create** | `middleware/auth/roles.js` (stub) |
| **Create** | `docs/keycloak/ROLES.md` |

## Role Definitions

| Role | Assigned to | Purpose |
|------|-------------|---------|
| `traveller` | All registered users (default) | Standard trip/activity access |
| `admin` | Operations team | Future admin dashboard, user management APIs |

**Default realm role:** `traveller` (auto-assign on registration)

**JWT claim path:** `realm_access.roles` or `resource_access.globetrotter-web.roles`

```javascript
// middleware/auth/roles.js (future)
export const requireRole = (role) => (req, res, next) => {
  if (!req.user?.roles?.includes(role)) {
    return next(new AppError('Forbidden', 403));
  }
  next();
};
```

**Important (per ENTERPRISE_ARCHITECTURE.md):** Roles do **not** replace trip ownership checks.

## Dependencies

- Phase 3 realm

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Role bloat | Start with two roles only |
| Admin role over-provisioned | Assign manually in Keycloak admin |

## Testing Strategy

- Assign `admin` to test user
- Decode JWT at jwt.io — roles present
- User without `admin` fails `requireRole('admin')` (Phase 7)

## Rollback Plan

- Remove role assignments in Keycloak

## Success Criteria

- [ ] Roles in realm export
- [ ] Default `traveller` on new users
- [ ] `ROLES.md` documents role matrix

## Suggested Implementation Order

1. Create roles in Keycloak
2. Configure default role mapper
3. Export realm
4. Stub `roles.js` middleware

## Review Checkpoint

**CP5:** Product owner confirms role names align with PRD future admin scope.

---

# Phase 6 — Users & Migration

## Objective

Migrate existing `users` table records to Keycloak and link via `keycloak_sub`.

## Files Affected

| Action | Path |
|--------|------|
| **Create** | `scripts/migrate-users-to-keycloak.js` |
| **Create** | `scripts/init-database.js` update — add `keycloak_sub` column |
| **Update** | `services/userService.js` — `findByKeycloakSub`, `provisionUser` |
| **Create** | `docs/keycloak/USER_MIGRATION.md` |

## Database Migration

```sql
ALTER TABLE users ADD COLUMN IF NOT EXISTS keycloak_sub VARCHAR(36) UNIQUE;
CREATE INDEX IF NOT EXISTS idx_users_keycloak_sub ON users(keycloak_sub);
-- password_hash nullable after migration complete
```

## Migration Script Logic

1. Read all users from `travel_planner.users`
2. For each user:
   - Create Keycloak user via Admin REST API (email, temporary password)
   - Or: trigger "execute actions email" for password reset
   - Store returned Keycloak `id` in `users.keycloak_sub`
3. Log failures; idempotent on re-run (skip if `keycloak_sub` set)

## Keycloak Admin API

```text
POST /admin/realms/globetrotter/users
GET  /admin/realms/globetrotter/users?email=...
PUT  /admin/realms/globetrotter/users/{id}/execute-actions-email
     ["UPDATE_PASSWORD"]
```

## Dependencies

- Phases 3, 4, 5
- Keycloak admin credentials in env (migration script only)

## Potential Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Password cannot be migrated (bcrypt → Keycloak) | Users must reset password | Email action; communicate cutover |
| Duplicate emails | Migration failure | Pre-flight duplicate check |
| Keycloak user exists, DB row missing | Orphan | JIT provisioning in Phase 7 |

## Testing Strategy

- Migrate `test@example.com` seed user
- Verify `keycloak_sub` populated
- Login via Keycloak with new password
- Re-run script — idempotent

## Rollback Plan

- Clear `keycloak_sub` column
- Delete migrated users from Keycloak (script)
- Legacy auth still works if Phase 7 not deployed

## Success Criteria

- [ ] Migration script runs without errors on dev dataset
- [ ] 100% users have `keycloak_sub` OR documented exceptions
- [ ] `USER_MIGRATION.md` runbook complete

## Suggested Implementation Order

1. DB migration for `keycloak_sub`
2. Migration script (dry-run mode)
3. Test with seed user
4. Full dev migration
5. Document production cutover window

## Review Checkpoint

**CP6:** Stakeholder approval for password reset communication to users.

---

# Phase 7 — Backend Integration

## Objective

Replace custom JWT issuance/validation with Keycloak JWKS validation and JIT user provisioning.

## Files Affected

| Action | Path |
|--------|------|
| **Create** | `auth/jwksAuth.js` |
| **Create** | `auth/keycloak.js` |
| **Create** | `auth/roles.js` |
| **Update** | `middleware/auth.js` — delegate to `jwksAuth` or replace |
| **Deprecate** | `utils/jwt.js` — `generateToken` (keep until flag removed) |
| **Update** | `controllers/authController.js` — guard login/signup behind flag |
| **Update** | `routes/authRoutes.js` — deprecate login/signup routes |
| **Update** | `services/userService.js` |
| **Update** | `config/config.js` |
| **Create** | `.env.example` — Keycloak vars |

## Configuration Changes

```env
KEYCLOAK_ISSUER=http://localhost:8080/realms/globetrotter
KEYCLOAK_JWKS_URI=http://localhost:8080/realms/globetrotter/protocol/openid-connect/certs
KEYCLOAK_AUDIENCE=globetrotter-web
USE_KEYCLOAK_AUTH=true
```

```javascript
// auth/jwksAuth.js — conceptual flow
// 1. Extract Bearer token
// 2. Decode header.kid
// 3. Get signing key from JWKS (cached)
// 4. jwt.verify(token, publicKey, { issuer, audience })
// 5. findByKeycloakSub(sub) || provisionUser(claims)
// 6. req.user = { userId, keycloakSub, email, roles }
```

## Libraries

Add to `package.json`:

```json
"jwks-rsa": "^3.1.0",
"jsonwebtoken": "^9.0.2"  // existing — verify only
```

## Route Changes

| Route | Action |
|-------|--------|
| `POST /api/auth/login` | Return 410 Gone when `USE_KEYCLOAK_AUTH=true` |
| `POST /api/auth/signup` | Return 410 Gone when `USE_KEYCLOAK_AUTH=true` |
| `GET /api/auth/me` | Derive user from JWT claims or keep for profile sync |
| `GET/PUT /api/auth/profile` | Keep — business profile data |
| `PUT /api/auth/change-password` | Deprecate — redirect to Keycloak account console |
| All `/api/trips`, `/api/activities` | Unchanged handlers; new auth middleware |

## Dependencies

- Phase 6 user migration
- Keycloak issuing valid tokens (Phase 4 manual test)

## Potential Risks

| Risk | Mitigation |
|------|------------|
| JWKS fetch failure | Cache + fallback TTL; health check |
| `sub` not mapped | JIT provisioning |
| Breaking mobile/clients still on legacy JWT | Feature flag |

## Testing Strategy

- Unit: `jwksAuth` with mocked JWKS
- Integration: valid Keycloak token → `GET /api/trips` 200
- Integration: expired token → 401
- Integration: valid token, wrong `aud` → 401
- Regression: ownership checks still enforce 403 for other user's trip

## Rollback Plan

- Set `USE_KEYCLOAK_AUTH=false`
- `middleware/auth.js` reverts to `JWT_SECRET` verification
- Re-enable login/signup routes

## Success Criteria

- [ ] All protected routes accept Keycloak RS256 tokens
- [ ] `req.user.userId` populated correctly for service layer
- [ ] Legacy login disabled when flag true
- [ ] No regression in trip/activity/budget CRUD tests

## Suggested Implementation Order

1. Add Keycloak config to `config.js`
2. Implement `jwksAuth.js` with caching
3. Implement JIT provisioning in `userService`
4. Feature flag in `middleware/auth.js`
5. Deprecate login/signup behind flag
6. Integration tests
7. Update `API_DOCUMENTATION.md`

## Review Checkpoint

**CP7:** Backend PR review — ownership checks unchanged in `tripService` / `activityService`.

---

# Phase 8 — Frontend Integration

## Objective

Replace custom Login/Signup with OIDC flow; route all API calls through Kong.

## Files Affected

| Action | Path |
|--------|------|
| **Create** | `frontend/src/auth/oidcService.js` |
| **Update** | `frontend/src/auth/oidcConfig.js` |
| **Update** | `frontend/src/context/AuthContext.jsx` |
| **Update** | `frontend/src/services/apiClient.js` — refresh interceptor |
| **Update** | `frontend/src/App.jsx` — `/auth/callback` route |
| **Create** | `frontend/src/pages/AuthCallback.jsx` |
| **Deprecate** | `frontend/src/pages/Login.jsx` — redirect to Keycloak |
| **Deprecate** | `frontend/src/pages/Signup.jsx` — redirect to Keycloak registration |
| **Update** | `frontend/vite.config.js` — proxy to Kong :8000 |
| **Update** | `frontend/src/config/api.js` |

## OIDC Library

Add dependency (choose one):

```json
"oidc-client-ts": "^3.0.1"
```

Or Keycloak official adapter:

```json
"keycloak-js": "^24.0.0"
```

**Recommendation:** `oidc-client-ts` — standards-based, portable if IdP changes.

## Auth Flow Changes

```text
/login     → redirect to Keycloak (or auto-submit)
/signup    → redirect to Keycloak registration URL
/auth/callback → AuthCallback.jsx exchanges code, sets AuthContext
/logout    → oidcService.logout()
```

## apiClient Refresh Interceptor

```javascript
// On 401: attempt silent refresh via refresh_token
// On refresh failure: redirect to login
// On success: retry original request
```

## Vite Proxy Update

```javascript
// vite.config.js
proxy: {
  '/api': {
    target: 'http://localhost:8000',  // Kong, not Express
    changeOrigin: true,
  },
}
```

## Dependencies

- Phase 4 clients configured
- Phase 7 backend accepts Keycloak tokens
- Phase 10 Kong routing (or temporary direct Express for parallel testing)

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Callback route breaks deep links | Preserve `state` param for return URL |
| Token storage XSS | Memory-only access token; document CSP |
| UX regression vs custom login | Keycloak theme (Roadmap Phase 2 design tokens) |

## Testing Strategy

- E2E: login → dashboard → create trip → logout
- E2E: refresh token flow (wait for expiry or mock)
- E2E: protected route redirects when unauthenticated
- Manual: `/public/trips/:id` works without login

## Rollback Plan

- Feature flag `VITE_USE_KEYCLOAK_AUTH=false` restores Login.jsx flow
- Revert proxy to Express :3000

## Success Criteria

- [ ] No calls to `POST /api/auth/login` from frontend
- [ ] API calls go to Kong URL
- [ ] Session survives page refresh (silent renew)
- [ ] Logout clears Keycloak SSO session

## Suggested Implementation Order

1. Add oidc library + `oidcService.js`
2. Create `AuthCallback.jsx` + route
3. Refactor `AuthContext` for OIDC
4. Update `apiClient` token + refresh
5. Redirect Login/Signup to Keycloak
6. Update vite proxy (after Phase 10)
7. E2E tests

## Review Checkpoint

**CP8:** UX review — login/logout flow acceptable; align with IMPLEMENTATION_ROADMAP Phase 2 design system later.

---

# Phase 9 — Kong Installation

## Objective

Deploy Kong Gateway in DB-less or declarative mode with Admin API secured.

## Files Affected

| Action | Path |
|--------|------|
| **Update** | `docker/docker-compose.enterprise.yml` — kong service |
| **Create** | `docker/kong/kong.yml` — declarative config skeleton |
| **Create** | `docker/kong/Dockerfile` (optional — plugins) |
| **Create** | `docker/kong/README.md` |
| **Update** | `docker/.env.enterprise.example` |

## Configuration Changes

```yaml
kong:
  image: kong:3.6
  environment:
    KONG_DATABASE: "off"
    KONG_DECLARATIVE_CONFIG: /kong/kong.yml
    KONG_PROXY_ACCESS_LOG: /dev/stdout
    KONG_ADMIN_ACCESS_LOG: /dev/stdout
    KONG_PROXY_LISTEN: 0.0.0.0:8000
    KONG_ADMIN_LISTEN: 0.0.0.0:8001
    KONG_ADMIN_TOKEN: ${KONG_ADMIN_TOKEN}
  volumes:
    - ./kong/kong.yml:/kong/kong.yml:ro
  ports:
    - "8000:8000"
    # Do NOT publish 8001 to host in production
  networks: [globetrotter-net]
```

```yaml
# docker/kong/kong.yml (skeleton)
_format_version: "3.0"
services:
  - name: globetrotter-api
    url: http://api:3000
    routes:
      - name: api-route
        paths: ["/api"]
```

## Dependencies

- Phase 1 Docker network
- Express service `api` on internal network

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Kong can't reach Express | Service name `api:3000` on shared network |
| Admin API exposed | Firewall; not published in prod |

## Testing Strategy

- `curl http://localhost:8000/api/health` → 200 via Kong
- Kong Admin API requires token
- `kong config parse docker/kong/kong.yml` validates YAML

## Rollback Plan

- Frontend proxy back to Express :3000
- Stop Kong container

## Success Criteria

- [ ] Kong proxies `/api/health` to Express
- [ ] `kong.yml` in git
- [ ] Express port 3000 NOT published to host (after Phase 10)

## Suggested Implementation Order

1. Add Kong to compose
2. Create minimal `kong.yml` with upstream
3. Verify health check through Kong
4. Document Admin API access (internal only)

## Review Checkpoint

**CP9:** Network diagram in `ENTERPRISE_ARCHITECTURE_GRAPH.md` matches actual compose.

---

# Phase 10 — Kong Authentication

## Objective

Configure Kong to validate Keycloak JWTs before requests reach Express.

## Files Affected

| Action | Path |
|--------|------|
| **Update** | `docker/kong/kong.yml` |
| **Create** | `docs/kong/PLUGINS.md` |
| **Update** | `docker-compose.enterprise.yml` if OIDC plugin needs env |

## Kong Plugin Configuration

**Option A — `jwt` plugin with JWKS** (simpler)

```yaml
plugins:
  - name: jwt
    route: api-route
    config:
      uri_param_names: []
      claims_to_verify: [exp]
      key_claim_name: kid
      # Pre-provision consumer with RS256 public key from JWKS
```

**Option B — `openid-connect` plugin** (richer)

```yaml
plugins:
  - name: openid-connect
    route: api-route
    config:
      issuer: http://keycloak:8080/realms/globetrotter
      auth_methods: [bearer]
      bearer_jwt_auth_enable: true
      bearer_jwt_auth_allowed_auds: [globetrotter-web]
```

**Public route (no JWT):**

```yaml
routes:
  - name: public-api-route
    paths: ["/api/public"]
    plugins: []  # rate limiting only — Phase 11
```

## Dependencies

- Phase 9 Kong running
- Phase 7 backend JWKS validation (defense in depth)
- Keycloak issuing tokens

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Kong JWT plugin vs Keycloak RS256 rotation | Prefer openid-connect with JWKS cache |
| Double validation latency | Acceptable; cache JWKS at both layers |
| Public routes accidentally protected | Separate Kong routes; integration tests |

## Testing Strategy

- Valid token through Kong → 200
- Missing token on `/api/trips` → 401 at Kong (Express never hit)
- Invalid signature → 401 at Kong
- `/api/public/trips/1/itinerary` without token → 200

## Rollback Plan

- Remove JWT plugin from `kong.yml`
- Kong passthrough to Express (Express validates)

## Success Criteria

- [ ] Unauthenticated requests blocked at Kong for protected paths
- [ ] Public paths accessible without token
- [ ] `PLUGINS.md` documents plugin config

## Suggested Implementation Order

1. Choose jwt vs openid-connect (recommend openid-connect)
2. Configure protected route plugin
3. Configure public route without auth
4. Test with curl + Keycloak token
5. Update frontend proxy to Kong

## Review Checkpoint

**CP10:** Security review — no bypass path to Express from public internet.

---

# Phase 11 — Kong Authorization & Policies

## Objective

Add rate limiting, CORS, ACL for admin routes, and request hardening at Kong.

## Files Affected

| Action | Path |
|--------|------|
| **Update** | `docker/kong/kong.yml` |
| **Update** | `docs/kong/PLUGINS.md` |
| **Create** | `routes/adminRoutes.js` (future stub) — optional |

## Plugin Matrix

| Route | Plugins |
|-------|---------|
| `/api/public/*` | rate-limiting (100/min), cors, request-size-limiting |
| `/api/auth/*` (if kept) | rate-limiting (20/min) |
| `/api/upload` | jwt, rate-limiting (10/min), request-size-limiting (5MB) |
| `/api/trips`, `/api/activities` | jwt, rate-limiting (60/min), cors |
| `/api/admin/*` (future) | jwt, acl (admin group), rate-limiting |

```yaml
plugins:
  - name: rate-limiting
    config:
      minute: 60
      policy: local
  - name: cors
    config:
      origins: ["http://localhost:3001"]
      methods: [GET, POST, PUT, DELETE, OPTIONS]
      headers: [Authorization, Content-Type]
      credentials: true
  - name: request-size-limiting
    config:
      allowed_payload_size: 5  # MB, matches multer limit
```

## Express CORS

When Kong handles CORS, simplify Express CORS to internal origins only or disable for requests from Kong (trust edge).

## Dependencies

- Phase 10 JWT validation working

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Rate limit blocks legitimate power users | Tune limits; per-consumer limits later |
| CORS duplicate headers | Disable Express CORS when Kong sets headers |
| ACL misconfiguration blocks all users | Test with traveller role token |

## Testing Strategy

- Burst requests → 429 from Kong
- Wrong Origin → CORS failure in browser
- Upload > 5MB → 413 from Kong
- Admin route without admin role → 403

## Rollback Plan

- Remove plugins from `kong.yml` individually
- Rate limiting falls back to none (document temporary risk)

## Success Criteria

- [ ] Rate limiting active on protected routes
- [ ] CORS works from frontend origin
- [ ] Upload size enforced at gateway
- [ ] Addresses PROJECT_ANALYSIS "No rate limiting" gap

## Suggested Implementation Order

1. CORS plugin
2. Rate limiting on protected routes
3. Request size limiting on upload route
4. ACL stub for future admin routes
5. Load test baseline (optional)

## Review Checkpoint

**CP11:** Security sign-off on rate limit thresholds for production.

---

# Phase 12 — Testing & Production Readiness

## Objective

Validate end-to-end enterprise auth, document production deployment, and remove legacy auth paths.

## Files Affected

| Action | Path |
|--------|------|
| **Create** | `tests/integration/keycloak-auth.test.js` |
| **Create** | `tests/e2e/oidc-login.spec.js` (Playwright) |
| **Create** | `docs/DEPLOYMENT_ENTERPRISE.md` |
| **Update** | `docs/SETUP.md` |
| **Update** | `docs/API_DOCUMENTATION.md` |
| **Remove** (optional) | `utils/jwt.js` generateToken, legacy login code |
| **Update** | `IMPLEMENTATION_ROADMAP.md` — note Phase 4 superseded |

## Test Matrix

| Test | Type | Pass criteria |
|------|------|---------------|
| OIDC login flow | E2E | Dashboard loads |
| Token refresh | E2E | Session survives 20 min |
| Logout | E2E | Re-login required |
| GET /api/trips valid token | Integration | 200 |
| GET /api/trips no token | Integration | 401 from Kong |
| Trip ownership 403 | Integration | User A cannot access User B trip |
| Public itinerary | Integration | 200 without token |
| Rate limit | Load | 429 after threshold |
| User migration | Manual | All users can log in via Keycloak |
| Rollback flag | Manual | Legacy auth works when flag false |

## CI Pipeline (aligns with IMPLEMENTATION_ROADMAP Phase 12)

```yaml
# .github/workflows/enterprise-ci.yml (future)
services:
  postgres:
  keycloak:
  kong:
steps:
  - docker compose -f docker/docker-compose.enterprise.yml up -d
  - npm run db:init
  - npm run test:integration
  - cd frontend && npm run build
```

## Production Checklist

- [ ] Keycloak `start` (not `start-dev`)
- [ ] HTTPS on Kong and Keycloak
- [ ] Secrets in vault (not `.env` in repo)
- [ ] Keycloak HA (2+ nodes)
- [ ] Kong HA (2+ nodes)
- [ ] Postgres backups (app + keycloak DBs)
- [ ] JWKS cache TTL documented
- [ ] Monitoring: Kong Prometheus + Keycloak metrics
- [ ] `USE_KEYCLOAK_AUTH=true` in production
- [ ] Legacy `JWT_SECRET` removed from production env
- [ ] Express not on public network interface

## Dependencies

- All phases 1–11 complete

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Production cutover downtime | Blue-green; parallel run period |
| Missed edge case in E2E | Manual QA checklist from PRD user journey |

## Rollback Plan (Production)

1. Set `USE_KEYCLOAK_AUTH=false` on API
2. Re-enable legacy login routes (keep code until 30 days post-cutover)
3. Point DNS/load balancer to Express directly (break-glass)
4. Restore Kong config from git tag

**Rollback decision authority:** Engineering lead + security officer.

## Success Criteria

- [ ] All tests green in CI
- [ ] `DEPLOYMENT_ENTERPRISE.md` complete
- [ ] Legacy auth code removed or archived behind flag
- [ ] PRD user journey passes manual QA on enterprise stack
- [ ] Architectural approval obtained (this document set)

## Suggested Implementation Order

1. Write integration tests
2. Write E2E Playwright tests
3. Full regression on enterprise docker compose
4. Production deployment doc
5. Stakeholder demo
6. Remove legacy auth (after approval)
7. Update all documentation

## Review Checkpoint

**CP12 (Final):** Go/no-go meeting for production cutover.

---

# Recommended Project Structure (Complete)

```text
Odoo GlobeTrotter/
├── docker/                              # Infrastructure as code
│   ├── docker-compose.enterprise.yml    # Full enterprise stack
│   ├── .env.enterprise.example          # Secrets template
│   ├── keycloak/
│   │   ├── realm-export/
│   │   │   └── globetrotter-realm.json  # Realm IaC
│   │   ├── themes/                      # Branded login (optional)
│   │   ├── import-realm.sh
│   │   └── README.md
│   └── kong/
│       ├── kong.yml                     # Declarative routes + plugins
│       └── README.md
│
├── auth/                                # Backend IAM module (NEW)
│   ├── jwksAuth.js                      # JWT validation middleware
│   ├── keycloak.js                      # Issuer, JWKS URI config
│   └── roles.js                         # requireRole middleware
│
├── middleware/
│   ├── auth.js                          # Facade → jwksAuth or legacy JWT
│   └── ...
│
├── config/
│   └── config.js                        # + KEYCLOAK_*, USE_KEYCLOAK_AUTH
│
├── scripts/
│   └── migrate-users-to-keycloak.js
│
├── tests/
│   ├── integration/
│   │   └── keycloak-auth.test.js
│   └── e2e/
│       └── oidc-login.spec.js
│
├── frontend/src/
│   ├── auth/                            # OIDC (NEW)
│   │   ├── oidcConfig.js
│   │   └── oidcService.js
│   ├── pages/
│   │   ├── AuthCallback.jsx             # OIDC redirect handler (NEW)
│   │   ├── Login.jsx                    # → redirect Keycloak
│   │   └── ...
│   ├── context/
│   │   └── AuthContext.jsx              # OIDC session state
│   └── services/
│       └── apiClient.js                 # Kong URL + refresh interceptor
│
└── docs/
    ├── ENTERPRISE_ARCHITECTURE.md
    ├── ENTERPRISE_ARCHITECTURE_GRAPH.md
    ├── KEYCLOAK_KONG_IMPLEMENTATION_PLAN.md  (this file)
    ├── DEPLOYMENT_ENTERPRISE.md         # Phase 12
    ├── keycloak/
    │   ├── REALM_SETTINGS.md
    │   ├── CLIENTS.md
    │   ├── ROLES.md
    │   └── USER_MIGRATION.md
    └── kong/
        └── PLUGINS.md
```

### Why each folder exists

| Path | Rationale |
|------|-----------|
| `docker/` | Cross-cutting infra; not owned by frontend or backend team alone |
| `docker/keycloak/` | Realm export is IaC — must be versioned like application code |
| `docker/kong/` | Gateway config changes are ops concerns; declarative YAML in git |
| `auth/` (backend) | IAM is not trip business logic — SRP per PROJECT_STRUCTURE.md |
| `frontend/src/auth/` | OIDC lifecycle distinct from `tripService` / `apiClient` |
| `docs/keycloak/`, `docs/kong/` | Runbooks for operators who may not read application code |
| `tests/integration/` | IAM regressions are high-impact; require automated coverage |

---

# Cross-Reference to Existing Roadmap

| IMPLEMENTATION_ROADMAP Phase | Relationship to Enterprise Plan |
|-----------------------------|--------------------------------|
| Phase 1 Foundation | **Prerequisite** — repo hygiene already done (`CODEBASE_CLEANUP_REPORT.md`) |
| Phase 4 Auth Hardening | **Superseded** by Phases 7–11 for JWT/rate-limit |
| Phase 12 Production Polish | **Extended** by Phase 12 here (CI + enterprise deploy) |
| Phases 2–3, 5–9 (product) | **Parallel** — product features can continue on legacy auth until Phase 8 cutover |
| PRD Future Scope (mobile, SSO) | **Enabled** by this architecture |

---

# Implementation Readiness Review

| Criterion | Status |
|-----------|--------|
| Existing architecture understood | ✅ |
| Enterprise architecture documented | ✅ |
| Diagrams completed | ✅ |
| Integration plan complete | ✅ (this document) |
| Risks identified | ✅ Per-phase |
| Rollback strategy documented | ✅ Per-phase + production break-glass |
| Future scalability considered | ✅ Microservices diagram |
| Documentation understandable by humans | ✅ |
| **Code implementation started** | ⛔ **NO — awaiting approval** |

---

# Approval Request

Before implementation begins, stakeholders should confirm:

1. **Keycloak** as IdP (vs Auth0, Azure AD B2C, etc.)
2. **Kong** as gateway (vs AWS API Gateway, Traefik, etc.)
3. **Password reset migration** acceptable for existing users
4. **Login UI** hosted by Keycloak (vs custom Login.jsx retained with OIDC)
5. **Resource allocation** — 6–10 weeks engineering estimate
6. **Parallel product roadmap** — acceptable delay or parallel team

**Upon approval:** Begin Phase 1 — Docker Infrastructure.

---

*End of Implementation Plan*
