# GlobeTrotter — Enterprise Architecture

**Document version:** 1.0  
**Status:** Proposed — awaiting architectural approval  
**Audience:** Senior engineers, security reviewers, DevOps  
**Prerequisites:** Read `PROJECT_ANALYSIS.md`, `IMPLEMENTATION_ROADMAP.md`, `CODEBASE_GRAPH.md`, and `PRODUCT_REQUIREMENTS_DOCUMENT.md`

---

# Document Purpose

This document defines how GlobeTrotter evolves from a **custom JWT monolith** into an **enterprise-grade platform** with centralized identity (Keycloak) and API management (Kong Gateway). It is written for engineers who may never have used these technologies.

**No implementation code is included.** Implementation begins only after approval of this document, `ENTERPRISE_ARCHITECTURE_GRAPH.md`, and `KEYCLOAK_KONG_IMPLEMENTATION_PLAN.md`.

---

# Assumptions

The following assumptions ground this design. If any change, the architecture must be revisited.

| # | Assumption |
|---|------------|
| A1 | GlobeTrotter remains a **modular monolith** (Express + PostgreSQL) behind Kong in Phase 1; microservices are a future state. |
| A2 | The React SPA (`frontend/`, Vite port 3001) remains the primary client; mobile and third-party clients are designed for but not built yet. |
| A3 | **Keycloak** is the sole Identity Provider (IdP) for human users; the custom `/api/auth/login` and `/api/auth/signup` endpoints are **deprecated** after migration. |
| A4 | **Kong** is the **only public API entry point** in production; Express is not exposed directly to the internet. |
| A5 | PostgreSQL hosts **two logical databases** in development: `travel_planner` (app) and `keycloak` (IdP). Production may use separate instances. |
| A6 | Protocol is **OpenID Connect (OIDC)** on top of **OAuth 2.0**, with **Authorization Code + PKCE** for browser/SPA clients. |
| A7 | Existing trip ownership model (`user_id` FK) is **retained**; Keycloak `sub` is mapped to local users via a new `keycloak_sub` column. |
| A8 | Public itinerary (`/api/public/trips/:id/itinerary`) remains **unauthenticated** at the gateway, consistent with PRD and `PROJECT_ANALYSIS.md`. |
| A9 | HTTPS is terminated at Kong (or an upstream load balancer) in production; TLS is optional in local Docker. |
| A10 | This initiative **supersedes** `IMPLEMENTATION_ROADMAP.md` Phase 4 (custom auth hardening) for token/rate-limit concerns; other roadmap phases remain valid. |

---

# Why Enterprise Authentication?

GlobeTrotter today authenticates users with a **home-grown flow**:

1. User posts email/password to `POST /api/auth/login`
2. Express hashes/verifies with bcrypt, signs a JWT with `JWT_SECRET`
3. SPA stores token in `localStorage`
4. `middleware/auth.js` verifies JWT on every protected route

This works for an MVP (`PROJECT_ANALYSIS.md` scores it 7/10 for MVP, 4/10 for production). It breaks down at enterprise scale because:

| Gap (from existing analysis) | Enterprise requirement |
|----------------------------|------------------------|
| No refresh token rotation | Session continuity without long-lived access tokens |
| No SSO | One login across web, mobile, admin, partner apps |
| No centralized user lifecycle | HR offboarding, forced logout, password policies |
| No RBAC beyond implicit "logged-in user" | Admin dashboard, API scopes, least privilege |
| No rate limiting / API governance | Abuse protection, throttling, audit |
| JWT secret shared with app | Cryptographic trust should be PKI/JWKS-based |
| `localStorage` token storage | XSS exposure; enterprise prefers hardened token handling |
| Auth logic coupled to trip API | Separation of concerns for compliance and scaling |
| Public APIs / third parties not modeled | OAuth clients, scopes, API keys |

Enterprise authentication means **delegating identity to a specialist system** and **enforcing policy at the API edge**—not bolting features onto custom JWT code.

