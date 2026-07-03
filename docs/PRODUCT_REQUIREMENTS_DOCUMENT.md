# GlobeTrotter — Product Requirements Document

**Product:** GlobeTrotter (Intelligent Travel Planner)  
**Version:** 1.0  
**Status:** MVP / Active Development  
**Last updated:** July 3, 2026  
**Owner:** Engineering & Product

---

# Executive Summary

GlobeTrotter is a web application that helps individuals plan trips end-to-end: create travel plans, schedule day-by-day activities, track estimated costs, and optionally share read-only itineraries. The product targets leisure travelers who want a simple, persistent alternative to spreadsheets and notes.

The current release is a **functional MVP** built as a full-stack application (React + Node.js + PostgreSQL) with JWT authentication, trip and activity management, budget summaries, profile customization, and a public itinerary endpoint. This PRD documents what exists today, what works well, what needs improvement, and how the product should evolve.

---

# Product Vision

**Enable anyone to plan memorable trips with clarity and confidence—one itinerary, one budget, one place.**

Long term, GlobeTrotter should feel as effortless as a modern productivity app while offering travel-specific intelligence (suggestions, maps, collaboration). The near-term vision is a **reliable personal travel planner** with clean UX and trustworthy data persistence.

---

# Problem Statement

### User problems

1. **Fragmented planning** — Dates, activities, and costs live across notes, chats, and spreadsheets.
2. **No single timeline** — Hard to see what happens each day in chronological order.
3. **Budget blindness** — Activity costs are not rolled up into daily or trip totals automatically.
4. **Sharing friction** — Sharing an itinerary with a travel companion requires copy-paste or screenshots.
5. **Account portability** — Users expect login, saved data, and profile settings across devices.

### Market context

Consumer travel planning spans general tools (Google Docs, Notion) and specialized apps (TripIt, Wanderlog). GlobeTrotter competes on **simplicity + full ownership of data + hackathon-grade full-stack transparency** rather than on flights/hotels booking.

---

# Target Users

| Segment | Description | Primary need |
|---------|-------------|--------------|
| **Solo leisure traveler** | Plans 1–3 trips per year | Organize days and costs |
| **Friend group coordinator** | One person plans, others follow | Shareable read-only itinerary |
| **Hackathon evaluator / developer** | Reviews technical implementation | Working CRUD + auth + DB |
| **Student / budget traveler** | Cost-conscious | Daily budget breakdown |

---

# User Personas

### Persona 1: Priya — The Organized Explorer

- **Age:** 28 | **Role:** Marketing manager  
- **Tech comfort:** High  
- **Goals:** Plan a 10-day Europe trip with timed activities and daily spend targets  
- **Pain:** Loses track of bookings scattered in email  
- **Success:** Opens one dashboard, sees full trip timeline and total cost  

### Persona 2: Marcus — The Casual Weekender

- **Age:** 35 | **Role:** Software engineer  
- **Tech comfort:** Very high  
- **Goals:** Quick weekend trip with a few activities  
- **Pain:** Overkill tools feel heavy for short trips  
- **Success:** Creates trip in under 2 minutes, adds 3 activities, done  

### Persona 3: Elena — The Travel Companion

- **Age:** 31 | **Role:** Teacher (not the planner)  
- **Tech comfort:** Medium  
- **Goals:** View friend's itinerary without creating an account  
- **Pain:** Doesn't want another app login  
- **Success:** Opens shared link, sees day-by-day plan clearly marked read-only  

---

# Core User Journey

```text
Discover → Register/Login → Dashboard → Create Trip → Select Trip
    → Add Activities → View Itinerary/Budget/Timeline → (Optional) Share Public Link
    → Manage Profile → Logout
```

### Detailed flow

1. User visits app → redirected to login if unauthenticated.
2. User signs up or logs in → JWT stored, dashboard loads.
3. User sees hero carousel and empty or populated trip list.
4. User creates trip (title, destination, dates).
5. User selects trip card → right panel activates with view tabs.
6. User adds activities (date, time, title, description, cost).
7. User switches to Budget to see totals and daily breakdown.
8. User opens Profile to update name, email, avatar, password.
9. *(Gap today)* User must manually construct public URL to share itinerary.
10. User logs out → token cleared.

---

# Existing Features

## Authentication & account

| Feature | Status | Notes |
|---------|--------|-------|
| Email/password signup | ✅ Shipped | Min 6 char password |
| Login / logout | ✅ Shipped | JWT in localStorage |
| Protected routes | ✅ Shipped | Dashboard, Profile |
| Session restore on refresh | ✅ Shipped | `/auth/me` validation |
| Change password | ✅ Shipped | Profile page |
| Delete account | ✅ Shipped | Cascade deletes trips |
| Email domain validation | ✅ Shipped | Disposable email blocked |

