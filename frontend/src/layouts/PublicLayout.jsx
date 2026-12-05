import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function PublicLayout() {
  return (
    <div className="public-layout">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className="public-main" tabIndex={-1}>
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default PublicLayout;