# GlobeTrotter — Implementation Roadmap

**Document version:** 1.0  
**Based on:** `PROJECT_ANALYSIS.md` (July 3, 2026)  
**Audience:** Senior engineers continuing development  
**Principle:** Phases are sequenced to reduce risk, establish foundations first, then build features on stable ground.

---

## Roadmap Overview

| Phase | Name | Complexity | Duration Estimate |
|-------|------|------------|-------------------|
| 1 | Foundation & Repository Hygiene | Medium | 1–2 weeks |
| 2 | Design System & Shared UI Primitives | Medium | 1–2 weeks |
| 3 | Application Shell & Routing | Medium | 1 week |
| 4 | Authentication Hardening | Medium | 1 week |
| 5 | Dashboard Architecture Refactor | High | 2 weeks |
| 6 | Trip Management Enhancement | Medium | 1–2 weeks |
| 7 | Activities Enhancement | Medium | 1–2 weeks |
| 8 | Budget & Financial UX | Medium | 1 week |
| 9 | Itinerary, Timeline & Sharing | Medium | 1–2 weeks |
| 10 | Motion & Carousel Polish | Low | 3–5 days |
| 11 | Accessibility & Inclusive UX | Medium | 1 week |
| 12 | Testing, CI & Production Polish | High | 2 weeks |

**Total estimated effort:** 12–16 weeks (1 senior engineer, part-time adjustments for team size)

---

# Phase 1 — Foundation & Repository Hygiene

## Purpose

Establish a trustworthy development baseline: one schema source of truth, clean repo structure, working local setup, and archived historical fix documentation.

## Objectives

- Single canonical database schema and migration path
- Consolidated setup documentation
- Remove or relocate non-runtime scripts
- Fix broken asset references
- Environment variable template verified

## Files Likely Affected

| Area | Files |
|------|-------|
| Schema | `schema.sql`, `scripts/init-database.js`, `create-tables.js`, `scripts/verify-schema.js` |
| Docs | `README.md`, `START_HERE.md`, all `*_FIX*.md` → `docs/archive/` |
| Config | `.env.example` (create if missing), `package.json` scripts |
| Assets | `frontend/src/assets/`, `frontend/src/components/Auth.css` |
| Cleanup | `diagnose-*.js`, `check-*.js`, `fix_schema.js`, `FILES_TO_DELETE.md` |

## Expected Deliverables

1. `schema.sql` with full CREATE TABLE statements matching production code
2. `npm run db:init` as documented single setup command
3. `docs/SETUP.md` replacing scattered fix guides
4. Auth background image committed OR CSS updated to gradient fallback
5. `docs/archive/` containing historical troubleshooting markdown
6. Root README updated to reflect actual folder structure (no `pages/`)

## Dependencies

- None (first phase)

## Estimated Complexity

**Medium** — Mostly organizational; schema alignment requires careful review.

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Dropping tables in init script destroys data | Add `db:migrate` mode that only applies deltas |
| Team members rely on old fix docs | Index archive with pointers from new SETUP.md |
| `.env` not in repo | Ship `.env.example` with all required keys |

## Testing Requirements

- `npm run db:verify` passes on fresh database
- Backend starts and `/api/health` returns 200
- Frontend builds without asset resolution errors
- Manual smoke: signup → create trip → add activity

## Success Criteria

- [ ] New developer can set up in &lt; 30 minutes using only `docs/SETUP.md`
- [ ] `schema.sql` matches `init-database.js` table definitions
- [ ] Zero broken asset 404s in browser network tab on login page
- [ ] Root directory has ≤ 3 markdown files (README + pointers)

## Suggested Implementation Order

1. Audit and merge schema into `schema.sql`
2. Create `.env.example`
3. Fix or remove auth background reference
4. Move fix docs to `docs/archive/`
5. Update README and package.json scripts
6. Run full smoke test

## Review Checkpoints

