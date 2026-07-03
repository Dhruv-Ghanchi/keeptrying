# GlobeTrotter — Enterprise Architecture Graphs

**Document version:** 1.0  
**Companion to:** `ENTERPRISE_ARCHITECTURE.md`  
**Status:** Proposed — reflects target Keycloak + Kong architecture (not yet implemented)

---

## High-Level Architecture

```mermaid
graph TB
    subgraph Clients["Client Layer"]
        WEB["Web SPA<br/>React + Vite<br/>:3001"]
        MOBILE["Mobile App<br/>(future)"]
        ADMIN["Admin Dashboard<br/>(future)"]
        PARTNER["Third-Party<br/>(future)"]
    end

    subgraph IAM["Identity Layer"]
        KC["Keycloak<br/>:8080<br/>Realm: globetrotter"]
        KC_DB[(Keycloak PostgreSQL)]
        KC --> KC_DB
    end

    subgraph Edge["API Edge Layer"]
        KONG["Kong API Gateway<br/>Proxy :8000<br/>Admin :8001"]
    end

    subgraph App["Application Layer"]
        API["Express API<br/>:3000 INTERNAL"]
        UPLOADS[("/uploads static")]
        API --> UPLOADS
    end

    subgraph Data["Data Layer"]
        APP_DB[(PostgreSQL<br/>travel_planner)]
    end

    WEB -->|OIDC Auth Code + PKCE| KC
    MOBILE -.->|OIDC PKCE| KC
    ADMIN -.->|OIDC + admin role| KC
    PARTNER -.->|Client credentials| KC

    WEB -->|HTTPS /api/* + Bearer JWT| KONG
    MOBILE -.-> KONG
    ADMIN -.-> KONG
    PARTNER -.-> KONG

    KONG -->|JWKS validate| KC
    KONG -->|Proxy authenticated requests| API
  API --> APP_DB

    style KC fill:#e3f2fd
    style KONG fill:#fff3e0
    style API fill:#e8f5e9
    style APP_DB fill:#f3e5f5
```

---

## Frontend → Kong → Backend → Database

```mermaid
flowchart LR
    subgraph Browser
        SPA["React SPA"]
        MEM["Access Token<br/>(memory)"]
        SPA --> MEM
    end

    subgraph Gateway["Kong :8000"]
        CORS["CORS Plugin"]
        RL["Rate Limiting"]
        JWT["JWT / OIDC Plugin<br/>JWKS from Keycloak"]
        ROUTE["Route Matcher"]
        CORS --> RL --> JWT --> ROUTE
    end

    subgraph Backend["Express :3000"]
        AUTH_MW["auth/jwksAuth.js"]
        CTRL["Controllers"]
        SVC["Services"]
        AUTH_MW --> CTRL --> SVC
    end

    subgraph Database
        PG[(PostgreSQL)]
    end

    SPA -->|"GET /api/trips<br/>Authorization: Bearer"| CORS
    ROUTE --> AUTH_MW
    SVC --> PG
    PG --> SVC
    SVC --> CTRL
    CTRL --> ROUTE
    ROUTE --> SPA
```

---

## Authentication Sequence — User Login

```mermaid
sequenceDiagram
    actor User
    participant SPA as React SPA<br/>(:3001)
    participant KC as Keycloak<br/>(:8080)
    participant Kong as Kong Gateway<br/>(:8000)
    participant API as Express API<br/>(:3000)
    participant DB as PostgreSQL

    User->>SPA: Click Login
    SPA->>SPA: Generate PKCE code_verifier + challenge
    SPA->>KC: Redirect /auth?client_id=globetrotter-web<br/>&code_challenge=...&response_type=code
    User->>KC: Enter credentials
    KC->>KC: Validate credentials, create SSO session
    KC->>SPA: Redirect /auth/callback?code=AUTH_CODE
    SPA->>KC: POST /token<br/>grant_type=authorization_code<br/>code_verifier=...
    KC->>SPA: access_token + refresh_token + id_token
    SPA->>SPA: Store tokens, update AuthContext

    User->>SPA: Navigate Dashboard
    SPA->>Kong: GET /api/trips<br/>Authorization: Bearer access_token
    Kong->>KC: Fetch JWKS (cached)
    Kong->>Kong: Validate JWT signature, exp, iss, aud
    Kong->>API: Forward request
    API->>API: Resolve sub → users.keycloak_sub → userId
    API->>DB: SELECT trips WHERE user_id = ?
    DB->>API: trips[]
    API->>Kong: 200 JSON
    Kong->>SPA: 200 JSON
```

---

## Token Validation

