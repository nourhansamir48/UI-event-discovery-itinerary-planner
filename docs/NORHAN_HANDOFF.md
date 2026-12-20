# Norhan Handoff — Phase 4

## Mock Backend, REST API Services & Frontend Integration

**Project:** gather. — Event Discovery & Itinerary Planner  
**Course:** SW302 — User Interface Development  
**Branch:** feature/norhan-phase4-api  
**Responsible Member:** Norhan Samir

---

## 1. Overview

The purpose of this phase is to replace temporary sample
data and simulated API requests with a working REST API.

The implementation includes a mock backend using JSON Server,
a reusable HTTP client, event services, itinerary CRUD
services, and integration with the existing events adapter.

The existing UI design, page components, and hooks have
been preserved.

---

## 2. Completed Work

- Created a mock REST backend using JSON Server.
- Reused the six existing events from gatherData.js.
- Created a reusable API client using fetch and async/await.
- Implemented HTTP and network error handling.
- Implemented event retrieval, searching, filtering,
  and pagination.
- Implemented saved events and attending events services.
- Implemented itinerary CRUD operations.
- Implemented itinerary validation.
- Connected eventsAdapter.js to the new REST API services.
- Verified Explore and Dashboard integration.
- Tested production builds and code quality.
- Committed and pushed the completed implementation.

---

## 3. Project Structure

```text
Gather-Project/
├── backend/
│   ├── .gitignore
│   ├── db.json
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   └── src/
│       ├── data/
│       │   ├── gatherData.js
│       │   └── storage.js
│       │
│       └── services/
│           ├── api.js
│           ├── eventsService.js
│           ├── itineraryService.js
│           ├── eventsAdapter.js
│           └── mazenEventsShim.js
│
├── docs/
│   ├── MAZEN_HANDOFF.md
│   └── NORHAN_HANDOFF.md
│
└── legacy/
```

The backend has its own package.json and dependencies.

The backend and frontend must run in separate terminals
during local development.

---

## 4. Technologies Used

- JavaScript
- React
- Vite
- Node.js
- JSON Server 1.0.0-beta.3
- Fetch API
- REST API
- Git and GitHub

---

## 5. Local Setup Instructions

### 5.1 Start the Backend

Open a terminal in the project root and run:

```bash
cd backend
npm ci
npm run dev
```

The backend runs at:

```text
http://localhost:3001
```

For Windows PowerShell, npm.cmd can be used if npm scripts
are blocked by the execution policy.

```powershell
npm.cmd ci
npm.cmd run dev
```

### 5.2 Start the Frontend

Open another terminal in the project root and run:

```bash
cd frontend
npm ci
npm run dev
```

The frontend normally runs at:

```text
http://localhost:5173
```

### 5.3 Environment Configuration

The API client uses the VITE_API_URL environment variable
when provided.

The local default is:

```text
http://localhost:3001
```

For another backend environment, configure the frontend
environment variable:

```env
VITE_API_URL=http://localhost:3001
```

A publicly accessible backend URL will be required for
the final live deployment.

---

## 6. Database Structure

The mock database is located at:

```text
backend/db.json
```

It contains four collections:

| Collection       | Description                |
| ---------------- | -------------------------- |
| events           | Available events           |
| itinerary        | User itinerary items       |
| saved-events     | Events saved by a user     |
| attending-events | Events marked as attending |

The original dataset contains six events with six
unique event IDs.

The existing event fields and IDs were preserved to
maintain compatibility with the frontend.

---

## 7. Data Models

### 7.1 Event

Example of an existing event:

```json
{
  "id": "summer-music-festival",
  "title": "Summer Music Festival",
  "category": "Music",
  "categorySlug": "music",
  "dateTime": "2027-06-10",
  "city": "Berlin",
  "venue": "Tempelhof Field",
  "price": 45
}
```

This is a shortened example. The database also retains
the original image, address, description, schedule,
highlights, and other display fields.

### 7.2 Itinerary Item

```json
{
  "id": "example-item-id",
  "eventId": "summer-music-festival",
  "userId": "demo-user",
  "date": "2027-06-10",
  "startTime": "16:00",
  "endTime": "19:00",
  "timeZone": "Central European Time",
  "notes": "Example itinerary item",
  "createdAt": "2026-12-20T10:00:00.000Z",
  "updatedAt": "2026-12-20T10:00:00.000Z"
}
```

### 7.3 Saved Event

```json
{
  "id": "example-saved-id",
  "eventId": "summer-music-festival",
  "userId": "demo-user"
}
```

### 7.4 Attending Event

```json
{
  "id": "example-attending-id",
  "eventId": "summer-music-festival",
  "userId": "demo-user"
}
```

The eventId connects each user record to an existing event.

The userId identifies the user associated with the record.

The example IDs and timestamps above are illustrative.
The actual values are generated when records are created.

---

## 8. REST API Endpoints

### Events

| Method | Endpoint    | Purpose              |
| ------ | ----------- | -------------------- |
| GET    | /events     | Get all events       |
| GET    | /events/:id | Get a specific event |