- **CP1.1:** Schema review — DBA or senior signs off on constraints/indexes
- **CP1.2:** Fresh clone test — someone not on the team follows SETUP.md only

---

# Phase 2 — Design System & Shared UI Primitives

## Purpose

Reduce CSS duplication, unify visual language, and accelerate future UI work with reusable components.

## Objectives

- Define design tokens (color, spacing, typography, radius, shadows)
- Extract shared components: Button, Input, TextArea, Modal, FormField, Card
- Standardize loading and empty states
- Document component API in `docs/DESIGN_SYSTEM.md`

## Files Likely Affected

| Area | Files |
|------|-------|
| New | `frontend/src/styles/tokens.css`, `frontend/src/components/ui/*` |
| Refactor | `Auth.css`, `TripForm.css`, `ActivityForm.css`, `ConfirmDialog.css`, `ErrorDialog.css`, `Header.css` |
| Global | `App.css`, `index.html` (font strategy) |

## Expected Deliverables

1. `tokens.css` with CSS custom properties
2. UI primitive components used by at least Login and TripForm
3. Design system doc with usage examples
4. Emoji icons replaced with SVG in at least trip/activity actions (optional stretch)

## Dependencies

- Phase 1 complete (stable dev environment)

## Estimated Complexity

**Medium** — Incremental migration; avoid big-bang rewrite.

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Visual regressions | Screenshot comparison before/after |
| Scope creep | Limit primitives to 5–6 components initially |

## Testing Requirements

- Visual review on Chrome, Firefox, Safari
- Responsive check at 320px, 768px, 1024px, 1440px
- Storybook optional but recommended

## Success Criteria

- [ ] Login, Signup, TripForm use shared `Button` and `Input`
- [ ] No duplicate `.form-group` definitions in more than one file
- [ ] Primary color consistent across header, toggles, and auth

## Suggested Implementation Order

1. Define tokens in `tokens.css`, import in `main.jsx`
2. Build `Button`, `Input`, `Modal`
3. Migrate `Login.jsx` / `Signup.jsx`
4. Migrate `TripForm.jsx` / `ActivityForm.jsx`
5. Migrate `ConfirmDialog` / `ErrorDialog` to shared Modal

## Review Checkpoints

- **CP2.1:** Design tokens approved (color contrast WCAG AA)
- **CP2.2:** Auth screens signed off before dashboard migration

---

# Phase 3 — Application Shell & Routing

## Purpose

Improve navigation architecture, URL-driven state, and error handling at the application shell level.

## Objectives

- Introduce `pages/` or `views/` directory for route-level components
- URL-synced trip selection: `/dashboard/trips/:tripId`
- Add 404 and error boundary
- Optional: redirect unauthenticated `/` to marketing or login

## Files Likely Affected

| Area | Files |
|------|-------|
| Routing | `frontend/src/App.jsx` |
| New | `frontend/src/pages/DashboardPage.jsx`, `NotFound.jsx`, `ErrorBoundary.jsx` |
| State | `Dashboard.jsx`, `TripList.jsx` |
| Header | `Header.jsx` (active link states) |

## Expected Deliverables

1. Route structure:
   - `/dashboard` — trip list only
   - `/dashboard/trips/:tripId` — trip detail with view query `?view=activities|budget|timeline`
2. `NotFound` page for unknown routes
3. `ErrorBoundary` wrapping route tree
4. Deep links work after page refresh

## Dependencies

- Phase 2 recommended (consistent layout components)

## Estimated Complexity

**Medium**

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Breaking existing bookmarks | Redirect old patterns if any |
| Trip ID invalid in URL | Show friendly error + link to dashboard |

## Testing Requirements

- Manual: refresh on `/dashboard/trips/5` preserves selection
- Manual: invalid trip ID shows error state
- E2E test: navigate via URL directly

## Success Criteria