---

# Why Keycloak?

**Keycloak** is an open-source Identity and Access Management (IAM) server maintained by Red Hat. It implements OIDC, OAuth 2.0, SAML, and user federation.

### What Keycloak gives GlobeTrotter

| Capability | Relevance to GlobeTrotter |
|------------|---------------------------|
| **OIDC / OAuth 2.0** | Standard tokens for web, mobile, and APIs |
| **User registration & login UI** | Replace custom Login/Signup pages (optional: branded theme) |
| **Refresh tokens** | Short access tokens + silent renewal |
| **Realm roles & client roles** | `traveller`, `admin`, future service accounts |
| **SSO** | Single session across multiple clients in the `globetrotter` realm |
| **Password policies, MFA (TOTP)** | Enterprise security baseline |
| **Social / enterprise IdP federation** | Google, Azure AD later without app changes |
| **Admin console** | User/role management without custom admin auth |
| **Token introspection & JWKS** | Kong and Express validate tokens cryptographically |

### Why Keycloak fits this project

- **Open source** — no per-seat IAM licensing for hackathon → startup path
- **Docker-native** — aligns with proposed `docker/` infrastructure
- **Industry standard** — skills transfer to other enterprises
- **Decouples identity from trip logic** — Express focuses on trips/activities/budget (`PROJECT_STRUCTURE.md` layering preserved)

### What Keycloak does NOT do

