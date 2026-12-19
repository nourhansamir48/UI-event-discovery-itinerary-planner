# Mazen handoff — Phase 4 (Explore, Event Details, Dashboard)

Branch: `feature/phase4-mazen-explore-details-dashboard`, based on `origin/main` at `c07fea4`.
This document describes the code on this branch at commit `9abb865` (handoff `db769dd`, saved toggle `62eabff`, Dashboard `9abb865`). Read section 2 before editing any file.

## 1. Status

| Area | State | Notes |
| --- | --- | --- |
| `pages/ExplorePage.jsx` | Done | URL-synced filters, debounced keyword, loading / error + Retry / empty states, pagination. |
| `pages/EventDetailsPage.jsx` | Done | Driven by `useParams().id`; loading / error + Retry / local "Event not found"; attending toggle; saved heart toggle (`62eabff`); "Save to itinerary" link; "Open in Maps" link. |
| `hooks/useDebounce.js`, `hooks/useFetch.js`, `hooks/useEventFilters.js` | Done | `useFetch` handles loading, error message and `retry()`. |
| `services/eventsAdapter.js` | Done (seam) | Only data import for pages and hooks. Exports `getEvents`, `getEventById`, `getAllEvents`, `getSavedEvents`, `getSavedIds`, `setSaved`, `getItineraryItems`, `getAttendingIds`, `setAttending`. Currently calls the temporary shim. |
| `services/mazenEventsShim.js` | Temporary | Wraps `data/gatherData.js` + localStorage with a 300 ms delay and a failure flag (`gather:shimFail`). Provides `getAllEvents` for the Dashboard. Delete after the adapter swap. |
| Saved-event toggle | Done (`62eabff`) | Adds `setSaved` to the shim, `getSavedIds` / `setSaved` to the adapter, and a real heart toggle on Event Details. Writes `gather:savedEventIds`. |
| `pages/DashboardPage.jsx` | Done (`9abb865`) | Loads all events, saved ids, attending ids and itinerary items through one `useFetch`; computes stats, monthly line chart, saved-by-type donut and upcoming schedule with `useMemo`; loading / error + Retry / empty states. `getAllEvents` (adapter + shim) was added in this commit for the Dashboard. |

Blocked on:

| Owner | Blocker |
| --- | --- |
| Anas | PR #8 (`feature/react-router`, head `6a225c2`) is OPEN and CONFLICTING. `/events/:id` does not exist on `main`, so `/events/<id>` hits the catch-all `*` route and renders `HomePage` until PR #8 is rebased and merged (or the route in section 5 is added). |
| Norhan | `services/api.js`, `eventsService.js`, `itineraryService.js` and `backend/` are not on `main`. All pages run on the temporary shim until the swap in section 4. Missing event fields: `latitude` / `longitude`, `timeZone`. |
| Nehal | `ItineraryFormPage.jsx` does not read `?eventId=` yet (only `?date=`), so the details page's "Save to itinerary" link opens with an empty event select. See section 7. |

## 2. File ownership map