- [ ] Trip selection survives browser refresh
- [ ] Unknown routes show 404, not blank screen
- [ ] React error in child doesn't white-screen entire app

## Suggested Implementation Order

1. Create `pages/` and move route components
2. Add `:tripId` param to dashboard routes
3. Update `TripList` to `navigate()` on select
4. Add `NotFound` catch-all route
5. Add `ErrorBoundary`

## Review Checkpoints

- **CP3.1:** URL scheme agreed and documented
- **CP3.2:** Deep link QA on mobile

---

# Phase 4 — Authentication Hardening

## Purpose

Strengthen auth security, simplify login UX, and eliminate redirect race conditions.

## Objectives

- Remove setTimeout-based redirect chains in Login
- Consistent error handling across auth flows
- Backend: rate limiting on `/auth/login` and `/auth/signup`
- Require strong `JWT_SECRET` in production
- Optional: httpOnly cookie strategy (document tradeoffs)

## Files Likely Affected

| Area | Files |
|------|-------|
| Frontend | `AuthContext.jsx`, `Login.jsx`, `Signup.jsx`, `ProtectedRoute.jsx` |
| Backend | `authRoutes.js`, `authController.js`, `middleware/auth.js`, `app.js` |
| New | `middleware/rateLimiter.js` |

## Expected Deliverables

1. Single redirect path after login (no duplicate useEffects)
2. `ProtectedRoute` uses shared `Loader` component
3. Rate limiter on auth endpoints (e.g. 10 req/min/IP)
4. Production startup fails without `JWT_SECRET` and `DB_PASSWORD`
5. Updated `API_DOCUMENTATION.md` for auth errors

## Dependencies

- Phase 1 (env documentation)
- Phase 2 optional (Loader consistency)

## Estimated Complexity

**Medium**

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Rate limit blocks legitimate users | Generous limits + clear error message |
| Cookie migration breaks SPA | Keep localStorage as Phase 4 default; cookie as Phase 12 option |

## Testing Requirements

- Unit: token validation middleware
- Integration: login failure, expired token, rate limit 429
- Manual: login → dashboard without flash of login page

## Success Criteria

- [ ] No `setTimeout` in login redirect path
- [ ] 429 returned after threshold on repeated failed logins
- [ ] Expired token clears storage and redirects to login

## Suggested Implementation Order

1. Simplify `Login.jsx` redirect to single `useEffect` on `isAuthenticated`
2. Unify `ProtectedRoute` loading UI
3. Add rate limiter middleware
4. Tighten `config.js` production validation
5. Integration tests for auth

## Review Checkpoints

- **CP4.1:** Security review of token storage approach
- **CP4.2:** Auth E2E tests green in CI

---

# Phase 5 — Dashboard Architecture Refactor

## Purpose

Restructure the dashboard for maintainability, shared data fetching, and clearer separation between layout and views.

## Objectives

- Introduce data fetching layer (React Query recommended)
- Single source of truth for selected trip data
- Remove fragile click-outside deselect logic (replace with explicit UI)
- Lift toast provider to App level

## Files Likely Affected

| Area | Files |
|------|-------|
| Core | `Dashboard.jsx`, `Dashboard.css` |
| Data | New `frontend/src/hooks/useTrip.js`, `useActivities.js` |
| New dep | `@tanstack/react-query` in `frontend/package.json` |
| Children | `TripList.jsx`, `ActivityList.jsx`, all view components |

## Expected Deliverables

1. React Query provider in `App.jsx`
2. Query keys: `['trips']`, `['trips', id, 'activities']`, `['trips', id, 'itinerary']`, `['trips', id, 'budget']`
3. Cache invalidation on mutations (no manual `fetchTrips()` everywhere)
4. Toast context available app-wide
5. Explicit "Clear selection" control instead of document mousedown listener

## Dependencies

- Phase 3 (URL-based trip ID feeds query keys)

## Estimated Complexity

