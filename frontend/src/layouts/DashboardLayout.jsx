import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

function DashboardLayout() {
  return (
    <div className="dashboard-layout">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Sidebar />

      <main id="main-content" className="dashboard-main" tabIndex={-1}>
        <div className="dashboard-container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default DashboardLayout;