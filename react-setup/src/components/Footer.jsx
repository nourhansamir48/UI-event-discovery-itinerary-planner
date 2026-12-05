import Logo from "./Logo";
import "../styles/Footer.css";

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

          <a href="/">Home</a>
          <a href="/explore">Discover Events</a>
          <a href="/itinerary">My Itinerary</a>
          <a href="/dashboard">Dashboard</a>
        </div>

        <div className="footer-links">
          <h3>Account</h3>

          <a href="/login">Log in</a>
          <a href="/register">Register</a>
          <a href="/profile">My Profile</a>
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
