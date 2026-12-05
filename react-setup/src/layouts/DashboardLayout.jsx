import Sidebar from "../components/Sidebar";
import "../styles/Layout.css";

function DashboardLayout({ children, activePage = "/dashboard" }) {
  return (
    <div className="dashboard-layout">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Sidebar activePage={activePage} />

      <main id="main-content" className="dashboard-main" tabIndex={-1}>
        <div className="dashboard-container">{children}</div>
      </main>
    </div>
  );
}

export default DashboardLayout;