### Itinerary

| Method | Endpoint       | Purpose               |
| ------ | -------------- | --------------------- |
| GET    | /itinerary     | Get itinerary records |
| GET    | /itinerary/:id | Get a specific item   |
| POST   | /itinerary     | Create an item        |
| PATCH  | /itinerary/:id | Update an item        |
| DELETE | /itinerary/:id | Delete an item        |

### Saved Events

| Method | Endpoint          | Purpose               |
| ------ | ----------------- | --------------------- |
| GET    | /saved-events     | Get saved records     |
| POST   | /saved-events     | Save an event         |
| DELETE | /saved-events/:id | Remove a saved record |

### Attending Events

| Method | Endpoint              | Purpose                    |
| ------ | --------------------- | -------------------------- |
| GET    | /attending-events     | Get attending records      |
| POST   | /attending-events     | Mark an event as attending |
| DELETE | /attending-events/:id | Cancel attendance          |

User-specific records can be requested using a query
parameter.

Example:

```text
GET /itinerary?userId=demo-user
```

For DELETE operations, the ID in the endpoint refers
to the record ID, not necessarily the event ID.

---

## 9. API Client

**File:** frontend/src/services/api.js

The apiRequest function provides a reusable interface
for REST API requests.

Responsibilities:

- Configure the API base URL.
- Send HTTP requests using fetch.
- Set JSON request headers when needed.
- Process JSON responses.
- Handle unsuccessful HTTP status codes.
- Handle network connection errors.
- Handle responses with status 204.

Example:

```javascript
import { apiRequest } from "./api.js";

const events = await apiRequest("/events");
```

HTTP errors preserve the response status, allowing
services to distinguish a missing item from other errors.

---

## 10. Events Service

**File:** frontend/src/services/eventsService.js

### Available Functions

| Function                                 | Description                       |
| ---------------------------------------- | --------------------------------- |
| getAllEvents()                           | Return all events                 |
| getEventById(id)                         | Return one event or null          |
| getEvents(filters)                       | Return filtered, paginated events |
| getSavedIds(userId)                      | Return saved event IDs            |
| getSavedEvents(userId)                   | Return saved event objects        |
| setSaved(eventId, saved, userId)         | Save or unsave an event           |
| getAttendingIds(userId)                  | Return attending event IDs        |
| setAttending(eventId, attending, userId) | Confirm or cancel attendance      |

### Supported Filters

- q
- category
- city
- price
- minPrice
- maxPrice
- from
- to
- page
- pageSize

Filtering and pagination are performed in the service
after retrieving the events from the REST API.

This preserves the existing behavior of the Explore
page for the current small dataset.

### Pagination Response

```javascript
{
  events: [],
  total: 0,
  page: 1,
  pageSize: 4,
  totalPages: 1
}
```

The default page size is four events.

---

## 11. Itinerary Service

**File:** frontend/src/services/itineraryService.js

### Available Functions

| Function                              | Description                    |
| ------------------------------------- | ------------------------------ |
| fetchItinerary(userId)                | Return a user's itinerary      |
| fetchItineraryItem(id, userId)        | Return a specific item or null |
| createItineraryItem(data, userId)     | Create an itinerary item       |
| updateItineraryItem(id, data, userId) | Update an existing item        |
| deleteItineraryItem(id, userId)       | Delete an existing item        |

These function names match the existing itinerary
storage functions to simplify frontend integration.

### Validation

The service checks:

- Required fields.
- Valid date format.
- Valid start and end times.
- End time occurring after start time.
- Existence of the selected event.
- Association of itinerary records with the requested user.

The existing date and time validation helpers from
storage.js are reused.

The service also maintains createdAt and updatedAt
timestamps.

---

## 12. Frontend Integration

**File:** frontend/src/services/eventsAdapter.js

The existing adapter previously depended on
mazenEventsShim.js.

It now uses:

- eventsService.js
- itineraryService.js

The adapter's exported function names and return
structures have been preserved.

The Explore and Dashboard page components did not
require changes to their existing data-fetching logic.

### Current Data Flow

```text
React Pages
    |
    v
eventsAdapter.js
    |
    v
eventsService.js / itineraryService.js
    |
    v
api.js
    |
    v
JSON Server
    |
    v
db.json
```

The temporary mazenEventsShim.js remains in the
repository for now. No active import from the adapter
remains.

It can be removed after final integration verification
and coordination with the team.

---

## 13. Testing Results

### Backend Testing

| Test                    | Result |
| ----------------------- | ------ |
| Retrieve all six events | Passed |
| Retrieve event by ID    | Passed |
| Create itinerary item   | Passed |
| Read itinerary item     | Passed |
| Update itinerary item   | Passed |
| Delete itinerary item   | Passed |
| Database integrity      | Passed |

### API Client Testing

| Test                      | Result |
| ------------------------- | ------ |
| Successful HTTP request   | Passed |
| HTTP 404 error handling   | Passed |
| Simulated network failure | Passed |

### Events Service Testing

