# gather. — Event Discovery & Itinerary Planner

A React-based frontend for discovering events,
saving experiences, and planning itineraries.

## Phase 3 — React Setup and Shared Components

This phase establishes the frontend structure,
design system, reusable components, and shared
layouts for the project.

## Technologies

- React
- Vite
- Tailwind CSS
- JavaScript (JSX)
- CSS
- Lucide React
- Oxlint

## Getting Started

From the repository root:

```bash
cd react-setup
npm ci
npm run dev
```

Open the local URL displayed in the terminal.

## Production Build

```bash
npm run build
```

## Code Quality

```bash
npm run lint
```

## Project Structure

```text
react-setup/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── hooks/
│   ├── layouts/
│   ├── pages/
│   ├── routes/
│   ├── styles/
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Shared Components

- Logo: application branding.
- Navbar: public page navigation.
- Sidebar: dashboard navigation.
- Footer: shared website footer.
- Button: reusable button variants.
- Card: general content container.
- EventCard: event information and save action.
- Input: accessible form and search fields.

## Shared Layouts

- PublicLayout: Navbar, page content, and Footer.
- DashboardLayout: Sidebar and dashboard content.

## Design System

The shared theme defines colors, typography,
backgrounds, borders, and interaction styles.

Theme variables are located in:

src/styles/theme.css

## Component Usage

```jsx
<Button variant="primary">Explore Events</Button>
```

```jsx
<Card title="Upcoming Events">
  <p>Your events will appear here.</p>
</Card>
```

```jsx
<Input label="Email" type="email" placeholder="Enter your email" required />
```

## Preview Pages

ComponentShowcase and DashboardPreview demonstrate
the reusable components and shared layouts.

The Public/Dashboard switch is temporary and is
intended for development and testing.

## Current Limitations

- Preview pages use sample event data.
- Saved event state is temporary.
- Full routing is pending integration.
- Authentication and backend integration are pending.
- External event images require internet access.

## Team Integration

Future pages should reuse the shared components
and layouts to maintain consistent styling.

The previous HTML and CSS implementation is
preserved as a reference for the React migration.