```mermaid
sequenceDiagram
    participant Client
    participant Kong
    participant JWKS as Keycloak JWKS<br/>/realms/globetrotter/protocol/openid-connect/certs
    participant API as Express (optional 2nd check)

    Client->>Kong: API Request + Bearer JWT

    alt JWKS not cached or expired
        Kong->>JWKS: GET public keys
        JWKS->>Kong: RSA public keys
    end

    Kong->>Kong: Verify RS256 signature
    Kong->>Kong: Check exp, iss, aud/azp

    alt Token invalid
        Kong-->>Client: 401 Unauthorized
    else Token valid
        Kong->>API: Forward with Authorization header
        opt Defense in depth
            API->>JWKS: Verify JWT (cached)
            API->>API: Map sub → local userId
        end
        API-->>Kong: Response
        Kong-->>Client: Response
    end
```

---

## API Gateway Flow

```mermaid
flowchart TD
    REQ[Incoming Request] --> MATCH{Route match?}

    MATCH -->|/api/health| HEALTH[No auth plugin]
    MATCH -->|/api/public/*| PUBLIC[Public plugin chain<br/>rate-limit only]
    MATCH -->|/api/upload| UPLOAD[Auth + size limit]
    MATCH -->|/api/*| PROTECTED[Protected plugin chain]

    HEALTH --> UPSTREAM
    PUBLIC --> UPSTREAM
    UPLOAD --> PROTECTED

    PROTECTED --> CORS1[CORS]
    CORS1 --> RL1[Rate Limiting]
    RL1 --> JWT1[JWT / OIDC Validation]
    JWT1 --> ACL1{Admin route?}
    ACL1 -->|/api/admin/*| ROLE[Require admin role]
    ACL1 -->|other| UPSTREAM
    ROLE --> UPSTREAM

    UPSTREAM[Kong → express:3000 upstream]
    UPSTREAM --> RESP[Response to client]
```

---

## Keycloak Flow — Realm Overview

```mermaid
graph TB
    subgraph Realm["Keycloak Realm: globetrotter"]
        subgraph Clients
            C_WEB["globetrotter-web<br/>Public + PKCE"]
            C_MOB["globetrotter-mobile<br/>Public + PKCE"]
            C_ADMIN["globetrotter-admin<br/>Public + PKCE"]
            C_SVC["globetrotter-service<br/>Confidential"]
        end

        subgraph Roles
            R_TRAV["traveller"]
            R_ADM["admin"]
        end

        subgraph Users
            U1["User accounts"]
        end

        U1 --> R_TRAV
        U1 --> R_ADM
        C_WEB --> U1
        C_MOB --> U1
        C_ADMIN --> R_ADM
    end

    subgraph Endpoints
        AUTH_EP["/protocol/openid-connect/auth"]
        TOKEN_EP["/protocol/openid-connect/token"]
        JWKS_EP["/protocol/openid-connect/certs"]
        LOGOUT_EP["/protocol/openid-connect/logout"]
    end

    Realm --> Endpoints
```

---

## OIDC Flow — Authorization Code + PKCE

```mermaid
sequenceDiagram
    participant SPA as Public Client<br/>(globetrotter-web)
    participant Browser
    participant KC as Keycloak

    Note over SPA,KC: PKCE protects public clients (no client secret)

    SPA->>SPA: code_verifier = random()
    SPA->>SPA: code_challenge = BASE64URL(SHA256(verifier))

    Browser->>KC: GET /auth?response_type=code<br/>&client_id=globetrotter-web<br/>&redirect_uri=.../auth/callback<br/>&scope=openid profile email<br/>&code_challenge=...&method=S256

    KC->>Browser: Login page
    Browser->>KC: User credentials
    KC->>Browser: 302 redirect .../auth/callback?code=XYZ

    Browser->>SPA: Callback with code
    SPA->>KC: POST /token<br/>grant_type=authorization_code<br/>&code=XYZ<br/>&code_verifier=original_verifier<br/>&client_id=globetrotter-web

    KC->>KC: Verify code_challenge matches verifier
    KC->>SPA: id_token + access_token + refresh_token
```

---

## Refresh Token Flow

```mermaid
sequenceDiagram
    participant SPA as React SPA
    participant KC as Keycloak
    participant Kong as Kong Gateway

    Note over SPA: Access token near expiry or 401 received

    SPA->>KC: POST /token<br/>grant_type=refresh_token<br/>&refresh_token=...
    alt Refresh token valid
        KC->>SPA: New access_token<br/>(+ new refresh_token if rotation ON)
        SPA->>Kong: Retry API call with new access_token
        Kong->>SPA: 200 OK
    else Refresh token expired/revoked
        KC->>SPA: 400 invalid_grant
        SPA->>SPA: Clear session
        SPA->>SPA: Redirect to Keycloak login
    end
```

---

## Role-Based Authorization Flow