**High**

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Query cache stale after mutation | Standardize `onSuccess` invalidation |
| Large refactor scope | Migrate TripList first, then ActivityList |

## Testing Requirements

- Switch views without redundant network calls (verify in DevTools)
- Create activity → budget view updates after invalidation
- Unit tests for custom hooks

## Success Criteria

- [ ] View switch Activities → Budget uses cache when fresh
- [ ] No `document.addEventListener('mousedown')` in Dashboard
- [ ] Mutation → list refresh without full page reload

## Suggested Implementation Order

1. Add React Query, wrap app
2. Migrate `TripList` data fetching
3. Migrate `ActivityList` data fetching
4. Migrate Itinerary/Budget views
5. Remove click-outside listener; add deselect button
6. Lift toast to context

## Review Checkpoints

- **CP5.1:** Network waterfall review (no duplicate fetches)
- **CP5.2:** Dashboard UX walkthrough with stakeholders

---

# Phase 6 — Trip Management Enhancement

## Purpose

Complete the trip management feature set with validation, UX polish, and privacy controls.

## Objectives

- Auto-select trip after creation
- Trip date range validation for activities (server + client)
- Add `is_public` flag to trips for sharing control
- Trip duplicate action (optional)
- Empty state drives first-trip creation CTA

## Files Likely Affected

| Area | Files |
|------|-------|
| DB | `schema.sql`, `scripts/init-database.js` |
| Backend | `tripService.js`, `tripController.js`, `tripRoutes.js`, `publicController.js` |
| Frontend | `TripList.jsx`, `TripForm.jsx`, `TripCard.jsx` |

## Expected Deliverables

1. Migration: `ALTER TABLE trips ADD COLUMN is_public BOOLEAN DEFAULT false`
2. Public endpoint returns 404 if `is_public = false`
3. Share toggle in TripForm or TripCard
4. Auto-select new trip in dashboard
5. Server validation: activity.date BETWEEN trip.start_date AND trip.end_date

## Dependencies

- Phase 1 (schema)
- Phase 3 (URL navigation to new trip)
- Phase 5 (mutation invalidation)

## Estimated Complexity

**Medium**

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Existing shared links break | Default `is_public false`; migration note |
| Date timezone issues | Store DATE type; compare as strings YYYY-MM-DD |

## Testing Requirements

- Integration: public endpoint with is_public true/false
- Integration: activity date outside trip range rejected
- E2E: create trip → lands on trip detail

## Success Criteria

- [ ] Private trips not accessible via public URL
- [ ] Share toggle persists and controls access
- [ ] New trip auto-selected and visible in right panel

## Suggested Implementation Order

1. DB migration for `is_public`
2. Backend public endpoint guard
3. Frontend share toggle + copy link button
4. Activity date range validation
5. Auto-select after create

## Review Checkpoints

- **CP6.1:** Privacy model reviewed (default private)
- **CP6.2:** Share flow demo end-to-end

---

# Phase 7 — Activities Enhancement

## Purpose

Strengthen activity scheduling with validation, richer data model hooks, and improved list UX.

## Objectives

- Add `cost` to express-validator rules in `activityRoutes.js`
- Optional fields: `location`, `category` (schema migration)
- Inline quick-add for activity (stretch)
- Virtualized list for large itineraries (stretch)
- Consistent time zone handling documented

## Files Likely Affected

| Area | Files |
|------|-------|
| Backend | `activityRoutes.js`, `activityService.js`, `activityController.js` |
| Frontend | `ActivityForm.jsx`, `ActivityItem.jsx`, `ActivityList.jsx` |
| DB | `activities` table migration |

## Expected Deliverables

1. Cost validated server-side (min 0, numeric)
2. Activity form validates date within trip range (from Phase 6)
3. Improved empty/loading states using shared components
4. Optional: `location` VARCHAR field on activities

## Dependencies

