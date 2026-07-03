# GlobeTrotter Frontend

React + Vite single-page application for the GlobeTrotter travel planner.

## Development

```bash
npm install
npm run dev    # http://localhost:3001 (proxies /api → :3000)
npm run build  # Production build to dist/
```

## Structure

```text
src/
  pages/              Route-level screens (Login, Dashboard, Profile, …)
  components/         Feature UI and reusable widgets
  components/layout/  Header, ProtectedRoute
  context/            AuthContext
  services/           apiClient + domain API services
  styles/             Shared stylesheets
  utils/              dateFormat, currency, emailValidator
  config/             API base URL
```

## Documentation

- [Setup guide](../docs/SETUP.md)
- [Auth flow](../docs/frontend/AUTH_FLOW.md)
- [Dashboard architecture](../docs/frontend/DASHBOARD_ARCHITECTURE.md)
- [Product PRD](../docs/PRODUCT_REQUIREMENTS_DOCUMENT.md)