```mermaid
flowchart TD
    REQ[Authenticated Request] --> KONG[Kong JWT Plugin]
    KONG --> CLAIMS[Extract realm_access.roles from JWT]

    CLAIMS --> ROUTE{Request path}

    ROUTE -->|/api/trips, /api/activities, etc.| TRAV{Has traveller or admin?}
    TRAV -->|Yes| API_OWN[Express ownership check<br/>trip.user_id = local userId]
    TRAV -->|No| DENY1[403 Forbidden]

    ROUTE -->|/api/admin/*| ADM{Has admin role?}
    ADM -->|Yes| API_ADMIN[Admin controller]
    ADM -->|No| DENY2[403 Forbidden]

    API_OWN -->|Owner| ALLOW[200 + data]
    API_OWN -->|Not owner| DENY3[403 Forbidden]
    API_ADMIN --> ALLOW
```

---

## Protected API Flow — Trip Ownership

```mermaid
sequenceDiagram
    participant SPA
    participant Kong
    participant API as Express
    participant TS as tripService
    participant DB as PostgreSQL

    SPA->>Kong: PUT /api/trips/42<br/>Bearer JWT (sub=kc-uuid-123)
    Kong->>Kong: Validate JWT
    Kong->>API: Forward request

    API->>DB: SELECT id FROM users WHERE keycloak_sub = 'kc-uuid-123'
    DB->>API: userId = 7

    API->>TS: updateTrip(42, userId=7, updates)
    TS->>DB: SELECT * FROM trips WHERE id = 42
    DB->>TS: trip (user_id=7)

    alt trip.user_id === 7
        TS->>DB: UPDATE trips ...
        DB->>TS: updated trip
        TS->>API: success
        API->>Kong: 200
        Kong->>SPA: 200
    else trip.user_id !== 7
        TS->>API: AppError 403
        API->>Kong: 403
        Kong->>SPA: 403
    end
```

---

## User Logout Flow

```mermaid
sequenceDiagram
    actor User
    participant SPA as React SPA
    participant KC as Keycloak

    User->>SPA: Click Logout
    SPA->>SPA: Clear access token from memory
    SPA->>SPA: Clear apiClient Authorization header
    SPA->>KC: Redirect /logout<br/>?id_token_hint=...<br/>&post_logout_redirect_uri=...

    KC->>KC: Destroy SSO session
    KC->>SPA: Redirect to post_logout_redirect_uri
    SPA->>User: Show login / home page
```

---

## Public API Flow (No Authentication)

```mermaid
sequenceDiagram
    participant Visitor
    participant SPA as PublicItineraryView
    participant Kong
    participant API as Express
    participant DB as PostgreSQL

    Visitor->>SPA: /public/trips/5/itinerary
    SPA->>Kong: GET /api/public/trips/5/itinerary<br/>(no Authorization)
    Kong->>Kong: Rate limit only (no JWT)
    Kong->>API: Forward
    API->>DB: SELECT trip + activities
    DB->>API: public-safe data
    API->>Kong: 200
    Kong->>SPA: 200
    SPA->>Visitor: Read-only itinerary
```

---

## Future Microservice Architecture

```mermaid
graph TB
    subgraph Clients
        WEB[Web SPA]
        MOB[Mobile]
        ADM[Admin]
    end

    KC[Keycloak]
    KONG[Kong API Gateway]

    subgraph Services["Microservices (future)"]
        TRIP[trip-service<br/>/api/trips]
        ACT[activity-service<br/>/api/activities]
        USER[user-service<br/>/api/users]
        BUDGET[budget-service<br/>/api/budget]
        NOTIF[notification-service]
        PUBLIC[public-service<br/>/api/public]
    end

    subgraph Data
        TRIP_DB[(trips DB)]
        USER_DB[(users DB)]
        EVENTS[(Event Bus<br/>Kafka/NATS - future)]
    end

    WEB --> KC
    WEB --> KONG
    MOB --> KC
    MOB --> KONG
    ADM --> KC
    ADM --> KONG

    KONG --> TRIP
    KONG --> ACT
    KONG --> USER
    KONG --> BUDGET
    KONG --> PUBLIC

    TRIP --> TRIP_DB
    USER --> USER_DB
    TRIP -.-> EVENTS
    ACT -.-> EVENTS
    NOTIF -.-> EVENTS

    style KONG fill:#fff3e0
    style KC fill:#e3f2fd
```

**Migration path:** Extract services behind Kong without client URL changes. Monolith routes become Kong upstream targets one at a time.

---

## Deployment Architecture — Production

