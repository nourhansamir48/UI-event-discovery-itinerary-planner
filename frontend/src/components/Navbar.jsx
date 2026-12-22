import Logo from "./Logo";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ThemeToggle from "./ThemeToggle";

function Navbar() {

  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/", { replace: true });
  }

  return (
    <header className="navbar">
      <Logo />

      <nav className="navbar-links" aria-label="Primary navigation">
        <NavLink to="/explore">Explore</NavLink>
        <NavLink to="/itinerary">My Itinerary</NavLink>
        <NavLink to="/profile">Profile</NavLink>
      </nav>

      <div className="navbar-actions">
        <ThemeToggle className="theme-toggle-navbar" />
        <Link to="/explore" className="search-btn" aria-label="Search events">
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
        </Link>

        {isAuthenticated ? (
          <button onClick={handleLogout} className="login-btn">
            Log out
          </button>
        ) : (
          <Link to="/login" className="login-btn">
            Log in
          </Link>
        )}
      </div>
    </header>
  );
}

export default Navbar;

