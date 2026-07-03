# GlobeTrotter — Codebase Graph

**Document version:** 1.0  
**Purpose:** Visual architecture reference derived from the actual implementation  
**Note:** Diagrams reflect code as of July 3, 2026. No invented layers or modules.

---

## High-Level Project Architecture

```mermaid
graph TD
    subgraph Client["Browser — React SPA (Vite, port 3001)"]
        UI[React Components]
        CTX[AuthContext]
        RTR[React Router]
        SVC_FE[Frontend Services<br/>axios]
        UI --> CTX
        UI --> RTR
        UI --> SVC_FE
        CTX --> SVC_FE
    end

    subgraph Server["Node.js — Express API (port 3000)"]
        APP[app.js]
        MW[Middleware<br/>CORS, JSON, Auth, Validation]
        RTE[Routes]
        CTL[Controllers]
        SVC_BE[Services]
        DB_POOL[(PostgreSQL Pool<br/>config/database.js)]
        UPLOADS[/uploads static/]
        APP --> MW --> RTE --> CTL --> SVC_BE --> DB_POOL
        APP --> UPLOADS
    end

    subgraph Database["PostgreSQL — travel_planner"]
        T_USERS[(users)]
        T_TRIPS[(trips)]
        T_ACT[(activities)]
        T_USERS --> T_TRIPS --> T_ACT
    end

    SVC_FE -->|"/api/* JSON + JWT"| APP
    DB_POOL --> Database
```

---

## Folder Structure

```mermaid
graph TD
    ROOT[Odoo GlobeTrotter/]

    ROOT --> BE[Backend Root]
    ROOT --> FE[frontend/]
    ROOT --> DOCS[*.md docs — 20+ files]
    ROOT --> SCRIPTS[scripts/ + root *.js utilities]

    BE --> server[server.js]
    BE --> app[app.js]
    BE --> config[config/<br/>config.js, database.js]
    BE --> routes[routes/<br/>index, auth, trip, activity, public, upload]
    BE --> controllers[controllers/<br/>auth, trip, activity, budget, public]
    BE --> services[services/<br/>user, trip, activity, budget]
    BE --> middleware[middleware/<br/>auth, errorHandler, validation]
    BE --> utils[utils/<br/>jwt, password, emailValidator]
    BE --> uploads_dir[uploads/]

    FE --> fe_src[src/]
    FE --> fe_cfg[vite.config.js<br/>package.json<br/>index.html]

    fe_src --> components[components/<br/>24 JSX + 18 CSS]
    fe_src --> context[context/<br/>AuthContext.jsx]
    fe_src --> fe_services[services/<br/>auth, trip, activity, public]
    fe_src --> fe_config[config/api.js]
    fe_src --> fe_utils[utils/emailValidator.js]
    fe_src --> assets[assets/<br/>README only]
    fe_src --> main[main.jsx]
    fe_src --> App[App.jsx]

    style DOCS fill:#fff3cd
    style SCRIPTS fill:#fff3cd
```

---

## Component Dependency Graph

