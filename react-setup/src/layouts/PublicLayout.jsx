import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "../styles/Layout.css";

function PublicLayout({ children }) {
  return (
    <div className="public-layout">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className="public-main" tabIndex={-1}>
        {children}
      </main>

      <Footer />
    </div>
  );
}

export default PublicLayout;
