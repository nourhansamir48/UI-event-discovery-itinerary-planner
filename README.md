## Routing and Authentication
- Public: `/`, `/explore`, `/events/:id`, `/login`, `/register`; any other URL shows the 404 page.
- Private (redirect to `/login` when logged out): `/dashboard`, `/itinerary`, `/itinerary/new`, `/itinerary/edit/:id`, `/profile`.
- Auth state lives in `src/context/AuthContext.jsx` (`useAuth()` gives `user`, `isAuthenticated`, `login`, `register`, `logout`); the session is saved in localStorage (`gatherCurrentUser`).
- Demo login: `demo@gather.com` / `demo123`