| Test                               | Result |
| ---------------------------------- | ------ |
| Retrieve all events                | Passed |
| Category filtering                 | Passed |
| Free events filtering              | Passed |
| Pagination                         | Passed |
| Missing event handling             | Passed |
| Save event                         | Passed |
| Repeated save returns one event ID | Passed |
| Unsave event                       | Passed |
| Mark as attending                  | Passed |
| Cancel attendance                  | Passed |

### Itinerary Service Testing

| Test                    | Result        |
| ----------------------- | ------------- |
| Retrieve itinerary      | Passed        |
| Create itinerary item   | Passed        |
| Read itinerary item     | Passed        |
| Update itinerary item   | Passed        |
| Delete itinerary item   | Passed        |
| Retrieve deleted item   | Passed (null) |
| Invalid time validation | Passed        |

### Frontend Integration Testing

| Test                         | Result |
| ---------------------------- | ------ |
| Events adapter retrieval     | Passed |
| Explore page event retrieval | Passed |
| Dashboard empty state        | Passed |
| Saved events counter         | Passed |
| Saved events chart           | Passed |
| Upcoming events counter      | Passed |
| Total spending calculation   | Passed |
| Monthly events chart         | Passed |

The dashboard integration test produced the following
results after saving and marking one event as attending:

- Upcoming events: 1
- Saved events: 1
- Total spending: $45
- Saved events category: Music (100%)
- Monthly chart: June

All temporary test records were removed afterward.

### Code Quality

- Frontend lint: 0 warnings and 0 errors.
- Frontend production build: Passed.
- GitHub push: Successful.
- Working tree: Clean after commits.

---

## 14. Handoff for Mazen

The REST API services are ready for use.

The existing eventsAdapter.js functions have been
connected to the new services.

The existing Explore and Dashboard implementations
were preserved and tested successfully.

No changes are required to their current fetching logic.

Remaining verification:

- Test Event Details after the dynamic route is available.
- Test the Save and Attending buttons through the UI.
- Verify final loading, error, and retry states.
- Coordinate removal of the temporary API shim.

---

## 15. Handoff for Nehal

The itinerary CRUD functions are available in:

```text
frontend/src/services/itineraryService.js
```

The itinerary pages should use these services instead of
the temporary localStorage CRUD implementation.

The existing validation, time formatting, and conflict
detection helpers in storage.js can still be used.

The event list and event details needed by the itinerary
pages should also be obtained through the events service.

The Dashboard already retrieves itinerary items from
the REST API through eventsAdapter.js.

Remaining verification:

- Create an itinerary through the form.
- View the created item on the itinerary page.
- Edit the itinerary item.
- Delete the itinerary item.
- Verify that Dashboard data reflects the itinerary.
- Support eventId pre-selection from Event Details.
- Verify the optimistic UI behavior if implemented.

---

## 16. Handoff for Anas

The backend services currently accept an optional userId
parameter for user-specific operations.

The temporary default value is:

```text
demo-user
```

The authentication implementation should provide a
consistent user ID to the relevant services and adapter.

The default demo user is only intended for development
and testing.

Remaining coordination:

- Complete Login and Register routes.
- Complete protected routes.
- Provide a consistent authenticated user ID.
- Connect the user ID to relevant API calls.
- Ensure the dynamic route /events/:id works.
- Preserve the existing itinerary routes.
- Verify the complete Login and Logout flow.

---

## 17. GitHub Commit History

| Commit  | Description                                                         |
| ------- | ------------------------------------------------------------------- |
| 2f45e3d | Initialize mock REST API with event data                            |
| 2e6d2e2 | Add reusable HTTP client with error handling                        |
| 2684f9b | Implement event retrieval, filtering, and saved/attendance services |
| e860933 | Implement itinerary REST API CRUD and validation                    |
| aada25a | Connect event adapter to REST API services                          |

All implementation commits are available on:

```text
feature/norhan-phase4-api
```

---

## 18. Current Limitations and Pending Work

- JSON Server is a mock backend for educational use.
- The current mock API does not implement secure
  authentication or authorization.
- User-specific integration with Auth Context is pending.
- The itinerary pages still require their final
  integration with the itinerary service.
- Event Details browser testing depends on routing.
- Event coordinates and event time-zone metadata
  have not been added to the original event dataset.
- The temporary shim is retained until final verification.
- npm reported moderate dependency vulnerabilities
  that must be reviewed before public deployment.
- Live deployment and automated component testing
  are part of the upcoming Bonus work.

Do not use real credentials or sensitive personal
information with the mock backend.

---

## 19. Team Collaboration Notes

- Each member should work on their assigned branch.
- Review changes through Pull Requests.
- Avoid directly modifying main.
- Coordinate changes to shared files.
- Do not commit node_modules.
- Do not commit temporary database test records.
- Do not overwrite another member's work.
- Run lint and build before merging.
- Complete integration testing before final submission.

---

## 20. Conclusion

The mock backend, API client, events service, itinerary
service, and events adapter integration have been
implemented and tested.

The remaining work focuses on completing the integration
with authentication and itinerary pages, final team
verification, and the Bonus testing and deployment
requirements.
