import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";

function Navbar() {
  return (
    <header className="navbar">
      <Logo />

      <nav className="navbar-links" aria-label="Primary navigation">
        <a href="/explore">Explore</a>
        <a href="/itinerary">My Itinerary</a>
        <a href="/profile">Profile</a>
      </nav>

      <div className="navbar-actions">
        <ThemeToggle className="theme-toggle-navbar" />
        <a href="/explore" className="search-btn" aria-label="Search events">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </a>

        <a href="/login" className="login-btn">
          Log in
        </a>
      </div>
    </header>
  );
}

export default Navbar;

