import { Link } from "react-router-dom";
import Logo from "./Logo";

const currentYear = new Date().getFullYear();

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div className="footer-brand">
          <Logo />

          <p>
            Discover amazing events, explore new places, and plan your perfect
            itinerary.
          </p>
        </div>

        <div className="footer-links">
          <h3>Explore</h3>

          <Link to="/">Home</Link>
          <Link to="/explore">Discover Events</Link>
          <Link to="/itinerary">My Itinerary</Link>
          <Link to="/dashboard">Dashboard</Link>
        </div>

        <div className="footer-links">
          <h3>Account</h3>

          <Link to="/login">Log in</Link>
          <Link to="/register">Register</Link>
          <Link to="/profile">My Profile</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {currentYear} gather. All rights reserved.</p>

        <span>Discover. Plan. Experience.</span>
      </div>
    </footer>
  );
}

export default Footer;