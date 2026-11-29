# Urban Air Quality Assistant

An air-quality assistant for Indian cities. The React/Vite frontend is deployed on Vercel and the Express API is deployed on Render.

## Architecture

```text
Browser
  └── React + Vite (frontend)
        └── HTTPS JSON requests
              └── Express API (backend)
                    ├── WAQI (primary AQI provider)
                    ├── OpenAQ (AQI fallback)
                    └── Gemini (personalized recommendations)
```

## Project structure

```text
backend/
  src/
    config/        runtime environment configuration
    controllers/   HTTP request handlers
    middleware/    security, validation, errors, rate limits
    routes/        Express route definitions
    services/      provider APIs and cache
    types/         API and domain types
    utils/         constants, validation, environment loading
  tests/           Jest tests
frontend/
  src/
    components/    reusable UI
    hooks/         React state and data hooks
    pages/         routed screens
    services/      API client and AQI requests
    store/         persisted profile and AQI state
  tests/           Vitest tests
```

## Environment variables

| Variable         | Required | Purpose                              |
| ---------------- | -------- | ------------------------------------ |
| `WAQI_API_KEY`   | Yes      | AQI and location-search provider     |
| `GOOGLE_API_KEY` | Yes      | Gemini health recommendations        |
| `OPENAQ_API_KEY` | No       | Optional fallback provider key       |
| `PORT`           | No       | Backend listen port (default `3000`) |
| `NODE_ENV`       | No       | Runtime mode                         |
| `VITE_API_URL`   | Frontend | Backend API base URL                 |

Use the root `.env.example` as a template; do not commit real credentials.

## Local development and verification

```bash
npm install
npm run dev
npm run lint
npm test
npm run test:coverage
npm audit
npm audit fix
npm run build
```

The backend runs on port `3000`; Vite serves the frontend on its default development port.
To deploy, build with `npm run build`, then deploy `backend/` to Render and
`frontend/` to Vercel as described below.
`npm audit fix` applies compatible updates. Remaining advisories currently
require major-version upgrades, so they are not force-applied without migration
and regression testing.

## Security

`npm audit` reports 14 advisories. 13 are confined to devDependencies (`vitest`, `@vitest/coverage-v8`, `vite`, `tinypool` — test/build tooling only, never bundled or deployed to production) and carry zero production risk. The remaining 1 high-severity advisory is in `zod`, a production dependency used for request validation. No patch-level fix exists on the 3.x line (currently on the latest 3.x release); the available fix is `zod@4`, a breaking major version with API changes across every validation schema in this codebase. Upgrading it days before a submission deadline without time for full regression testing was judged a higher risk than the advisory itself — tracked as a follow-up.

A moderate-severity advisory also applies to `react-router-dom` (<7.17.0): an open-redirect bug via backslash-prefixed paths in <Link>/useNavigate, and a constructor-injection bug in SSR hydration's deserializeErrors(). Neither is reachable in this codebase: the app uses only BrowserRouter with static Routes (no SSR, no data router, no deserializeErrors path), and every navigate()/<Link to=> target in the codebase is a hardcoded route string, never built from user input, query params, or API responses — confirmed by source review. Upgrading to v7 (a breaking major version requiring a routing API migration) is deferred as lower-priority than this analysis given the submission deadline.

## Deployment

- Frontend: deploy `frontend/` to Vercel and set `VITE_API_URL` to the Render API base URL ending in `/api`.
- Backend: deploy `backend/` to Render and set the server-side API keys. CORS is restricted to the production Vercel origin and local development origins.

## How this solves the problem

| User need                                | App feature                                                | API route                         |
| ---------------------------------------- | ---------------------------------------------------------- | --------------------------------- |
| Check current air quality for a city     | Live AQI, band label, health advice, and last-updated time | `GET /api/aqi/:location`          |
| Find a nearby city or station            | Debounced location search and city suggestions             | `GET /api/locations/search?q=...` |
| Understand what to do at the current AQI | AQI-band and profile-aware health recommendations          | `GET /api/recommendations`        |
| Tailor advice to household sensitivities | Create, select, and manage sensitivity profiles            | `GET/POST /api/profiles`          |

If a station has no current reading, the app explains that the data is unavailable and suggests trying a nearby city or checking again later.

## Accessibility

The interface uses semantic landmarks, a skip link, visible keyboard focus, reduced-motion styles, live search status, keyboard-operable controls, and text labels in addition to AQI colors. AQI badge foreground contrast has been checked against the configured band backgrounds: dark foreground ratios are 8.19:1 (good), 9.73:1 (moderate), 6.66:1 (sensitive), 4.96:1 (unhealthy), and 4.72:1 (very unhealthy); white on hazardous red is 4.83:1. Development builds run `@axe-core/react`. A Lighthouse accessibility screenshot must be captured against the deployed production build; no score is claimed until that run is completed.