```mermaid
graph TD
    main[main.jsx] --> App[App.jsx]
    App --> AuthProvider[AuthProvider / AuthContext]
    App --> BrowserRouter[BrowserRouter]
    BrowserRouter --> AppRoot[AppRoot]
    AppRoot --> Header[Header.jsx]
    AppRoot --> Loader[Loader.jsx]
    AppRoot --> Routes[AppRoutes]

    Routes --> Login[Login.jsx]
    Routes --> Signup[Signup.jsx]
    Routes --> ProtectedRoute[ProtectedRoute.jsx]
    Routes --> PublicItinerary[PublicItineraryView.jsx]

    ProtectedRoute --> Dashboard[Dashboard.jsx]
    ProtectedRoute --> Profile[Profile.jsx]

    Login --> ErrorDialog[ErrorDialog.jsx]
    Signup --> ErrorDialog
    Login --> AuthContext
    Signup --> AuthContext

    Dashboard --> Carousel[Carousel.jsx]
    Dashboard --> TripList[TripList.jsx]
    Dashboard --> ActivityList[ActivityList.jsx]
    Dashboard --> ItineraryView[ItineraryView.jsx]
    Dashboard --> BudgetView[BudgetView.jsx]
    Dashboard --> TimelineView[TimelineView.jsx]
    Dashboard --> ToastContainer[ToastContainer.jsx]

    TripList --> TripCard[TripCard.jsx]
    TripList --> TripForm[TripForm.jsx]
    TripList --> ConfirmDialog[ConfirmDialog.jsx]
    TripList --> tripService[tripService.js]

    ActivityList --> ActivityItem[ActivityItem.jsx]
    ActivityList --> ActivityForm[ActivityForm.jsx]
    ActivityList --> ConfirmDialog
    ActivityList --> activityService[activityService.js]

    ItineraryView --> tripService
    BudgetView --> tripService
    TimelineView --> tripService
    PublicItinerary --> publicService[publicService.js]

    Profile --> authService[authService.js]
    TripForm --> tripService
    ActivityForm --> activityService

    authService --> api_config[config/api.js]
    tripService --> authService
    activityService --> authService

    AuthContext --> authService
    Header --> AuthContext
    ProtectedRoute --> AuthContext
```

---

## Authentication Flow

```mermaid
sequenceDiagram
    actor User
    participant Login as Login.jsx
    participant CTX as AuthContext
    participant AS as authService.js
    participant API as POST /api/auth/login
    participant AC as authController
    participant US as userService
    participant DB as PostgreSQL

    User->>Login: Submit email + password
    Login->>CTX: login(email, password)
    CTX->>AS: loginAPI(email, password)
    AS->>API: POST /auth/login
    API->>AC: login handler
    AC->>US: findByEmail(email)
    US->>DB: SELECT users WHERE email
    DB-->>US: user + password_hash
    AC->>AC: verifyPassword(bcrypt)
    AC->>AC: generateToken(userId, email)
    AC-->>AS: { user, token }
    AS-->>CTX: response.data
    CTX->>CTX: setToken(localStorage)
    CTX->>CTX: setAuthHeader(axios)
    CTX->>CTX: setUser(user)
    CTX-->>Login: { success: true }
    Login->>Login: navigate(/dashboard)

    Note over CTX,AS: On app init with existing token
    CTX->>AS: getCurrentUser()
    AS->>API: GET /api/auth/me + Bearer token
    API->>AC: getMe (authenticate middleware)
    AC->>US: findById(userId)
    US->>DB: SELECT users
    DB-->>CTX: user set or token cleared
```

---

## User Navigation Flow

```mermaid
flowchart TD
    START([User opens app]) --> ROOT["/"]
    ROOT --> REDIRECT_DASH["Navigate /dashboard"]

    REDIRECT_DASH --> AUTH_CHECK{AuthContext<br/>isAuthenticated?}
    AUTH_CHECK -->|loading| LOADER[Show Loader]
    AUTH_CHECK -->|no| LOGIN["/login"]
    AUTH_CHECK -->|yes| DASH["/dashboard"]

    LOGIN --> SIGNUP_LINK["/signup"]
    SIGNUP_LINK --> SIGNUP["/signup"]
    LOGIN -->|success| DASH
    SIGNUP -->|success| DASH

    DASH --> SELECT_TRIP{Select trip card?}
    SELECT_TRIP -->|yes| VIEW_TOGGLE[View mode toggle]
    SELECT_TRIP -->|no| EMPTY_RIGHT[Empty right panel hint]

    VIEW_TOGGLE --> ACT[Activities — CRUD]
    VIEW_TOGGLE --> ITIN[Itinerary — read-only]
    VIEW_TOGGLE --> BUD[Budget — SQL totals]
    VIEW_TOGGLE --> TIME[Timeline — collapsible days]

    DASH --> HEADER_NAV[Header]
    HEADER_NAV --> PROFILE["/profile"]
    HEADER_NAV --> LOGOUT[logout → /login]

  PROFILE --> AVATAR[Upload avatar /api/upload]
    PROFILE --> DELETE[Delete account → /login]

    PUBLIC(["/public/trips/:tripId/itinerary"]) --> PUBLIC_VIEW[PublicItineraryView<br/>no header, read-only]

    style PUBLIC fill:#e8f4fd
    style DASH fill:#e8fde8
```