| Path | Owner | Purpose | Rule |
| --- | --- | --- | --- |
| `frontend/src/pages/ExplorePage.jsx` | Mazen | Explore page, filters, results | Do not edit without asking |
| `frontend/src/pages/EventDetailsPage.jsx` | Mazen | Event details page | Do not edit without asking |
| `frontend/src/pages/DashboardPage.jsx` | Mazen | Dashboard | Do not edit without asking |
| `frontend/src/hooks/useDebounce.js` | Mazen | Debounce hook | Do not edit without asking |
| `frontend/src/hooks/useFetch.js` | Mazen | Async data hook | Do not edit without asking |
| `frontend/src/hooks/useEventFilters.js` | Mazen | URL query-string filter state | Do not edit without asking |
| `frontend/src/services/eventsAdapter.js` | Mazen | Single data seam (functions pages call) | Norhan may change only the swap lines (section 4) |
| `frontend/src/services/mazenEventsShim.js` | Mazen (temporary) | Mock backend using `gatherData` + localStorage | Delete after adapter swap; do not import from pages |
| `frontend/src/App.jsx`, `frontend/src/main.jsx`, `frontend/src/layouts/*` | Anas | Router, providers, layouts | Not touched by this branch |
| `frontend/src/components/EventCard.jsx`, `Navbar.jsx`, `Sidebar.jsx`, `Footer.jsx` | Anas | Shared chrome and card | Not touched by this branch |
| `frontend/src/components/ScrollToTop.jsx`, `frontend/src/pages/NotFoundPage.jsx` | Anas (PR #8) | New files in PR #8 only | Not on `main` yet |
| `frontend/src/services/api.js`, `eventsService.js`, `itineraryService.js`, `backend/*` | Norhan | Real API client and mock backend | Not touched by this branch (files do not exist on `main` yet) |
| `frontend/src/pages/ItineraryPage.jsx`, `frontend/src/pages/ItineraryFormPage.jsx`, `frontend/src/data/storage.js` | Nehal | Itinerary pages and local storage | Not touched by this branch |
| `frontend/src/index.css` | Shared | All styles | Ask before editing |
| `frontend/src/data/gatherData.js` | Shared | Sample data | Read-only in practice |

## 3. Data flow

```text
ExplorePage.jsx ─────────┐
EventDetailsPage.jsx ────┼──> hooks/useFetch.js ──> services/eventsAdapter.js ──> services/mazenEventsShim.js (now)
DashboardPage.jsx ───────┘        (data only via)       (only data import)        └──> eventsService/itineraryService/api.js (later, Norhan)

ExplorePage.jsx ──> hooks/useEventFilters.js  (URL query string only, react-router)
ExplorePage.jsx ──> hooks/useDebounce.js      (delays keyword before it is written to the URL)
```

Pages and hooks call the adapter only. No page or hook imports `mazenEventsShim.js`. Only `eventsAdapter.js` imports the shim (`import * as shim from "./mazenEventsShim"`).

## 4. FOR NORHAN — adapter contract and swap guide

### 4.1 Exported functions (`frontend/src/services/eventsAdapter.js`)

| Function | Signature | Returns | Current shim behavior |
| --- | --- | --- | --- |
| `getEvents` | `getEvents(filters = {})` | `Promise<{ events: Event[], total: number, page: number, pageSize: number, totalPages: number }>` | Filters + paginates `events`. Accepts response as array or `{ events }` or `{ items }`. Clamps `page` to `1..totalPages`; default `pageSize` is 4. Missing `total` falls back to the returned events length. |
| `getEventById` | `getEventById(id)` | `Promise<Event \| null>` | `null` for empty id or unknown id. Adapter returns `null` immediately when `id` is falsy. |
| `getAllEvents` | `getAllEvents()` | `Promise<Event[]>` | Added in the Dashboard commit `9abb865`. Returns every event in the data set with no filters and no pagination (same 300 ms simulated request, same failure flag). **Must return ALL events unpaginated** — the Dashboard computes its stats, monthly chart and saved breakdown from the complete list. Do not return only page 1. |
| `getSavedEvents` | `getSavedEvents()` | `Promise<Event[]>` | Reads string id array from `gather:savedEventIds`, returns matching events in data order. |
| `getItineraryItems` | `getItineraryItems()` | `Promise<ItineraryItem[]>` | Calls `getItinerary()` from `data/storage.js` (key `gatherItinerary`), filters to objects. |
| `getAttendingIds` | `getAttendingIds()` | `Promise<string[]>` | Reads string id array from `gather:attendingEventIds`. Bad/missing JSON returns `[]`. |
| `setAttending` | `setAttending(eventId, attending)` | `Promise<string[]>` (new full id list) | Runs 300 ms simulated request. Validates non-empty id and that the event exists, dedupes on add, removes on unmark, writes JSON. Throws readable `Error`s. |
| `getSavedIds` | `getSavedIds()` | `Promise<string[]>` | Added in the saved-toggle commit `62eabff`. Reads `gather:savedEventIds`. |
| `setSaved` | `setSaved(eventId, saved)` | `Promise<string[]>` (new full id list) | Added in the saved-toggle commit `62eabff`. Same pattern as `setAttending`: 300 ms delay, validate id, dedupe/remove, write `gather:savedEventIds`, readable `Error` on failure. |

All shim calls go through `simulateRequest()`: 300 ms delay, then throw `new Error("Simulated network error: events could not be loaded.")` when `localStorage["gather:shimFail"] === "true"`. Errors thrown by the adapter are shown as-is by `useFetch` (`error.message`).

### 4.2 Filters accepted by `getEvents`

| Key | Type | Meaning in the shim |
| --- | --- | --- |
| `q` | string | Case-insensitive substring of `title` or `venue` |
| `category` | string | Lowercased match against `categorySlug` OR `category` |
| `city` | string | Case-insensitive substring of `city` |
| `price` | `"all"` \| `"free"` \| `"paid"` | `free` means `price === 0`; `paid` means `price !== 0` |
| `minPrice` | number string | `event.price >= minPrice` (ignored when empty/invalid) |
| `maxPrice` | number string | `event.price <= maxPrice` (ignored when empty/invalid) |
| `from` | `YYYY-MM-DD` | `event.dateTime >= from` (string compare) |
| `to` | `YYYY-MM-DD` | `event.dateTime <= to` (string compare) |
| `page` | integer >= 1 | 1-based page number |
| `pageSize` | integer > 0 | Optional; not in the URL filters. Shim defaults to 4 and the adapter also defaults to `DEFAULT_PAGE_SIZE = 4`. |

`ExplorePage` + `useEventFilters` send only `q, category, city, price, minPrice, maxPrice, from, to, page`.

### 4.3 Event fields (`normalizeEvent` output)

All events returned by the adapter pass through `normalizeEvent(raw)`. It spreads `...raw` first, so extra fields (for example `badgeTone`, `day`, `month`, `time`, `interested`) pass through untouched.

| Field | Type | Default in adapter |
| --- | --- | --- |
| `id` | string | `String(raw.id)` or `""` |
| `title` | string | `"Untitled event"` |
| `category` | string | `"Other"` |
| `categorySlug` | string | `category.toLowerCase()` |
| `date` | string | `""` — display label, e.g. `"June 10, 2027"` |
| `dateTime` | string | `""` — `YYYY-MM-DD`, used by filters and `<time dateTime>` |
| `weekday` | string | `""` — e.g. `"Thursday"` |
| `timeRange` | string | `""` — e.g. `"4:00 PM – 7:00 PM"` |
| `timeZone` | string | `""` — **REQUESTED from Norhan** (not in sample data). Hidden on Event Details when empty. |
| `venue` | string | `""` |
| `city` | string | `""` |
| `address` | string | `""` |
| `price` | number | `Number(raw.price)`; `0` when not finite |
| `priceLabel` | string | `"Free"` when `price === 0`, else `` `$${price}` `` |
| `badge` | string | `""` |
| `image` | string | `""` |
| `imageAlt` | string | `raw.title` or `""` |
| `summary` | string | `""` |
| `about` | string | `""` |
| `highlights` | string[] | `[]` unless `Array.isArray(raw.highlights)` |
| `schedule` | `{ time, dateTime, label }[]` | `[]` unless `Array.isArray(raw.schedule)` |
| `badgeTone` | optional string | Passed through; `ExplorePage` uses `"green"` for `.badge.green`, anything else gets `.badge` |
| `latitude`, `longitude` | optional numbers | **REQUESTED from Norhan** (or `coordinates: { lat, lng }`). Not used yet; maps is currently an external "Open in Maps" link built from `venue` + `address`. |

Category and city filter options are hardcoded in `ExplorePage.jsx`: categories `music, food, tech, arts, sports`; cities `Berlin`. If Norhan's API returns more cities or categories, coordinate before the options are extended (or expose a facets endpoint).

### 4.4 How to plug in the real API

1. Read the top comment in `frontend/src/services/eventsAdapter.js` (steps 1–8). It is the checklist for this swap.
2. Change only `eventsAdapter.js`. Replace `import * as shim from "./mazenEventsShim"` (line 18) with imports from Norhan's service files, and point each exported function at them. Keep the exported names and return shapes exactly.
3. Map filters to json-server query parameters:

   | Adapter filter | json-server |
   | --- | --- |
   | `q` | `q` |
   | `page` | `_page` |
   | `pageSize` (default 4) | `_limit` |
   | `category` | `category` (or `categorySlug`; agree on one) |
   | `city` | `city` |
   | `price=free` | `price=0` |
   | `price=paid` | `price_ne=0` (or filter in the adapter) |
   | `minPrice` | `price_gte` |
   | `maxPrice` | `price_lte` |
   | `from` | `date_gte` (use the date field name in the API, e.g. `dateTime_gte`) |
   | `to` | `date_lte` (same) |
   | `total` | response header `X-Total-Count` |

   Then compute `totalPages = Math.max(1, Math.ceil(total / pageSize))` and return `{ events: rawEvents.map(normalizeEvent).filter(Boolean), total, page, pageSize, totalPages }`.
4. Map differing field names inside `normalizeEvent` only. Map a 404 / empty response from `getEventById` to `null`; Event Details treats `null` as "Event not found".
5. Point `getItineraryItems` at `itineraryService`'s list function. Item shape on this branch: `{ id, eventId, date, startTime, endTime, timeZone, notes, createdAt, updatedAt }`.
6. Point `getAllEvents` at an unpaginated all-events source (or aggregate pages inside the adapter). It must return every event — the Dashboard depends on the full list for its stats and charts. Then point `getSavedEvents`, `getSavedIds`, `setSaved`, `getAttendingIds`, `setAttending` at the saved/attending endpoints below.
7. Rule: **change ONLY `eventsAdapter.js`. Map differing function names there. Never edit pages or hooks to fit the API.**
8. Run `npm run lint` and `npm run build` in `frontend/`, then test `/explore`, an event details URL and `/dashboard` with the shim failure flag off.
9. Delete the shim safely afterwards: confirm `git grep -n "mazenEventsShim" -- frontend/src` only shows the adapter import, remove that import, delete `frontend/src/services/mazenEventsShim.js`, and confirm `git grep -n "mazenEventsShim\|gather:shimFail" -- frontend/src` returns nothing.

### 4.5 Saved / attending / itinerary endpoints the adapter expects

| Adapter function | Expected result | Suggested resource (no auth exists yet, single demo user) |
| --- | --- | --- |
| `getAllEvents()` | array of full event objects, unpaginated | `GET /events` without `_page`/`_limit` (or aggregate every page inside the adapter) — the Dashboard needs all events |
| `getAttendingIds()` | array of event id strings | `GET /attending-events` returning `["summer-music-festival", ...]` or `[{ "eventId": "..." }]` (adapter can map) |
| `setAttending(eventId, attending)` | full updated array of id strings | `PUT /attending-events/:eventId` to add, `DELETE /attending-events/:eventId` to remove (or `POST` / `DELETE`) |
| `getSavedIds()` | array of event id strings | `GET /saved-events` |
| `setSaved(eventId, saved)` | full updated array of id strings | `PUT /saved-events/:eventId` to add, `DELETE /saved-events/:eventId` to remove |
| `getSavedEvents()` | array of full event objects | Either saved ids + events lookup inside the adapter, or `GET /saved-events` expanded with events |
| `getItineraryItems()` | array of itinerary items | `GET /itinerary` (or Norhan's `itineraryService` list) |

Alternative if a single per-user document is easier: `GET/PUT /users/me/profile` with `{ savedEventIds: [], attendingEventIds: [] }`. The adapter must still return `string[]` from the id functions and the full updated `string[]` from `setSaved` / `setAttending`. Local cache keys on this branch are `gather:attendingEventIds` and `gather:savedEventIds` (both JSON string arrays, namespaced `gather:*`).

## 5. FOR ANAS — routes and router notes

### 5.1 Routes my pages need

| Route | Component | Status on `main` (`c07fea4`) | Needed |
| --- | --- | --- | --- |
| `/explore` | `ExplorePage` | Exists, wrapped in `PublicLayout` | Keep. Must stay inside the Router: page uses `useSearchParams` (via `useEventFilters`) and `<Link>`. |
| `/events/:id` | `EventDetailsPage` | Missing. `/events/<id>` falls into `path="*"` → `HomePage` | Add inside `PublicLayout`. Page reads `useParams().id` and renders its own "Event not found" state when the id does not exist. |
| `/dashboard` | `DashboardPage` | Exists, wrapped in `DashboardLayout` | Keep. |
| `/itinerary/new` | `ItineraryFormPage` | Exists, wrapped in `DashboardLayout` | Keep. Needed for the "Save to itinerary" link (`/itinerary/new?eventId=<id>`). |

Exact route line to add (inside `<Routes>`, inside `PublicLayout`):

```jsx
<Route path="/events/:id" element={<EventDetailsPage />} />
```

- With PR #8's nested layout-routes (`<Route element={<PublicLayout />}> ... </Route>`), put that line inside the `PublicLayout` group.
- With `main`'s current layout style (`<PublicLayout><EventDetailsPage /></PublicLayout>`), wrap it like the other routes.
- My PR does **not** edit `App.jsx` or `main.jsx`. A temporary local `/events/:id` route was used for browser testing only, reverted, never committed.
- Links my pages emit: `/explore` (breadcrumb, "Back to Explore", dashboard), `/events/${id}` (Explore card title and "View details"), `/itinerary/new?eventId=${encodeURIComponent(id)}` (Event Details "Save to itinerary").
- Until PR #8 is rebased and merged, clicking an Explore card lands on `HomePage` through the catch-all route. To test Event Details before then, add the route line locally without committing it.

### 5.2 PR #8 problems that affect this branch

Verified against PR #8 (`feature/react-router`, head `6a225c2`, 2 commits ahead of merge-base `864daaf`, OPEN, `mergeable: CONFLICTING`):

1. **Conflicts with `main`:** `git merge-tree --write-tree --name-only origin/main 6a225c2` reports content conflicts in `frontend/src/App.jsx` and `frontend/src/pages/ItineraryPage.jsx`. Rebase PR #8 onto current `main` first.
2. **Duplicate / nested `<main id="main-content">`:** PR #8's `PublicLayout.jsx` and `DashboardLayout.jsx` wrap `<Outlet />` in `<main id="main-content">`, while pages still render their own `<main id="main-content">` at PR #8 head: `DashboardPage.jsx:138`, `EventDetailsPage.jsx:118`, `ExplorePage.jsx:29`, `HomePage.jsx:153`, `ItineraryPage.jsx:77`, `ProfilePage.jsx:182`. On this branch `ExplorePage.jsx` and `EventDetailsPage.jsx` already use `<div>`, and `DashboardPage.jsx` uses `<div>` (commit `9abb865`). Keep those `<div>` wrappers; remove the page-level `<main>` on the other pages (or remove it from the layouts) so there is exactly one `<main id="main-content">` per page.
3. **`EventCard.jsx` links:** on `main`, `EventCard.jsx` still uses plain `<a href>` for title and "View details". PR #8 head (`6a225c2`) already changes both to `<Link to={href}>`. After PR #8 lands, what remains is reconciling props/classes with Explore's inline card (section 6).
4. **Favicon typo:** PR #8 `frontend/index.html` changes `<link rel="icon" ... href="/favicon.svg" />` to `to="/favicon.svg"`. Change it back to `href` (an unknown `to` attribute is ignored, so the favicon breaks).
5. **Edit route mismatch:** PR #8 `App.jsx` declares `itinerary/:id/edit`, but `main` declares `/itinerary/edit/:id` and Nehal's `ItineraryPage.jsx` links to `/itinerary/edit/${item.id}`. Keep `/itinerary/edit/:id` (or change Nehal's link too, with her agreement).
6. **Stale page edits in PR #8:** PR #8 edits `DashboardPage.jsx` and `EventDetailsPage.jsx` starting from the old static versions, and drops legacy routes (`/event-details`, `*.html`, `/itinerary-form`) while moving `<BrowserRouter>` from `App.jsx` to `main.jsx` and making `*` render `NotFoundPage`. When rebasing after this branch merges, keep this branch's versions of `ExplorePage.jsx`, `EventDetailsPage.jsx`, `DashboardPage.jsx` and just add the `/events/:id` route to the new route table.

## 6. EventCard follow-up (after PR #8 merges)

On `main`, `EventCard.jsx` uses plain `<a href>`. PR #8 head already switches both links to `<Link to={href}>`. Still to do after PR #8 lands on `main`:

- Reconcile props and CSS: `EventCard` takes flat props (`title, image, imageAlt, date, location, price, badge, href, saved, onSave`) and uses `.event-card-image`, `.event-card-badge`, `.event-card-content`, `.event-card-date`, `.event-card-title`, `.event-card-location`, `.event-card-bottom`, `.event-price`, `.event-details-link`, `.event-save`. Explore's inline card uses `.event-image`, `.event-info`, `.eyebrow`, `.event-link`, `.ed-card-bottom`, plus badge tone (`green` vs default). `EventCard` has no badge-tone prop.
- Then replace the inline `<article className="event-card">` block inside `resultEvents.map` in `ExplorePage.jsx` (currently around lines 307–356) with:

```jsx
<EventCard
  key={event.id}
  title={event.title}
  image={event.image}
  imageAlt={event.imageAlt}
  date={`${event.date} · ${event.category}`}
  location={`${event.venue}, ${event.city}`}
  price={event.priceLabel}
  badge={event.badge}
  href={`/events/${event.id}`}
/>
```

and delete `PinIcon` plus the inline card markup in `ExplorePage.jsx`. Do this only after PR #8 is merged and the CSS/props are agreed; do not edit `EventCard.jsx` from this branch.

## 7. FOR NEHAL — `?eventId=` support in `ItineraryFormPage.jsx`

Status (read-only finding): `ItineraryFormPage.jsx` calls `useSearchParams()` (line 107) but only reads `searchParams.get("date")` (line 110). `/itinerary/new?eventId=<id>` opens with `form.eventId === ""` and the event select empty ("Choose an event above").

Exact message to send her (I did not edit her file):

> Hi Nehal — small integration request for `ItineraryFormPage.jsx` (I didn't touch your file). The Event Details page now links to `/itinerary/new?eventId=<event id>` from its "Save to itinerary" button, but `ItineraryFormPage` currently only reads `searchParams.get("date")`, so the Event select opens empty. Could you read an `eventId` query param in create mode and preselect it when it matches an event? Something like:
>
> ```js
> const initialEventIdParam = searchParams.get("eventId");
> const initialEventId =
>   !isEditMode && eventsById[initialEventIdParam || ""] ? initialEventIdParam : "";
> const [form, setForm] = useState({
>   ...emptyForm,
>   date: initialDate,
>   eventId: initialEventId,
> });
> ```
>
> and in the non-edit branch of the init effect: `setForm({ ...emptyForm, date: initialDate, eventId: initialEventId })` (add `initialEventId` to the effect deps). Thanks!

Note for Anas: PR #8's branch snapshot of `ItineraryFormPage.jsx` predates this (`useSearchParams` is not imported there), but PR #8 does not modify that file, so rebasing keeps `main`'s version.

## 8. Conflict-avoidance rules

- One owner per file (section 2). Ask in the group before editing another owner's file.
- Pull / rebase `origin/main` before starting work. Do not force-push shared branches.
- Do not rename adapter exports or change their return shapes: `getEvents`, `getEventById`, `getAllEvents`, `getSavedEvents`, `getItineraryItems`, `getAttendingIds`, `setAttending`, `getSavedIds`, `setSaved`.
- Pages and hooks import `eventsAdapter.js` only — never the shim, never `gatherData` for events. Only the adapter imports services / the shim.
- Delete `mazenEventsShim.js` only through the checklist in section 4.4.
- localStorage keys written by this branch are namespaced: `gather:attendingEventIds`, `gather:savedEventIds`, and the shim-only `gather:shimFail`. Do not rename them; do not touch Nehal's `gatherItinerary`, `gatherUsers`, `gatherCurrentUser`.
- `App.jsx` and `main.jsx` belong to Anas; this branch never commits changes to them.
- No new dependencies were added for any of this.

## 9. How to test

Setup and checks (run in `frontend/`):

```bash
cd frontend
npm ci
npm run dev
npm run lint
npm run build
```

Open the dev server URL printed by Vite (default `http://localhost:5173`).

Explore URLs with real query strings (all data comes from the shim now):

| URL | Expected |
| --- | --- |
| `/explore?q=music` | 1 event: Summer Music Festival. Keyword is debounced 300 ms, written to the URL with replace. |
| `/explore?category=music&price=paid&maxPrice=50` | 2 events: Summer Music Festival ($45), Berlin Jazz Nights ($25). |
| `/explore?city=Berlin&price=free` | 2 events: Food & Wine Expo, Street Food Market. |
| `/explore?from=2027-06-11&to=2027-06-12&page=1` | 4 events on page 1 (no page 2). |

With no query string `/explore` returns all 6 events, 4 per page (2 pages). Changing any filter except `page` resets `page` to 1. Refresh or open a URL in a new tab to restore the filters; Back/Forward moves through filter states (keyword typing uses replace, other filters push).

Force the error state (Explore, Event Details, Dashboard):

```js
// DevTools console, then reload the page
localStorage.setItem("gather:shimFail", "true");
// to recover
localStorage.removeItem("gather:shimFail");
// then click the Retry button in the red error banner
```

Other useful keys while testing: `localStorage.removeItem("gather:attendingEventIds")`, `localStorage.removeItem("gather:savedEventIds")`. Event Details needs the `/events/:id` route on `main` (or a temporary local route, not committed).

## 10. Asks checklist

| Owner | Ask | Status |
| --- | --- | --- |
| Norhan | Confirm field names in your events API match section 4.3 (or map them in `normalizeEvent`). Add `latitude`/`longitude` (or `coordinates`) and `timeZone` to events. Point adapter at `eventsService` / `itineraryService` / `api.js`. Provide saved + attending endpoints (section 4.5) and an unpaginated all-events source for `getAllEvents`. | Waiting |
| Anas | Rebase PR #8 onto `origin/main`, resolve conflicts in `App.jsx` and `ItineraryPage.jsx`, fix the favicon `to=` typo, remove duplicate `<main id="main-content">`, keep `/itinerary/edit/:id`, and merge. Add/keep `<Route path="/events/:id" element={<EventDetailsPage />} />` inside `PublicLayout`. | Waiting |
| Nehal | Read `?eventId=` in `ItineraryFormPage.jsx` in create mode and preselect the matching event (section 7). | Waiting |

reply in the group when done
