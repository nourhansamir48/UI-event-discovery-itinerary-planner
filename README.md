# Gather: Event Discovery & Itinerary Planner

An event discovery and itinerary planning web app built with React.

Course: SW302 User Interface Development, Zewail City, Fall 2026.

## Bonus Features Implemented

| Bonus | Owner | Status | Files | How the TA can test it |
| --- | --- | --- | --- | --- |
| Bonus 1 — Performance | Anas (confirm) | Not in the repository yet. Checked all remote branches: no `React.lazy`, `Suspense`, or `React.memo`. | — | — |
| Bonus 2 — Custom Hooks + URL Filters | Mazen Mohamed | Implemented and merged to `main` via PR #10 (merge commit `5414de8`). `/events/:id` is still pending PR #8. | `frontend/src/hooks/useDebounce.js`, `frontend/src/hooks/useFetch.js`, `frontend/src/hooks/useEventFilters.js`, `frontend/src/pages/ExplorePage.jsx`; `EventDetailsPage.jsx` and `DashboardPage.jsx` also use `useFetch` | 1) `cd frontend && npm ci && npm run dev`, open `/explore`. 2) Type `music`; after about 300 ms the URL becomes `?q=music` and 1 event is shown. 3) Open `/explore?category=music&price=paid&maxPrice=50` (2 events), `/explore?city=Berlin&price=free` (2 events), and `/explore?from=2027-06-11&to=2027-06-12&page=1` (4 events). 4) Refresh, open the same URL in a new tab, and use Back/Forward; filters and results stay in sync. 5) Invalid values are removed: open `/explore?page=0&minPrice=abc&from=not-a-date`; it falls back to page 1 and ignores the bad values. 6) In DevTools run `localStorage.setItem("gather:shimFail", "true")` and reload `/explore`; an error banner with Retry appears. Run `localStorage.removeItem("gather:shimFail")`, then click Retry; results return. |
| Bonus 3 — Rich UX | Nehal Sallam | On branch `bonus` (commit `37a0c0e`), not merged, no PR. Present: persisted dark/light theme, keyboard shortcuts, optimistic add/edit/delete/reorder with rollback and error toast, drag-and-drop reorder. Interaction chosen: drag-and-drop reorder. Branch is based on `c07fea4` and needs a rebase after PR #10. | `frontend/src/components/ThemeToggle.jsx`, `frontend/src/components/KeyboardShortcutsModal.jsx`, `frontend/src/components/Toast.jsx`, `frontend/src/components/ConfirmDialog.jsx`, `frontend/src/components/Navbar.jsx`, `frontend/src/components/Sidebar.jsx`, `frontend/src/data/storage.js`, `frontend/src/pages/ItineraryPage.jsx`, `frontend/src/pages/ItineraryFormPage.jsx`, `frontend/src/App.jsx`, `frontend/src/index.css` | 1) `git switch -c bonus origin/bonus`, then `cd frontend && npm ci && npm run dev`. 2) Use the sun/moon button in the Navbar or Sidebar; reload and the theme stays. Press `T` on `/itinerary` or the form to toggle it, with a toast. 3) On `/itinerary`, press `?` for the shortcuts dialog, `N` for the new-event form, and `Esc` to close the dialog or leave the form. On the form, `Ctrl/Cmd+Enter` submits. 4) With at least two itinerary items, drag a card to reorder it or move it to another day; the arrow buttons also reorder. 5) Optimistic update: save or edit an event from the form; the itinerary appears immediately while the 120 ms storage write runs. 6) Rollback: in DevTools run `Storage.prototype.setItem = () => { throw new Error("Quota exceeded"); }`, then delete or reorder an item; an error toast appears and the previous list returns (not browser-tested by the author of this README). Reload to restore normal storage. |
| Bonus 4 — Automated Testing & CI/CD | Nourhan Samir | Implemented on `feature/norhan-bonus-testing-deployment`. Recorded: 5 test files, 13 passing tests, successful production build, 0 lint warnings/errors, and 4 successful CI runs. Public deployment configured; final integration and production verification pending. | `tests/formValidation.test.jsx`, `tests/conditionalRendering.test.jsx`, `tests/userInteractions.test.jsx`, `tests/apiStates.test.jsx`, `tests/setup.test.jsx`, `frontend/vitest.config.js`, `.github/workflows/frontend-ci.yml`, `frontend/vercel.json`, [Testing evidence](docs/bonus_testing.pdf), [Deployment guide](deployment/README.md) | 1) In `frontend`, run `npm ci`, `npm run build`, and `npm test`. 2) Verify the five passing test files and CI workflow. 3) Open the [Live frontend](https://gather-events-delta.vercel.app/) and [Events API](https://ui-event-discovery-itinerary-planner-production.up.railway.app/events). 4) Verify navigation and refresh after final deployment. |

Statuses reflect the repository as of 19 December 2026 and are updated by each owner when their work is merged.

## Team

| Name | GitHub | Responsibility (Phase 4 + bonus) | Where the work is now |
| --- | --- | --- | --- |
| Anas (confirm) | `AneesLinux` | Router/auth + Bonus 1 (performance) | PR #8 is open, not merged, and currently conflicting. It adds `/events/:id`, `/login`, `/register`, and a 404 page. No Bonus 1 code found on any branch. |
| Norhan (confirm) | `nourhansamir48` | API/mock backend + Bonus 4 (tests + deployment) | No API, backend, tests, CI, deployment folder, or bonus PDF in the repository yet. |
| Mazen Mohamed | `mazen-elbaz` | Explore, Event Details, Dashboard + Bonus 2 (hooks + URL filters) | Merged to `main` via PR #10 (merge commit `5414de8`). |
| Nehal Sallam | `nehal-sallam2` | Itinerary + Bonus 3 (rich UX) | Phase 4 itinerary is merged on `main` (PR #9). Bonus 3 is on branch `bonus`, not merged, no PR. |

## Project Description

Gather is a React single-page app for finding events and planning a schedule. The Home page shows categories and featured events. Explore lists events with filters that live in the URL. Event Details shows one event with save, attending, maps and itinerary actions. The Dashboard builds stats, a monthly chart, a saved-events donut and an upcoming schedule from saved ids, attending ids and itinerary items. The Itinerary page groups items by day and checks for time conflicts. Login and Register pages exist, but they are not routed on `main` yet.

## Tech Stack

Versions are from `frontend/package.json`.

| Package | Version | Use |
| --- | --- | --- |
| `react` | 19.3.1 | UI |
| `react-dom` | 19.3.1 | DOM rendering |
| `react-router-dom` | 7.18.7 | Client-side routing |
| `vite` | 8.4.0 | Dev server and build |
| `@vitejs/plugin-react` | 6.3.0 | React plugin for Vite |
| `tailwindcss` | 4.3.5 | Tailwind, imported in `frontend/src/index.css` |
| `@tailwindcss/vite` | 4.3.5 | Tailwind Vite plugin |
| `lucide-react` | 1.87.0 | Icons |
| `oxlint` | 1.94.0 | Lint |

The app also uses plain JavaScript and one global stylesheet, `frontend/src/index.css`.

## Setup and Run

Prerequisites: Node.js 24 and npm 11. Tested with Node 24.18.0 and npm 11.10.1.

```bash
cd frontend
npm ci
npm run dev
```

Vite opens the app at `http://localhost:5173` by default and prints the actual URL.

```bash
npm run build
npm run lint
```

There is no `npm test` script. No test suite is in the repository yet.

## Mock Backend and Data Layer

There is currently no `json-server` and no `backend/` folder in the repository.

The Explore, Event Details and Dashboard pages import data only from `frontend/src/services/eventsAdapter.js`. That adapter calls `frontend/src/services/mazenEventsShim.js`, a temporary asynchronous shim. The shim reads the sample events in `frontend/src/data/gatherData.js`, simulates 300 ms of network latency, and stores saved/attending ids in `localStorage`. The itinerary pages call `frontend/src/data/storage.js`, which uses a 120 ms delay and stores items in `localStorage`.

To replace the shim with the real service, change `eventsAdapter.js` only. The contract, field mapping and swap checklist are in [docs/MAZEN_HANDOFF.md](docs/MAZEN_HANDOFF.md) (section 4).

localStorage keys on `main`:

| Key | Written by | Contents |
| --- | --- | --- |
| `gather:attendingEventIds` | `mazenEventsShim.js` | JSON array of event id strings |
| `gather:savedEventIds` | `mazenEventsShim.js` | JSON array of event id strings |
| `gather:shimFail` | `mazenEventsShim.js` | Set to `"true"` to make adapter calls fail |
| `gatherUsers` | `data/storage.js` | JSON array of registered users |
| `gatherCurrentUser` | `data/storage.js` | JSON object with the current user's name and email |
| `gatherItinerary` | `data/storage.js` | JSON array of itinerary items |

Bonus 3 on branch `bonus` also uses `gatherTheme` (values `"light"` or `"dark"`).

Force the error state for the adapter pages (Explore, Event Details, Dashboard):

```js
localStorage.setItem("gather:shimFail", "true"); // then reload
// to recover
localStorage.removeItem("gather:shimFail");
// then click Retry in the error banner
```

## Routes and Pages

Routes on `main`, from `frontend/src/App.jsx`:

| Route | Page | On `main` | In PR #8 (pending) |
| --- | --- | --- | --- |
| `/` | HomePage | Yes | Yes (`index`) |
| `/explore` | ExplorePage | Yes | Yes |
| `/explore.html` | ExplorePage | Yes | No |
| `/event-details` | EventDetailsPage | Yes, but the page reads `useParams().id`; without an id it shows "Event not found" | No (replaced by `/events/:id`) |
| `/event-details.html` | EventDetailsPage | Yes, same missing-id behavior | No |
| `/events/:id` | EventDetailsPage | No; it falls through the `*` route to HomePage | Yes |
| `/dashboard`, `/dashboard.html` | DashboardPage | Yes | `/dashboard` only |
| `/itinerary`, `/itinerary.html` | ItineraryPage | Yes | `/itinerary` only |
| `/itinerary/new` | ItineraryFormPage | Yes | Yes |
| `/itinerary/edit/:id` | ItineraryFormPage | Yes | No (PR #8 uses `itinerary/:id/edit`) |
| `/itinerary-form` | ItineraryFormPage | Yes | No |
| `/profile`, `/profile.html` | ProfilePage | Yes | `/profile` only |
| `/login` | LoginPage | No (file exists) | Yes |
| `/register` | RegisterPage | No (file exists) | Yes |
| `*` | HomePage | Yes, catch-all | NotFoundPage (404) |

`/events/:id` is not routed on `main` yet. Until PR #8, or the single route line in [docs/MAZEN_HANDOFF.md](docs/MAZEN_HANDOFF.md) section 5.1, is merged, links to `/events/<id>` render HomePage through the catch-all. For the same reason, `/event-details` on `main` cannot show a real event because the page expects an id.

## Global State and Authentication

User records live in browser `localStorage` through `frontend/src/data/storage.js`:

- `getUsers()` and `saveUsers()` read and write `gatherUsers`.
- `setCurrentUser()` writes `gatherCurrentUser`.
- There is no current-user getter, no Context API, and no protected route.

`LoginPage.jsx` and `RegisterPage.jsx` exist on `main` and use these helpers, but they are not routed in `App.jsx`. PR #8 adds `/login` and `/register`. Registration stores the password in `localStorage` as part of the user record; this is for the course demo only.

Pending: Anas (router, AuthContext, ProtectedRoute).

## Demo Login Credentials

No seeded demo account. Register a user on the Register page; it is stored in browser `localStorage` under `gatherUsers` and `gatherCurrentUser`. The Register page is not routed on `main` yet (PR #8 adds `/register`). Pending: Anas to route the page; Anas/Nehal to confirm if a demo account will be seeded.

## Repository Structure

```text
gather/
├── docs/
│   └── MAZEN_HANDOFF.md
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── README.md
│   └── vite.config.js
├── legacy/
└── README.md
```

Missing required course folders:

| Folder / file | Owner |
| --- | --- |
| `/backend` | Norhan |
| `/tests` | Norhan (Bonus 4) |
| `/deployment` | Norhan (Bonus 4) |
| `.github/workflows` | Norhan (Bonus 4) |

## Documents

- [docs/MAZEN_HANDOFF.md](docs/MAZEN_HANDOFF.md) — adapter contract, routes, PR #8 notes, and team asks.
- [frontend/README.md](frontend/README.md) — Phase 3 setup, components, layouts and current limitations.

Not yet added: project report PDF, bonus testing PDF (`docs/bonus_testing.pdf`), deployment README.

## Known Limitations

- Data comes from sample events and the temporary shim, not a real API or database.
- `/events/:id` is not routed on `main`; `/event-details` has no id, so Event Details shows "Event not found" until PR #8 or the single route line is merged.
- PR #8 is open, not merged, and currently conflicting.
- HomePage and ProfilePage each render their own `<main id="main-content">` inside layouts that already render one, creating duplicate landmarks on those two pages.
- Login and Register are not routed on `main`; there is no AuthContext or ProtectedRoute, and passwords are stored in plain text in `localStorage`.
- No test suite, CI workflow, deployment folder, live URL, or bonus PDFs in the repository.
- Final integrated mobile testing is still marked pending in `frontend/README.md`.
- Bonus 1 and Bonus 4 are not in the repository. Bonus 3 is on branch `bonus` and not merged.
- The Event Details "Save to itinerary" link passes `?eventId=`, but `ItineraryFormPage` only reads `?date=`, so the event is not preselected (see handoff section 7).

Last updated: 19 December 2026 by Mazen