---

## API Communication Flow

```mermaid
sequenceDiagram
    participant Comp as React Component
    participant SVC as tripService / activityService
    participant AX as axios instance<br/>(authService.js)
    participant VITE as Vite Proxy :3001→:3000
    participant EXP as Express app.js
    participant AUTH as authenticate middleware
    participant CTL as Controller
    participant SVC_BE as Service
    participant PG as PostgreSQL

    Comp->>SVC: getTrips() / createActivity()
    SVC->>AX: api.get/post/put/delete
    Note over AX: Authorization: Bearer token<br/>from localStorage
    AX->>VITE: /api/trips (dev only)
    VITE->>EXP: http://localhost:3000/api/trips
    EXP->>AUTH: Verify JWT
    AUTH->>CTL: req.user = { userId, email }
    CTL->>SVC_BE: Business logic + ownership check
    SVC_BE->>PG: Parameterized SQL
    PG-->>SVC_BE: rows
    SVC_BE-->>CTL: data
    CTL-->>AX: { success, data }
    AX-->>Comp: response.data

    Note over Comp,PG: Public itinerary bypasses JWT
    Comp->>AX: publicService GET /public/trips/:id/itinerary
    AX->>EXP: No auth middleware
    EXP->>CTL: publicController
```

---

## State Management Flow

```mermaid
graph TD
    subgraph Global["Global State — AuthContext"]
        USER[user: null | User]
        LOADING[loading: boolean]
        ERR[error: null | string]
        AUTH_FLAG[isAuthenticated: !!user]
        METHODS[signup, login, logout, clearError]
    end

    subgraph Persist["Persistence"]
        LS[(localStorage token)]
    end

    subgraph DashboardState["Dashboard Local State"]
        TRIP_ID[selectedTripId]
        VIEW[viewMode: activities|itinerary|budget|timeline]
        TOAST[toasts via useToast]
    end

    subgraph TripListState["TripList Local State"]
        TRIPS[trips array]
        TL_LOAD[loading, error]
        TL_FORM[showForm, editingTrip]
    end

    subgraph ActivityState["ActivityList Local State"]
        ACTS[activities array]
        AL_LOAD[loading, error]
        AL_FORM[showForm, editingActivity]
    end

    subgraph ViewState["Itinerary / Budget / Timeline"]
        FETCHED[cached API response per mount]
    end

    LS <-->|init + login/logout| Global
    METHODS --> LS

    TRIP_ID -->|prop tripId| ActivityState
    TRIP_ID -->|prop tripId| ViewState

    TripListState -->|onTripSelect| TRIP_ID

    LOGIN_EVT[login success] --> USER
    USER --> AUTH_FLAG
    AUTH_FLAG -->|ProtectedRoute| DashboardState

    MUTATION[Trip/Activity CRUD] -->|fetchTrips/fetchActivities| TripListState
    MUTATION --> ActivityState

    VIEW_SWITCH[change viewMode] -->|unmount/remount| ViewState
    ViewState -->|new useEffect| API_CALL[API fetch]

    style Global fill:#ddeeff
    style Persist fill:#ffffcc
```

---

## Dashboard Component Hierarchy