- Phase 6 (trip date range rules)
- Phase 2 (form primitives)

## Estimated Complexity

**Medium**

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Schema migration on production data | Backward-compatible nullable columns |

## Testing Requirements

- API validation tests for cost edge cases (-1, string, null)
- API rejection of activity date outside trip
- Form validation mirrors server rules

## Success Criteria

- [ ] Invalid cost returns 400 with field details
- [ ] Activity list performs acceptably with 100+ items (or virtualized)

## Suggested Implementation Order

1. Add cost to route validation
2. Client-side date-in-range check
3. Schema extension for location/category if approved
4. UI updates for new fields
5. Performance pass on long lists

## Review Checkpoints

- **CP7.1:** API contract review
- **CP7.2:** UX review of activity form

---

# Phase 8 — Budget & Financial UX

## Purpose

Deliver a cohesive budget experience tied to user preferences and trip financial goals.

## Objectives

- Wire `user.preferences.currency` to BudgetView and ActivityItem
- Restore preferences editor in Profile (currency, language)
- Optional: trip `budget_target` column with progress indicator
- Replace table-only view with simple bar chart (optional)
- Export daily breakdown CSV

## Files Likely Affected

| Area | Files |
|------|-------|
| Frontend | `BudgetView.jsx`, `ActivityItem.jsx`, `Profile.jsx` |
| Backend | `budgetService.js`, `userService.js` |
| DB | `trips.budget_target DECIMAL` (optional) |
| Utils | New `frontend/src/utils/currency.js` |

## Expected Deliverables

1. `formatCurrency(amount, currency)` utility using `Intl.NumberFormat`
2. Profile UI for currency selection (USD, EUR, GBP, INR minimum)
3. Budget header shows target vs actual if target set
4. CSV export button on budget view

## Dependencies

- Phase 5 (profile user data in context or query)
- Phase 2 (UI components)

## Estimated Complexity

**Medium**

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Currency conversion not in scope | Label as "display currency" only, no FX rates |

## Testing Requirements

- Budget displays correctly for EUR preference
- CSV export contains correct columns
- SQL aggregation unchanged (still SUM cost)

## Success Criteria

- [ ] Changing currency in profile updates budget display
- [ ] Budget target progress visible when set
- [ ] CSV downloads with valid content

## Suggested Implementation Order

1. Currency formatting utility
2. Profile preferences UI
3. Apply currency across budget and activity cost displays
4. Optional budget_target migration + UI
5. CSV export

## Review Checkpoints

- **CP8.1:** Product sign-off on currency scope (display-only)
- **CP8.2:** Budget UX review on mobile

---

# Phase 9 — Itinerary, Timeline & Sharing

## Purpose

Rationalize overlapping views and complete the public sharing product story.

## Objectives

- Merge Itinerary and Timeline into single component with layout toggle
- Keep Activities as the editable view; Itinerary as read-only presentation
- Share modal with copy link, QR code (optional), public toggle
- Fix `publicService.js` to use shared API config
- Print-friendly public itinerary stylesheet

## Files Likely Affected

| Area | Files |
|------|-------|
| Frontend | `ItineraryView.jsx`, `TimelineView.jsx`, `Dashboard.jsx`, `PublicItineraryView.jsx`, `publicService.js` |
| New | `ShareTripModal.jsx`, `ItineraryPanel.jsx` |
| Backend | Already updated in Phase 6 for `is_public` |

## Expected Deliverables

1. Two view modes instead of four: **Manage** (activities) + **Plan** (itinerary/timeline toggle)
2. Budget remains third tab or section
3. `ShareTripModal` with copy-to-clipboard
4. `publicService` uses `api.js` base URL and dev proxy
5. `@media print` styles for public view

## Dependencies

- Phase 6 (is_public)
- Phase 3 (share URL uses trip ID from route)

## Estimated Complexity

