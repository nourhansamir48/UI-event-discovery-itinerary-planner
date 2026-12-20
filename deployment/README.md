# Gather — Deployment Guide

## Live Application

- Frontend (Vercel): https://gather-events-delta.vercel.app
- Backend (Railway): https://ui-event-discovery-itinerary-planner-production.up.railway.app
- Events API: https://ui-event-discovery-itinerary-planner-production.up.railway.app/events

## Frontend Deployment — Vercel

| Setting | Value |
| --- | --- |
| Framework | React + Vite |
| Production branch | `main` |
| Root directory | `frontend` |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |

### Environment variable

Set the following variable in Vercel for Production and Preview deployments:

```env
VITE_API_URL=https://ui-event-discovery-itinerary-planner-production.up.railway.app
```

The SPA rewrite in `frontend/vercel.json` is intended to support direct navigation and refreshing React Router pages once deployed.

## Backend Deployment — Railway

The mock REST API uses JSON Server, with seed data in `backend/db.json`. The version configured on the testing/deployment feature branch is `1.0.0-beta.15`.

The backend source directory is `backend`. The public API URL is listed above.

## Local Development

In the first terminal, start the mock API:

```bash
cd backend
npm ci
npm run dev
```

The local backend runs at http://localhost:3001.

In a second terminal, start the frontend:

```bash
cd frontend
npm ci
npm run dev
```

Open the URL printed by Vite. Without a configured `VITE_API_URL`, the frontend uses the local backend by default.

## Automated Testing and Continuous Integration

From the `frontend` directory, run:

```bash
npm ci
npm run build
npm test
npm run lint
```

The GitHub Actions workflow at `.github/workflows/frontend-ci.yml` installs dependencies, builds the frontend, and runs the automated tests on pushes and pull requests.

| Recorded verification | Result |
| --- | --- |
| Production build | Passed |
| Automated test files | 5/5 passed |
| Automated tests | 13/13 passed |
| Lint | 0 errors, 0 warnings |
| GitHub Actions | 4 successful runs recorded |

Tests cover form validation, conditional rendering, user interactions, and mocked API states.

Evidence: [bonus_testing.pdf](../docs/bonus_testing.pdf).

The results above were recorded on the feature branch before the latest team integration. They must be reverified on the final integrated version.

## Final Deployment Verification

- [ ] Verify the production homepage.
- [ ] Load Explore and verify events are fetched from the API.
- [ ] Verify event details and filters.
- [ ] Verify login and protected routes.
- [ ] Verify itinerary create, read, update, and delete operations.
- [ ] Verify direct navigation and refresh of nested routes.
- [ ] Verify GitHub Actions on the final main branch.