```mermaid
graph TD
    DASH[Dashboard.jsx]

    DASH --> CAR[Carousel.jsx<br/>hero — Unsplash images]
    DASH --> LAYOUT[dashboard-layout grid]

    LAYOUT --> LEFT[dashboard-left]
    LAYOUT --> RIGHT[dashboard-right]

    LEFT --> TL[TripList.jsx]
    TL --> TLH[trip-list-header<br/>+ New Trip]
    TL --> TG[trip-grid]
    TG --> TC1[TripCard]
    TG --> TC2[TripCard ...]
    TL --> TF[TripForm modal]
    TL --> CD1[ConfirmDialog delete]

    RIGHT --> TOGGLE[view-mode-toggle<br/>4 buttons]
    RIGHT --> VM{viewMode}

    VM -->|activities| AL[ActivityList.jsx]
    VM -->|itinerary| IV[ItineraryView.jsx]
    VM -->|budget| BV[BudgetView.jsx]
    VM -->|timeline| TV[TimelineView.jsx]

    AL --> ALH[activity-list-header]
    AL --> AFG[activities-by-date groups]
    AFG --> AI[ActivityItem]
    AL --> AF[ActivityForm modal]
    AL --> CD2[ConfirmDialog]

    DASH --> TOASTS[ToastContainer]

    style CAR fill:#f0f0f0
    style TOGGLE fill:#e8e0ff
```

---

## Trip Management Component Hierarchy

```mermaid
graph TD
    subgraph TripManagement["Trip Management Feature"]
        TL[TripList.jsx<br/>State: trips, loading, showForm]

        TL --> FETCH[getTrips on mount]
        TL --> CRUD_OPS[Create / Edit / Delete handlers]

        CRUD_OPS --> TF[TripForm.jsx]
        TF --> FIELDS[title, destination<br/>start_date, end_date]
        TF --> VALIDATE[client validate]
        VALIDATE --> API_CREATE[createTrip POST /trips]
        VALIDATE --> API_UPDATE[updateTrip PUT /trips/:id]

        CRUD_OPS --> CD[ConfirmDialog]
        CD --> API_DELETE[deleteTrip DELETE /trips/:id]

        TL --> TC[TripCard.jsx]
        TC --> SELECT[onSelect trip.id]
        TC --> EDIT_BTN[onEdit → TripForm]
        TC --> DEL_BTN[onDelete → ConfirmDialog]

        SELECT --> DASH_STATE[Dashboard selectedTripId]
        API_DELETE -->|if selected| CLEAR[onTripSelect null]
    end

    subgraph BackendTrip["Backend — tripService.js"]
        OWNERSHIP[user_id ownership check]
        SQL_CRUD[INSERT / SELECT / UPDATE / DELETE]
    end

    API_CREATE --> SQL_CRUD
    API_UPDATE --> OWNERSHIP
    API_DELETE --> OWNERSHIP
    FETCH --> SQL_CRUD
```

---

## Data Flow Diagram

```mermaid
flowchart LR
    subgraph UserActions["User Actions"]
        A1[Signup/Login]
        A2[CRUD Trip]
        A3[CRUD Activity]
        A4[View Budget]
        A5[Edit Profile]
        A6[View Public Itinerary]
    end

    subgraph Frontend["Frontend"]
        CTX[AuthContext]
        TS[tripService]
        AS[activityService]
        AUTH[authService]
        PS[publicService]
    end

    subgraph API["Express API"]
        R_AUTH[/api/auth/*]
        R_TRIP[/api/trips/*]
        R_ACT[/api/trips/:id/activities<br/>/api/activities/:id]
        R_BUD[/api/trips/:id/budget]
        R_PUB[/api/public/trips/:id/itinerary]
        R_UP[/api/upload]
    end

    subgraph Services["Services Layer"]
        S_USER[userService]
        S_TRIP[tripService]
        S_ACT[activityService]
        S_BUD[budgetService]
    end

    subgraph Data["PostgreSQL"]
        U[(users)]
        T[(trips)]
        AC[(activities)]
    end

    A1 --> CTX --> AUTH --> R_AUTH --> S_USER --> U
    A2 --> TS --> R_TRIP --> S_TRIP --> T
    A3 --> AS --> R_ACT --> S_ACT --> AC
    A4 --> TS --> R_BUD --> S_BUD --> AC
    A5 --> AUTH --> R_AUTH --> S_USER --> U
    A6 --> PS --> R_PUB --> S_TRIP
    R_PUB --> AC

    T -->|user_id FK| U
    AC -->|trip_id FK| T

    R_UP -->|multer| FS[(uploads/)]
    AUTH -->|avatar_url path| R_UP
```