```mermaid
graph TB
    subgraph Internet
        USERS[Users]
    end

    subgraph DMZ["Edge / CDN"]
        CDN[CDN / WAF<br/>Static SPA assets]
        LB[Load Balancer<br/>TLS termination]
    end

    subgraph AppTier["Application Tier (Kubernetes / VM Scale Set)"]
        KONG1[Kong Gateway x N]
        API1[Express API x N]
        KC1[Keycloak x N<br/>HA cluster]
    end

    subgraph DataTier["Data Tier"]
        PG_APP[(PostgreSQL<br/>travel_planner<br/>Primary + Replica)]
        PG_KC[(PostgreSQL<br/>keycloak)]
        S3[(Object Storage<br/>avatars/uploads)]
    end

    subgraph Observability
        PROM[Prometheus]
        LOGS[Centralized Logging]
    end

    USERS --> CDN
    USERS --> LB
    CDN --> USERS
    LB --> KONG1
    KONG1 --> API1
    KONG1 --> KC1
    API1 --> PG_APP
    API1 --> S3
    KC1 --> PG_KC
    KONG1 --> PROM
    API1 --> LOGS
```

---

## Deployment Architecture — Local Development

```mermaid
graph TB
    subgraph Host["Developer Machine"]
        subgraph DockerCompose["docker-compose.enterprise.yml"]
            PG[(postgres:5432)]
            KC[keycloak:8080]
            KONG[kong:8000]
            API[express:3000]
        end

        VITE[Vite Dev Server :3001]
    end

    DEV[Developer Browser]

    DEV --> VITE
    DEV -->|API calls| KONG
    DEV -->|Login| KC
    VITE -.->|HMR| DEV

    KONG --> API
    API --> PG
    KC --> PG

    style DockerCompose fill:#f5f5f5
```

---

## Network Diagram

```mermaid
graph LR
    subgraph PublicNetwork["Public Network"]
        BROWSER[Browser]
    end

    subgraph DMZPorts["Published Ports"]
        P3001[":3001 Frontend"]
        P8000[":8000 Kong Proxy"]
        P8080[":8080 Keycloak"]
    end

    subgraph InternalNetwork["Docker Internal Network: globetrotter-net"]
        EXPRESS["express:3000"]
        PGPRI["postgres:5432"]
        KONGINT["kong:8000"]
        KCINT["keycloak:8080"]
        KONGADM["kong:8001 Admin"]
    end

    BROWSER --> P3001
    BROWSER --> P8000
    BROWSER --> P8080

    P8000 --- KONGINT
    P8080 --- KCINT
    KONGINT --> EXPRESS
    KONGINT -.->|JWKS| KCINT
    EXPRESS --> PGPRI
    KCINT --> PGPRI

    KONGADM -.->|NOT published| X[Blocked from host]

    style InternalNetwork fill:#e8f5e9
    style KONGADM fill:#ffcdd2
```

---

## State Management Flow — Enterprise Auth

```mermaid
graph TD
    subgraph Browser
        OIDC[oidcService / AuthContext]
        AT[Access Token in memory]
        RT[Refresh Token storage]
        API_C[apiClient.js]
        OIDC --> AT
        OIDC --> RT
        AT --> API_C
    end

    subgraph Keycloak
        SESSION[SSO Session Cookie]
        TOKEN_EP[Token Endpoint]
    end

    subgraph Kong
        JWT_P[JWT Plugin]
    end

    API_C -->|Bearer token| JWT_P
    OIDC -->|Refresh grant| TOKEN_EP
    TOKEN_EP --> OIDC
    OIDC <-->|Login redirect| SESSION

    RT -->|grant_type=refresh_token| TOKEN_EP
```

---

## Migration State — Dual Auth (Transition)

```mermaid
stateDiagram-v2
    [*] --> LegacyJWT: Current production

    LegacyJWT --> ParallelRun: Deploy Keycloak + Kong
    ParallelRun --> ParallelRun: Feature flag USE_KEYCLOAK_AUTH

    ParallelRun --> KeycloakOnly: Migrate all users
    KeycloakOnly --> LegacyRemoved: Remove /auth/login, JWT_SECRET

    ParallelRun --> LegacyJWT: Rollback flag OFF

    KeycloakOnly --> [*]
    LegacyRemoved --> [*]
```

---

## Component Map — Current vs Proposed

```mermaid
graph LR
    subgraph Current["Current (CODEBASE_GRAPH.md)"]
        C_SPA[SPA] --> C_EXP[Express :3000]
        C_SPA -->|localStorage JWT| C_EXP
        C_EXP --> C_PG[(PostgreSQL)]
    end

    subgraph Proposed["Proposed Enterprise"]
        P_SPA[SPA] --> P_KC[Keycloak]
        P_SPA -->|OIDC tokens| P_KONG[Kong :8000]
        P_KONG --> P_EXP[Express internal]
        P_EXP --> P_PG[(PostgreSQL)]
        P_KONG -.->|JWKS| P_KC
    end
```

---

*All diagrams describe the **proposed** architecture. Current implementation diagrams remain in `CODEBASE_GRAPH.md`.*
