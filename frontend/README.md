# gather. — Event Discovery & Itinerary Planner

## Project Overview

gather. is an event discovery and itinerary planning web application that allows users to explore events, view event details, and organize their activities.

## Phase 3 — React Setup and Frontend Integration

### Completed Tasks

- React and Vite setup inside the frontend directory.
- Tailwind CSS configuration.
- Shared design system and global styling.
- Reusable UI components.
- Public and Dashboard layouts.
- Integration of existing React pages.
- Consolidation of active CSS into a single stylesheet.
- Responsive desktop and mobile layouts.
- Custom branding and favicon.
- Organization of previous HTML and CSS files into the legacy directory.
- Removal of the duplicate react-setup directory.

## Technologies

- React
- Vite
- JavaScript
- Tailwind CSS
- CSS
- Lucide React
- Oxlint

## Project Structure

```text
frontend/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── data/
│   ├── layouts/
│   ├── pages/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md

legacy/
└── Previous HTML and CSS files
```

## Reusable Components

- Logo
- Navbar
- Sidebar
- Footer
- Button
- Card
- EventCard
- Input

## Shared Layouts

### PublicLayout

Provides shared navigation and footer for public pages.

### DashboardLayout

Provides shared sidebar navigation and content structure for dashboard pages.

## Integrated Pages

| Page           | Path           |
| -------------- | -------------- |
| Home           | /              |
| Explore Events | /explore       |
| Event Details  | /event-details |
| Dashboard      | /dashboard     |
| My Itinerary   | /itinerary     |
| Profile        | /profile       |

## Styling

The active React application uses one centralized stylesheet:

```text
frontend/src/index.css
```

It includes the design system, global styles, reusable component styles, page styles, and responsive rules.

## Running the Project

```bash
cd frontend
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

## Code Quality

```bash
npm run lint
```

## Testing Results

- Production build: Passed.
- Oxlint: 0 warnings and 0 errors.
- Integrated desktop pages: Visually checked.
- Final integrated mobile testing: Pending.

## Current Limitations

- Pages currently use sample data.
- Authentication and backend integration are pending.
- Form functionality and dynamic event filtering require further integration.
- Login, registration, and saved events routes require completion.

## Legacy Files

The previous HTML and CSS implementation is preserved in the legacy directory as a reference for further development.

## Team Integration

Team members should continue development inside the frontend directory and reuse the existing components, layouts, and centralized stylesheet.