---

## Database Entity Relationship

```mermaid
erDiagram
  users {
    serial id PK
    varchar email UK
    varchar password_hash
    varchar full_name
    text avatar_url
    jsonb preferences
    timestamp created_at
  }

  trips {
    serial id PK
    int user_id FK
    varchar title
    varchar destination
    date start_date
    date end_date
    timestamp created_at
    timestamp updated_at
  }

  activities {
    serial id PK
    int trip_id FK
    date date
    time time
    varchar title
    text description
    decimal cost
    timestamp created_at
    timestamp updated_at
  }

  users ||--o{ trips : owns
  trips ||--o{ activities : contains
```

---

## Backend Request Pipeline

```mermaid
flowchart LR
    REQ[HTTP Request] --> CORS[CORS middleware]
    CORS --> JSON[express.json]
    JSON --> LOG[Request logger]
    LOG --> ROUTE{Route matcher}

    ROUTE -->|/api/public/*| PUB[publicRoutes<br/>no auth]
    ROUTE -->|/api/upload| UP[uploadRoutes<br/>auth + multer]
    ROUTE -->|/api/*| MAIN[routes/index.js]

    MAIN --> VAL[express-validator]
    VAL --> VWRAP[validate middleware]
    VWRAP --> AUTH_MW[authenticate]
    AUTH_MW --> CTRL[Controller]
    CTRL --> SVC[Service]
    SVC --> Q[query pool]
    Q --> RESP[JSON Response]

    ROUTE -->|unmatched| N404[notFoundHandler]
    N404 --> ERR[errorHandler]
    CTRL -->|throw AppError| ERR
    ERR --> ERRJSON[{ success: false, error }]
```

---

## Frontend Service → API Endpoint Map

```mermaid
graph LR
    subgraph authService
        a1[signup] --> e1[POST /auth/signup]
        a2[login] --> e2[POST /auth/login]
        a3[getCurrentUser] --> e3[GET /auth/me]
        a4[getProfile] --> e4[GET /auth/profile]
        a5[updateProfile] --> e5[PUT /auth/profile]
        a6[changePassword] --> e6[PUT /auth/change-password]
        a7[deleteAccount] --> e7[DELETE /auth/profile]
        a8[uploadImage] --> e8[POST /upload]
    end

    subgraph tripService
        t1[getTrips] --> et1[GET /trips]
        t2[createTrip] --> et2[POST /trips]
        t3[updateTrip] --> et3[PUT /trips/:id]
        t4[deleteTrip] --> et4[DELETE /trips/:id]
        t5[getItinerary] --> et5[GET /trips/:id/itinerary]
        t6[getBudget] --> et6[GET /trips/:id/budget]
    end

    subgraph activityService
        ac1[getActivities] --> ea1[GET /trips/:id/activities]
        ac2[createActivity] --> ea2[POST /trips/:id/activities]
        ac3[updateActivity] --> ea3[PUT /activities/:id]
        ac4[deleteActivity] --> ea4[DELETE /activities/:id]
    end

    subgraph publicService
        p1[getPublicItinerary] --> ep1[GET /public/trips/:id/itinerary]
    end
```

---

## Legend

| Symbol | Meaning |
|--------|---------|
| Solid arrow | Direct import or call |
| Dashed box | Logical grouping |
| Yellow fill | Technical debt / non-runtime |
| FK | Foreign key relationship |

---

*End of Codebase Graph*