- Store trips, activities, or budgets (PostgreSQL app DB remains)
- Replace ownership checks in `tripService.js` / `activityService.js`
- Act as API rate limiter (Kong's job)

---

# Why Kong?

**Kong Gateway** is a cloud-native API gateway. It sits in front of services and centralizes cross-cutting concerns.

### What Kong gives GlobeTrotter

| Capability | Relevance |
|------------|-----------|
| **Single API entry point** | `https://api.globetrotter.com` → routes to Express |
| **JWT / OIDC validation** | Reject bad tokens before they hit Node.js |
| **Rate limiting** | Addresses `PROJECT_ANALYSIS.md` "No rate limiting" gap |
| **CORS** | Centralize policy instead of Express-only CORS |
| **Request logging & correlation IDs** | Observability for production (Roadmap Phase 12) |
| **Path-based routing** | `/api/public/*` vs `/api/*` policies |
| **Plugin ecosystem** | ACL, bot detection, request size limiting, Prometheus |
| **Future microservices** | Route `/api/trips` → trip-service without client changes |

### Why Kong (not only Express middleware)

Today, every security concern is implemented in Express (`middleware/auth.js`, `cors`, future rate limiter). That means:

- Mobile apps and third parties must hit the same monolith directly
- No edge protection if Express is exposed
- Policy changes require app redeploy

Kong enforces policy **at the network edge**, consistent with zero-trust and cloud-ready deployments.

### Kong vs Keycloak — division of labor

| Question | Answered by |
|----------|-------------|
| *Who is this user?* | Keycloak (login, tokens) |
| *Is this token valid?* | Kong (JWT/OIDC plugin) + optional Express JWKS |
| *Is this request allowed at the edge?* | Kong (rate limit, ACL, CORS) |
| *Can this user access this trip?* | Express (`user_id` ownership in services) |

---

# Why not continue with custom JWT?

The current implementation (`utils/jwt.js`, `middleware/auth.js`, `AuthContext`, `apiClient.js`) is **correct for an MVP** but a poor long-term IAM foundation:

```text
Current JWT payload: { userId, email }
Signed with:           JWT_SECRET (symmetric, app-owned)
Issued by:             Express authController
Stored in:             localStorage
Validated by:          Express only
Lifetime:              7 days (default), no refresh
Roles:                 None
```

**Problems at enterprise scale:**

1. **Symmetric secret** — every service that validates tokens needs the secret; rotation is painful.
2. **No standard OIDC claims** — `sub`, `iss`, `aud`, `exp` conventions missing; hard to integrate mobile/partners.
3. **Auth endpoints mixed with business API** — `/api/auth/*` alongside `/api/trips` complicates gateway policy.
4. **Signup/login logic in application code** — security patches become application deploys.
5. **Contradicts IMPLEMENTATION_ROADMAP** production goals (CI, security hardening) without a dedicated IAM boundary.

**Migration strategy:** Run Keycloak in parallel, migrate clients, deprecate custom JWT issuance, retain JWKS validation only.

---

# Current Architecture

As documented in `CODEBASE_GRAPH.md` and verified in codebase (post-cleanup):

```text
┌─────────────────────────────────────────────────────────────────┐
│ Browser — React SPA (Vite :3001)                              │
│   AuthContext → apiClient.js (axios)                          │
│   Token: localStorage["token"]                                │
│   ProtectedRoute → /dashboard, /profile                       │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP /api/* + Authorization: Bearer
                             │ (dev: Vite proxy → :3000)
┌────────────────────────────▼────────────────────────────────────┐
│ Express API (:3000) — app.js → routes → controllers → services │
│   middleware/auth.js — jwt.verify(JWT_SECRET)                  │
│   Public: /api/public/*  |  Upload: /api/upload  |  /api/*     │
└────────────────────────────┬────────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────────┐
│ PostgreSQL — travel_planner                                    │
│   users (email, password_hash, profile)                        │
│   trips → activities                                           │
└─────────────────────────────────────────────────────────────────┘
```

### Current authentication flow (summary)

1. `Login.jsx` → `AuthContext.login()` → `POST /api/auth/login`
2. `authController` → `userService.findByEmail` → `bcrypt` → `generateToken({ userId, email })`
3. Token stored; `GET /api/auth/me` on app init
4. Protected routes use `authenticate` middleware → `req.user = { userId, email }`
5. Services use `req.user.userId` for ownership checks

### Current authorization model

- **Authentication:** binary (valid JWT or not)
- **Authorization:** **resource ownership** only (`trip.user_id === req.user.userId`)
- **Roles:** none
- **Scopes:** none
- **Public routes:** `/api/public/trips/:id/itinerary`, `/api/health`, `/`

### Current security weaknesses (from PROJECT_ANALYSIS.md)

- Default `JWT_SECRET` in development
- No refresh tokens
- No rate limiting
- Tokens in `localStorage` (XSS)
- Public trips enumerable by ID
- Uploads served without auth at `/uploads`
- No HTTPS enforcement in app layer

---

# Proposed Architecture

```text
┌──────────────────────────────────────────────────────────────────────────┐
│ Clients                                                                  │
│   Web SPA (:3001)  |  Mobile (future)  |  Admin UI (future)  |  Partners │
└───────┬──────────────────────┬─────────────────────────────────────────┘
        │ OIDC (browser)         │ API calls
        ▼                        ▼
┌───────────────┐         ┌──────────────────────────────────────────────┐
│  Keycloak     │         │  Kong API Gateway (:8000)                    │
│  (:8080)      │         │  Plugins: OIDC/JWT, rate-limit, CORS, ACL,   │
│  Realm:       │         │           request-transformer, prometheus    │
│  globetrotter │         └────────────────────┬─────────────────────────┘
└───────────────┘                              │
        │                                      │ proxy (internal network)
        │ JWKS / token issuer                ▼
        │                              ┌──────────────────────────────────┐
        └─────────────────────────────►│  Express API (:3000) INTERNAL  │
                                       │  JWKS validation (defense)     │
                                       │  Ownership checks (services)     │
                                       │  No direct public exposure     │
                                       └──────────────┬───────────────────┘
                                                      │
                       ┌──────────────────────────────┼──────────────────┐
                       ▼                              ▼                  ▼
              ┌─────────────────┐           ┌──────────────┐    ┌─────────────┐
              │ PostgreSQL      │           │ Keycloak DB  │    │ Object      │
              │ travel_planner  │           │ (Postgres)   │    │ storage     │
              │ users, trips,   │           │              │    │ (uploads →  │
              │ activities      │           │              │    │  S3 later)  │
              └─────────────────┘           └──────────────┘    └─────────────┘
```

### Target ports (local Docker)

| Service | Port | Exposure |
|---------|------|----------|
| Frontend (Vite) | 3001 | Public (dev) |
| Kong Proxy | 8000 | Public API URL |
| Kong Admin API | 8001 | Internal only |
| Express API | 3000 | **Docker internal network only** |
| Keycloak | 8080 | Public (login); admin restricted |
| PostgreSQL | 5432 | Internal only |

---

# Authentication Flow

**Authentication** = proving *who you are*.

1. User opens GlobeTrotter SPA and clicks **Login**.
2. SPA redirects to Keycloak authorization endpoint with **PKCE** (`code_challenge`).
3. User enters credentials on Keycloak (or SSO session already exists).
4. Keycloak redirects back to SPA `redirect_uri` with **authorization code**.
5. SPA exchanges code at Keycloak **token endpoint** for:
   - **Access token** (JWT, short-lived, e.g. 5–15 min)
   - **Refresh token** (longer-lived, e.g. 30 min–8 hr)
   - **ID token** (user identity claims)
6. SPA stores tokens per security policy (see Token Lifecycle).
7. SPA calls API via Kong with `Authorization: Bearer <access_token>`.

**Registration:** Keycloak **self-registration** (realm setting) or admin-created users. Custom `Signup.jsx` is retired or becomes a redirect to Keycloak registration.

---

# Authorization Flow

**Authorization** = proving *what you are allowed to do*.

GlobeTrotter uses **two layers**:

### Layer 1 — Gateway (Kong)

- Valid JWT present and not expired
- Correct `iss` (issuer) = Keycloak realm URL
- Correct `aud` (audience) or `azp` (authorized party) = client id
- Optional: **ACL plugin** — route `/api/admin/*` requires `admin` role claim
- Rate limits per consumer/IP

### Layer 2 — Application (Express)

- Map JWT `sub` → local `users.id` via `keycloak_sub`
- **Ownership checks** unchanged: `trip.user_id === localUserId`
- Future: `@Roles('admin')` for admin-only endpoints

**Why both layers?** Kong blocks anonymous abuse at the edge; Express enforces **business authorization** Kong cannot know (trip ownership).

---

# API Request Flow

Example: `GET /api/trips` (authenticated)

```text
1. Browser: GET https://api.localhost:8000/api/trips
           Header: Authorization: Bearer eyJhbG...

2. Kong:
   a. CORS plugin — validate Origin
   b. Rate limiting — check consumer/IP quota
   c. JWT/OIDC plugin — verify signature via Keycloak JWKS
   d. Optional — strip/add headers (X-Request-ID)
   e. Route match — upstream: express:3000

3. Express:
   a. (Optional) authMiddleware — re-validate JWT or trust Kong mTLS headers
   b. tripRoutes → authenticate → getTripsHandler
   c. Resolve userId from token sub → local user
   d. tripService.getTripsByUserId(userId)
   e. PostgreSQL query

4. Response flows back: Express → Kong → Browser
```

Example: `GET /api/public/trips/5/itinerary` (public)

```text
1. Kong route: /api/public/* — NO JWT plugin
2. Optional: higher rate limit, bot protection
3. Express publicController — no auth middleware
```

---

# Token Lifecycle

| Token | Issuer | Typical lifetime | Storage (SPA) | Purpose |
|-------|--------|------------------|---------------|---------|
| **Access token** | Keycloak | 5–15 minutes | Memory (preferred) or sessionStorage | API authorization |
| **Refresh token** | Keycloak | Hours–days | Secure httpOnly cookie (BFF) OR encrypted storage | Obtain new access token |
| **ID token** | Keycloak | 5–15 minutes | Memory | User profile claims (`email`, `name`) |

### Recommended SPA strategy (phased)

**Phase A (implementation):** PKCE + access token in memory + refresh token via Keycloak JS adapter or `oidc-client-ts` with silent renew iframe.

**Phase B (hardening):** **Backend-for-Frontend (BFF)** — tokens never in browser; session cookie only. Aligns with `PROJECT_ANALYSIS.md` XSS concern. Documented as future enhancement in implementation plan.

### Token claims used by GlobeTrotter

```json
{
  "sub": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "email": "user@example.com",
  "preferred_username": "user@example.com",
  "realm_access": { "roles": ["traveller"] },
  "iss": "https://auth.globetrotter.com/realms/globetrotter",
  "aud": "globetrotter-web"
}
```

Express maps `sub` → `users.keycloak_sub` → `users.id`.

---

# User Login Flow

```text
User → SPA /login route
     → Redirect Keycloak /realms/globetrotter/protocol/openid-connect/auth
         ?client_id=globetrotter-web
         &redirect_uri=http://localhost:3001/auth/callback
         &response_type=code
         &scope=openid profile email
         &code_challenge=...&code_challenge_method=S256
     → User authenticates on Keycloak
     → Redirect /auth/callback?code=...
     → SPA POST token endpoint (code + code_verifier)
     → Receive access + refresh + id tokens
     → AuthContext sets user from id_token claims
     → Navigate /dashboard
```

**SSO:** If user already has Keycloak session cookie, step "User authenticates" is skipped.

---

# User Logout Flow

```text
User clicks Logout
  → SPA clears local token state
  → Redirect Keycloak end-session endpoint
      ?post_logout_redirect_uri=http://localhost:3001
      &id_token_hint=...
  → Keycloak destroys SSO session
  → Redirect SPA home/login
  → apiClient removes Authorization header
```

**Backend logout:** With stateless JWT, logout is **client-driven** unless using token revocation (Keycloak admin API / backchannel logout). Implement **Keycloak backchannel logout** in a later phase for enterprise compliance.

---

# Refresh Token Flow

```text
Access token expires (401 from Kong or proactive timer)
  → SPA calls Keycloak token endpoint
      grant_type=refresh_token
      &refresh_token=...
      &client_id=globetrotter-web
  → Keycloak returns new access token (+ optional refresh rotation)
  → SPA updates memory storage
  → Retry original API request
```

**Refresh token rotation:** Enable in Keycloak realm (`Revoke Refresh Token` = ON) to mitigate theft.

If refresh fails (expired/revoked): redirect to login.

---

# Protected API Flow

```text
Client holds valid access token
  → Request to Kong /api/trips
  → Kong JWT plugin validates:
       - Signature (RS256 via JWKS)
       - exp, iss, aud
  → Forward to Express with Authorization header intact
  → Express auth middleware:
       - Decode sub, email, roles
       - Load or create local user record
       - Set req.user = { userId, keycloakSub, email, roles }
  → Controller → Service → DB (ownership check)
  → JSON response
```

---

# Frontend Authentication Flow

### Components affected (future implementation)

| Current | Proposed |
|---------|----------|
| `pages/Login.jsx`, `Signup.jsx` | Redirect to Keycloak or embed Keycloak JS |
| `context/AuthContext.jsx` | OIDC session management, token refresh |
| `services/apiClient.js` | Attach Keycloak access token; refresh interceptor |
| `components/layout/ProtectedRoute.jsx` | Check OIDC auth state / token expiry |
| `services/authService.js` | Remove login/signup; keep profile sync if needed |

### Init on app load

1. Check for valid session / non-expired access token
2. If missing: optional silent renew via refresh token
3. If valid: optionally sync user profile from Keycloak claims
4. `ProtectedRoute` allows access to dashboard

**Consistent with PRD user journey** — login still precedes dashboard; only the **mechanism** changes.

---

# Backend Authentication Flow

### Components affected (future implementation)

| Current | Proposed |
|---------|----------|
| `middleware/auth.js` | JWKS validation (RS256), issuer check |
| `utils/jwt.js` | Deprecated for issuance; optional wrapper for JWKS |
| `controllers/authController.js` | Deprecate login/signup; profile may sync from token |
| `routes/authRoutes.js` | Remove public login/signup; keep profile webhooks if needed |
| `services/userService.js` | `findByKeycloakSub`, JIT provisioning |

### Just-In-Time (JIT) user provisioning

On first valid token:

1. Lookup `users` by `keycloak_sub = sub`
2. If not found: insert user row (email from token, no `password_hash`)
3. Set `req.user.userId` for downstream handlers

**Existing users:** Migration script maps email → Keycloak user → set `keycloak_sub`.

---

# Kong Responsibilities

| Responsibility | Kong plugin / feature |
|----------------|----------------------|
| TLS termination | Kong certificates (prod) |
| Routing | Routes: `/api` → express-upstream |
| JWT validation | `openid-connect` or `jwt` + JWKS URI |
| Rate limiting | `rate-limiting` per route/IP/consumer |
| CORS | `cors` plugin |
| Request size limits | `request-size-limiting` (uploads) |
| ACL / roles | `acl` or claim-based routing |
| Health check passthrough | `/api/health` route |
| Public route policy | `/api/public` — no auth plugin |
| Observability | `prometheus`, correlation-id |
| Future API keys | `key-auth` for partner integrations |

**Kong Admin API (:8001):** infrastructure only; never public.

---

# Keycloak Responsibilities

| Responsibility | Keycloak feature |
|----------------|------------------|
| User credential storage | Keycloak user store (or LDAP federation later) |
| Login / registration UI | Hosted pages (themable) |
| OIDC token issuance | Authorization + token endpoints |
| Refresh tokens | OAuth 2.0 refresh grant |
| SSO session | KEYCLOAK_SESSION cookie |
| Roles | Realm roles: `traveller`, `admin` |
| Clients | `globetrotter-web`, `globetrotter-mobile`, `globetrotter-admin` |
| Password policies | Length, complexity, expiration |
| MFA | TOTP (phase 2+) |
| Brute-force protection | Lockout policies |
| Admin user management | Keycloak Admin Console |
| Token customization | Protocol mappers (`userId` if needed) |

---

# Backend Responsibilities

(Unchanged core — per `PROJECT_ANALYSIS.md` strengths)

- Trip, activity, budget business logic
- PostgreSQL persistence
- Resource ownership authorization
- Input validation (`express-validator`)
- Error envelope format
- File upload handling (consider pre-signed S3 URLs long-term)
- Public itinerary (with future `is_public` flag per roadmap Phase 6)

**Removed from backend:**

- Password hashing for login (Keycloak)
- JWT signing with `JWT_SECRET`
- Login/signup HTTP endpoints (after migration)

---

# Frontend Responsibilities

- OIDC login/logout UX
- Token lifecycle (refresh)
- Route protection (`ProtectedRoute`)
- API calls via Kong URL (`VITE_API_URL=http://localhost:8000/api`)
- Profile display (claims + optional `GET /api/auth/profile` sync)
- Public itinerary page (unchanged — no token)

---

# Database Responsibilities

### Application DB (`travel_planner`)

```sql
-- Proposed migration (conceptual)
ALTER TABLE users ADD COLUMN keycloak_sub VARCHAR(36) UNIQUE;
ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;  -- after migration
-- users.id remains FK target for trips
```

| Table | Role |
|-------|------|
| `users` | Local profile, preferences, avatar_url; linked via `keycloak_sub` |
| `trips` | Unchanged |
| `activities` | Unchanged |

### Keycloak DB

- Managed entirely by Keycloak
- GlobeTrotter app **never queries** Keycloak tables directly

---

# Security Benefits

| Area | Current | Enterprise (Keycloak + Kong) |
|------|---------|------------------------------|
| Token crypto | HS256 symmetric secret | RS256 asymmetric + JWKS |
| Credential storage | App DB `password_hash` | Keycloak hardened store |
| Edge protection | None | Kong rate limit, JWT verify |
| SSO | None | Keycloak session |
| RBAC | None | Realm/client roles |
| Token refresh | None | OAuth refresh grant |
| Audit | Request logs only | Keycloak events + Kong access logs |
| Partner API access | Not modeled | OAuth clients + scopes |
| Blast radius | Compromised JWT_SECRET = all tokens | Keycloak key rotation |

---

# Performance Considerations

| Concern | Mitigation |
|---------|------------|
| Extra hop (Kong) | ~1–5 ms LAN; Kong is NGINX-based, highly performant |
| JWKS fetch latency | Kong caches JWKS; Express caches public keys |
| Keycloak token issuance | Login only; not per-request |
| Refresh token calls | Infrequent vs API calls |
| Keycloak DB | Dedicated; sized independently of trip data |
| Cold start (Docker dev) | Document startup order in implementation plan |

**Do not** call Keycloak per request for introspection if JWT validation suffices—use JWKS offline validation.

---

# Scalability Benefits

| Dimension | How this architecture scales |
|-----------|------------------------------|
| **Horizontal API scaling** | Multiple Express instances behind Kong upstream |
| **Multiple clients** | Add Keycloak clients without backend auth changes |
| **Microservices** | Kong routes `/api/trips` → trip-service (future) |
| **Geographic distribution** | Kong + Keycloak clusters per region |
| **Third-party APIs** | Separate Kong routes, API keys, OAuth scopes |
| **Admin dashboard** | `globetrotter-admin` client with `admin` role |

Aligns with PRD **Future Scope** (mobile, collaboration, integrations).

---

# Future Expansion

```text
Today:     SPA → Kong → Monolith → PostgreSQL

Phase 2:   SPA + Mobile → Kong → Monolith
Phase 3:   + Admin UI → Kong → Monolith (admin routes ACL)
Phase 4:   Kong → trip-service | user-service | notification-service
Phase 5:   Keycloak federation (Azure AD / Google)
Phase 6:   Partner APIs — OAuth client credentials grant
```

See `ENTERPRISE_ARCHITECTURE_GRAPH.md` — **Future Microservice Architecture**.

---

# Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Migration breaks existing users | High | Parallel run, email migration, forced password reset in Keycloak |
| Operational complexity | Medium | Docker Compose, documented runbooks |
| Keycloak single point of failure | High | HA cluster, health checks, backup Keycloak DB |
| Kong misconfiguration exposes Express | Critical | Network policies; Express not on public interface |
| Token in browser (XSS) | Medium | Short access TTL, refresh rotation, CSP, future BFF |
| JWKS/cache stale after key rotation | Medium | TTL tuning, Kong cache invalidation |
| Dev experience friction | Medium | `docker-compose.enterprise.yml` one-command stack |
| Team Keycloak learning curve | Medium | This documentation + implementation plan |
| Contradicts custom Login UI | Low | Theme Keycloak to match GlobeTrotter design system (Roadmap Phase 2) |

---

# Best Practices

1. **Never expose Express :3000 publicly** when Kong is in use.
2. **Use PKCE** for all public OAuth clients (SPAs, mobile).
3. **Validate `iss` and `aud`** on every token—don't skip audience checks.
4. **Keep ownership checks in services**—roles alone are insufficient for trip ACL.
5. **Short access token lifetime** (≤15 min) with refresh tokens.
6. **Separate Keycloak and app databases.**
7. **Infrastructure as code** — Kong declarative config (`kong.yml`) in git.
8. **Keycloak realm export** — version-controlled realm JSON in `docker/keycloak/`.
9. **Secrets via env / vault** — never commit client secrets (use PKCE for public clients).
10. **Align with IMPLEMENTATION_ROADMAP Phase 12** — add IAM integration tests to CI.
11. **Deprecate gradually** — feature flag `USE_KEYCLOAK_AUTH` during migration.
12. **Public routes** — explicit Kong route list; no "default allow."

---

# Recommended Project Structure

See `KEYCLOAK_KONG_IMPLEMENTATION_PLAN.md` for phased file creation. Summary:

```text
docker/
  docker-compose.enterprise.yml    # Full stack: postgres, keycloak, kong, api, frontend
  keycloak/
    realm-export/                  # globetrotter-realm.json (IaC)
    themes/                        # Optional branded login
  kong/
    kong.yml                       # Declarative config (routes, plugins, upstreams)

middleware/
  auth.js                          # → auth/jwksAuth.js (refactored)
auth/                              # NEW
  jwksAuth.js                      # JWT validation via Keycloak JWKS
  keycloak.js                      # Keycloak config, issuer URLs
  roles.js                         # requireRole('admin') middleware

config/
  config.js                        # + KEYCLOAK_ISSUER, KONG_* env vars

frontend/src/
  auth/                            # NEW
    oidcConfig.js                  # Keycloak client settings
    oidcService.js                 # Token refresh, login redirect
  hooks/
    useAuth.js                     # Optional: thin wrapper over context
  services/
    apiClient.js                   # Kong base URL, token interceptor
  context/
    AuthContext.jsx                # OIDC state instead of custom login

scripts/
  migrate-users-to-keycloak.js     # One-time migration
```

**Why `docker/` at repo root:** Infrastructure is cross-cutting—not frontend or backend only.

**Why `auth/` on backend:** Separates IAM concerns from `tripService` (Single Responsibility).

**Why `frontend/src/auth/`:** OIDC is not a generic "service" like trips—distinct lifecycle.

---

# Security Review

Detailed in sections above; summary matrix:

| Control | Current state | Target state |
|---------|---------------|--------------|
| **Authentication** | Custom JWT | Keycloak OIDC |
| **Authorization** | Ownership only | Ownership + Kong ACL + roles |
| **Secrets** | `.env` JWT_SECRET | Keycloak realm keys, Kong admin token in vault |
| **Token storage** | localStorage | Memory + refresh (BFF later) |
| **CORS** | Express | Kong (primary) + Express (defense) |
| **HTTPS** | Not enforced | Kong / LB TLS |
| **CSRF** | N/A for Bearer | PKCE; BFF uses SameSite cookies |
| **XSS** | localStorage risk | CSP, short tokens, sanitize outputs |
| **Rate limiting** | None | Kong per-route |
| **Least privilege** | All users equal | `traveller` vs `admin` |
| **API protection** | Express middleware | Kong edge + Express ownership |

---

# Implementation Readiness Checklist

| Item | Status |
|------|--------|
| Existing architecture understood | ✅ |
| Enterprise architecture documented | ✅ (this document) |
| Diagrams completed | ✅ (`ENTERPRISE_ARCHITECTURE_GRAPH.md`) |
| Integration plan complete | ✅ (`KEYCLOAK_KONG_IMPLEMENTATION_PLAN.md`) |
| Risks identified | ✅ |
| Rollback strategy documented | ✅ (implementation plan) |
| Future scalability considered | ✅ |
| Human-readable documentation | ✅ |

**⛔ Implementation must NOT begin until this architecture is explicitly approved.**

---

# Related Documents

| Document | Relationship |
|----------|--------------|
| `PROJECT_ANALYSIS.md` | Current-state source of truth |
| `IMPLEMENTATION_ROADMAP.md` | Feature phases; Phase 4 partially superseded |
| `CODEBASE_GRAPH.md` | Current diagrams; compare with enterprise graphs |
| `PRODUCT_REQUIREMENTS_DOCUMENT.md` | Product requirements unchanged; IAM enables future scope |
| `ENTERPRISE_ARCHITECTURE_GRAPH.md` | Visual architecture |
| `KEYCLOAK_KONG_IMPLEMENTATION_PLAN.md` | Step-by-step implementation |

---

*End of Enterprise Architecture Document*