## Trip management

| Feature | Status | Notes |
|---------|--------|-------|
| Create / edit / delete trips | ✅ Shipped | Modal form |
| Trip list with cards | ✅ Shipped | Grid layout |
| Trip selection | ✅ Shipped | Local state, not URL |
| Date validation | ✅ Shipped | end ≥ start |

## Activities

| Feature | Status | Notes |
|---------|--------|-------|
| CRUD activities per trip | ✅ Shipped | Grouped by date |
| Time scheduling | ✅ Shipped | 24h input, 12h display |
| Cost per activity | ✅ Shipped | Optional decimal |
| Description | ✅ Shipped | Optional text |

## Views

| Feature | Status | Notes |
|---------|--------|-------|
| Activities (editable list) | ✅ Shipped | Primary management view |
| Itinerary (read-only) | ✅ Shipped | Overlaps Activities |
| Budget summary | ✅ Shipped | SQL aggregation |
| Timeline (collapsible days) | ✅ Shipped | Overlaps Itinerary |
| Hero carousel | ✅ Shipped | CSS 3D animation |

## Profile & media

| Feature | Status | Notes |
|---------|--------|-------|
| Full name, email | ✅ Shipped | |
| Avatar upload | ✅ Shipped | multer, 5MB limit |
| Preferences (currency, language) | ⚠️ Partial | Stored in DB; UI incomplete |
| Account created date | ✅ Shipped | Display only |

## Sharing

| Feature | Status | Notes |
|---------|--------|-------|
| Public itinerary API | ✅ Shipped | No auth required |
| Public itinerary page | ✅ Shipped | `/public/trips/:id/itinerary` |
| Share button / copy link | ❌ Missing | No dashboard UI |
| Trip privacy toggle | ❌ Missing | Any trip ID is accessible |

---

# Feature Analysis

### High-value features (retain & invest)

- **Trip + activity CRUD** — Core loop; stable backend ownership model.
- **Budget aggregation** — Differentiated; computed in SQL, not mocked.
- **Auth + profile** — Expected baseline for a personal planner.
- **Toast + confirm dialogs** — Good destructive-action UX.

### Features needing consolidation

- **Itinerary / Timeline / Activities** — Three presentations of similar data; confuse users.
- **Multiple setup markdown files** — Resolved via `docs/SETUP.md` (engineering cleanup).

### Features needing completion

- **Share itinerary** — Backend ready; product incomplete without UI and privacy flag.
- **User preferences** — Currency should drive budget display.
- **Carousel navigation** — Buttons present but non-functional.

---

# Product Strengths

1. Real database persistence (PostgreSQL) — no mock data.
2. Clear backend layering and security (JWT, bcrypt, ownership checks).
3. Functional dashboard with responsive two-column layout.
4. Budget feature with daily breakdown and average comparison.
5. Public read-only itinerary foundation for collaboration.
6. Professional error handling patterns (API envelope, validation details).

---

# Product Weaknesses

1. No in-app sharing UX despite public API existing.
2. Redundant trip detail views (4 tabs, overlapping data).
3. Trip selection not reflected in URL — no deep linking or refresh persistence.
4. Preferences (currency/language) not exposed in UI.
5. No onboarding for first-time users beyond empty states.
6. No search, filters, or trip templates.
7. No mobile-native patterns (offline, push) — web only.
8. Accessibility gaps on non-button interactive elements.

---

# UX Goals

| Goal | Metric / criterion |
|------|-------------------|
| **Clarity** | User understands left = trips, right = details within 10 seconds |
| **Speed** | Create trip + first activity in &lt; 3 minutes |
| **Confidence** | Confirm before delete; toast on success |
| **Shareability** | Copy share link in ≤ 2 clicks (future) |
| **Accessibility** | Core flows keyboard-operable (target: WCAG 2.1 AA) |
| **Consistency** | Unified buttons, forms, modals across app |

---

# Technical Goals

| Goal | Current state | Target |
|------|---------------|--------|
| Maintainable folder structure | Improved via `pages/`, `docs/` | Feature-based organization |
| Single setup path | `docs/SETUP.md` | One authoritative guide |
| No dead dependencies | GSAP removed | package.json reflects usage |
| Canonical DB schema | `scripts/init-database.js` | Documented in SETUP |
| API client consistency | Shared `apiClient.js` | All services use one instance |
| Test coverage | None | API + critical path E2E (future phase) |
| Production security | Dev defaults exist | Env-enforced secrets |

---

# Non-functional Requirements

### Performance