**Medium**

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Users attached to four tabs | User testing; map old names in changelog |
| Clipboard API HTTP restrictions | Fallback text select for non-HTTPS |

## Testing Requirements

- Public link works in dev (port 3001) via proxy
- Print preview renders cleanly
- Timeline collapse state doesn't break merged component

## Success Criteria

- [ ] View count reduced from 4 to 3 or 2 without feature loss
- [ ] Share copied URL works in incognito window (when public)
- [ ] No CORS errors for public fetch in dev

## Suggested Implementation Order

1. Fix publicService API URL
2. Build ShareTripModal
3. Merge Itinerary + Timeline
4. Update Dashboard view toggle
5. Print styles for public page

## Review Checkpoints

- **CP9.1:** IA review (information architecture)
- **CP9.2:** Public page review in incognito

---

# Phase 10 — Motion System & Carousel Polish

## Purpose

Complete visual polish for the hero carousel and introduce restrained motion guidelines.

## Objectives

- Implement working carousel prev/next OR remove non-functional buttons
- Decide: CSS-only vs GSAP — remove unused dependency if staying CSS
- `prefers-reduced-motion` support globally
- Document motion tokens (duration, easing)

## Files Likely Affected

| Area | Files |
|------|-------|
| Frontend | `Carousel.jsx`, `Carousel.css`, `App.css` |
| Package | `frontend/package.json` (remove gsap if unused) |

## Expected Deliverables

1. Functional navigation or auto-play with pause
2. `prefers-reduced-motion: reduce` disables 3D animation
3. Motion section in design system doc
4. Lazy-load carousel images (`loading="lazy"`)

## Dependencies

- Phase 2 (design system)

## Estimated Complexity

**Low**

## Potential Risks

| Risk | Mitigation |
|------|------------|
| 3D CSS performance on low-end mobile | Reduced motion fallback; fewer DOM nodes |

## Testing Requirements

- Lighthouse performance on dashboard
- Test with reduced motion OS setting enabled

## Success Criteria

- [ ] Carousel buttons do something visible or are removed
- [ ] No GSAP in package.json unless used
- [ ] Reduced motion disables rotation animation

## Suggested Implementation Order

1. Audit carousel DOM count; reduce duplicates if possible
2. Implement nav OR remove buttons
3. Add reduced-motion media query
4. Remove GSAP from package.json if not needed
5. Lazy-load images

## Review Checkpoints

- **CP10.1:** Performance check (LCP on dashboard)

---

# Phase 11 — Accessibility & Inclusive UX

## Purpose

Bring the application toward WCAG 2.1 AA compliance for core flows.

## Objectives

- Convert trip cards and timeline headers to proper buttons/links
- Focus trap in all modals
- Toast announcements via `aria-live`
- Budget table: don't rely on color alone
- Skip navigation link
- Keyboard shortcuts documentation (optional)

## Files Likely Affected

| Area | Files |
|------|-------|
| Components | `TripCard.jsx`, `TimelineView.jsx`, `ConfirmDialog.jsx`, `TripForm.jsx`, `Toast.jsx` |
| New | `frontend/src/hooks/useFocusTrap.js` |
| Global | `App.jsx`, `index.html` |

## Expected Deliverables

1. axe-core audit with zero critical violations on core paths
2. All interactive elements keyboard operable
3. Focus trap hook used in modals
4. `aria-live="polite"` region for toasts

## Dependencies

- Phases 2, 5, 9 (stable component structure)

## Estimated Complexity

**Medium**

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Button styling changes layout | Use shared Button primitive |

## Testing Requirements

- axe DevTools on login, dashboard, profile
- Manual keyboard-only navigation test
- Screen reader spot check (NVDA/VoiceOver)

## Success Criteria

- [ ] Trip selection works via keyboard
- [ ] Modal focus trapped and restored on close
- [ ] Zero critical axe violations on defined pages

## Suggested Implementation Order

