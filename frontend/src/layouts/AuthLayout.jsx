import { Link } from "react-router-dom";
import Logo from "../components/Logo";
function AuthLayout({ image, children }) {
  return (
    <main id="main-content" className="auth">
      <div className="auth-visual">
        <img src={image} alt="People enjoying a live event" />
        <div className="auth-overlay">
          <Logo />
          <blockquote>
            “The best moments aren’t found. They’re gathered.”
          </blockquote>
          <p>Discover events. Plan your moments.</p>
        </div>
      </div>
      <section className="auth-form">
        <Link className="close" to="/" aria-label="Close">
          ×
        </Link>
        {children}
      </section>
    </main>
  );
}
export default AuthLayout;