- Dashboard loads trip list within 2s on broadband for &lt; 50 trips.
- Activity list renders acceptably for &lt; 200 activities per trip.

### Security

- Passwords hashed with bcrypt (10 rounds).
- JWT required for all private endpoints.
- Parameterized SQL queries only.
- File uploads: images only, 5MB max, authenticated upload.
- Production: strong `JWT_SECRET`, no default secrets.

### Reliability

- Database connection pool with graceful server start if DB temporarily unavailable.
- Consistent JSON error responses.

### Scalability

- Stateless API suitable for horizontal scaling.
- File uploads require shared storage strategy for multi-instance deploy (future).

### Compatibility

- Modern browsers (Chrome, Firefox, Safari, Edge — last 2 versions).
- Responsive layout: mobile ≥ 320px width.

### Maintainability

- Documented architecture in `docs/`.
- No debug scripts in repository root.
- Meaningful naming; no duplicate utilities without justification.

---

# Future Scope

### Phase A — Product completion (0–3 months)

- Share itinerary UI + trip `is_public` flag
- Merge Itinerary/Timeline views
- URL-synced trip selection
- Preferences UI (currency)
- Trip budget target vs actual

### Phase B — Quality (3–6 months)

- Automated test suite + CI
- Design system / shared UI primitives
- Accessibility audit remediation
- Activity date validation within trip range

### Phase C — Growth (6–12 months)

- Collaborative trips (multi-user)
- Export PDF / calendar (ICS)
- Destination suggestions / maps integration
- Mobile PWA
- Notifications (email reminders)

---

# Success Metrics

| Metric | Definition | MVP target |
|--------|------------|------------|
| **Activation** | User creates ≥1 trip within first session | 60% of signups |
| **Engagement** | User adds ≥3 activities per trip | 50% of trips |
| **Retention** | Return within 7 days | 30% (informal) |
| **Task success** | Complete trip CRUD without error | 95% |
| **Share usage** | Public link copied (when shipped) | Track via analytics |
| **Engineering health** | CI green, zero critical a11y issues | Post Phase B |

---

# Risks

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Public trips enumerable by ID | High | Privacy | `is_public` flag + 404 when private |
| JWT in localStorage (XSS) | Medium | Security | CSP, sanitize inputs; consider httpOnly cookies later |
| Schema drift | Medium | Ops | `npm run db:init` + `db:verify` |
| View redundancy confuses users | Medium | UX | Consolidate tabs in Phase A |
| No tests → regressions | High | Quality | CI + integration tests |
| Uploads on local disk | Low (MVP) | Scale | S3 migration before multi-instance |

---

# Engineering Constraints

1. **Stack locked for MVP:** React 18, Vite, Express, PostgreSQL — no framework migration.
2. **No feature development** during cleanup sprint — organize and harden only.
3. **Backward compatibility:** Existing API contracts preserved unless documented breaking change.
4. **Windows + Unix dev environments** supported via npm scripts and batch helpers.
5. **Monorepo layout:** Backend at root, frontend in `/frontend`.
6. **Environment secrets** never committed to git.

---

# Design Principles

1. **Progressive disclosure** — Show trip details only when a trip is selected.
2. **Feedback always** — Loading states, toasts, validation messages.
3. **Safe destruction** — Confirm dialogs for delete account, trip, activity.
4. **Read vs write separation** — Itinerary/timeline are read-only; activities tab is for edits.
5. **Calm visual design** — White cards, soft shadows, purple accent gradient.
6. **Mobile-first responsiveness** — Single-column dashboard on narrow screens.
7. **Plain language** — Empty states explain next action clearly.

---

# Product Roadmap Overview

Aligned with `docs/IMPLEMENTATION_ROADMAP.md`:

| Quarter | Theme | Key deliverables |
|---------|-------|------------------|
| **Q1** | Foundation & clarity | Repo cleanup, docs, design tokens, routing |
| **Q2** | Feature completion | Sharing, view consolidation, preferences |
| **Q3** | Quality & scale | Tests, CI, a11y, deployment guide |
| **Q4** | Collaboration | Multi-user trips, exports, integrations |

---

# Appendix: Technical Reference

- **API documentation:** `docs/API_DOCUMENTATION.md`
- **Architecture analysis:** `docs/PROJECT_ANALYSIS.md`
- **Implementation roadmap:** `docs/IMPLEMENTATION_ROADMAP.md`
- **Architecture diagrams:** `docs/CODEBASE_GRAPH.md`
- **Setup guide:** `docs/SETUP.md`

---

*This PRD reflects the product as implemented in the GlobeTrotter codebase and should be updated when features ship or scope changes.*