1. Add skip link
2. TripCard → button semantics
3. Focus trap hook + apply to modals
4. Toast live region
5. Budget status text alternatives
6. Full axe audit + fix

## Review Checkpoints

- **CP11.1:** Accessibility audit report
- **CP11.2:** Keyboard-only user test

---

# Phase 12 — Testing, CI & Production Polish

## Purpose

Make the application deployable with confidence: automated tests, CI pipeline, security hardening, and deployment documentation.

## Objectives

- API integration test suite (Jest or Node test runner)
- Frontend component tests (Vitest + React Testing Library)
- E2E tests for critical paths (Playwright)
- GitHub Actions CI: lint, test, build
- Production deployment guide
- Upload storage strategy (S3 or volume)
- Structured logging; remove verbose auth console.logs

## Files Likely Affected

| Area | Files |
|------|-------|
| New | `tests/`, `.github/workflows/ci.yml`, `docs/DEPLOYMENT.md` |
| Backend | `package.json`, `app.js`, `uploadRoutes.js` |
| Frontend | `package.json`, vitest config |
| Config | Production CORS, env validation |

## Expected Deliverables

1. ≥ 80% coverage on backend services (trips, activities, auth, budget)
2. Frontend tests for Login, TripForm, ProtectedRoute
3. E2E: signup → trip → activity → budget
4. CI badge in README
5. `docs/DEPLOYMENT.md` for Node + static frontend hosting
6. Rate limiting, helmet.js, upload path security

## Dependencies

- All prior phases ideally complete; can start API tests after Phase 4

## Estimated Complexity

**High**

## Potential Risks

| Risk | Mitigation |
|------|------------|
| Flaky E2E tests | Test database in Docker; seed fixtures |
| CI env lacks PostgreSQL | Use service container in GitHub Actions |

## Testing Requirements

- CI must pass on every PR
- E2E runs on main branch nightly
- Security: `npm audit` with documented exceptions

## Success Criteria

- [ ] CI green on main
- [ ] E2E critical path passes
- [ ] Deployment doc followed successfully on staging
- [ ] No default JWT secret in production build

## Suggested Implementation Order

1. Set up test database + seed fixtures
2. Backend integration tests (auth, trips, activities)
3. Frontend Vitest setup + component tests
4. Playwright E2E for happy path
5. GitHub Actions workflow
6. Security middleware (helmet, rate limits)
7. Deployment documentation
8. Remove debug logging

## Review Checkpoints

- **CP12.1:** CI pipeline review
- **CP12.2:** Staging deployment sign-off
- **CP12.3:** Security checklist complete

---

## Cross-Phase Dependency Graph

```
Phase 1 (Foundation)
    ↓
Phase 2 (Design System) ──→ Phase 10 (Motion)
    ↓
Phase 3 (Routing) ──→ Phase 5 (Dashboard) ──→ Phase 9 (Itinerary/Share)
    ↓                    ↓
Phase 4 (Auth)      Phase 6 (Trips) ──→ Phase 7 (Activities)
                         ↓
                    Phase 8 (Budget)
                         ↓
                    Phase 11 (A11y)
                         ↓
                    Phase 12 (CI/Production)
```

## Parallel Work Opportunities

| Track A (Backend) | Track B (Frontend) |
|-------------------|-------------------|
| Phase 1 schema | Phase 2 design tokens |
| Phase 4 rate limiting | Phase 3 routing |
| Phase 6 is_public API | Phase 5 React Query |
| Phase 7 validation | Phase 9 share modal |
| Phase 12 API tests | Phase 11 a11y |

## Definition of Done (Global)

A phase is complete when:

1. All success criteria checkboxes are satisfied
2. Review checkpoints are signed off
3. No new critical linter errors introduced
4. `PROJECT_ANALYSIS.md` updated if architecture changed
5. Changelog entry added to `docs/CHANGELOG.md`

---

*End of Implementation Roadmap*
