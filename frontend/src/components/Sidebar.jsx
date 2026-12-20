import Logo from "./Logo";
import {
  LayoutDashboard,
  Compass,
  CalendarDays,
  Heart,
  UserRound,
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";


const menuItems = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Explore Events",
    path: "/explore",
    icon: Compass,
  },
  {
    name: "My Itinerary",
    path: "/itinerary",
    icon: CalendarDays,
  },
  {
    name: "Saved Events",
    path: "/saved",
    icon: Heart,
  },
  {
    name: "Profile",
    path: "/profile",
    icon: UserRound,
  },
];

function Sidebar() {

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Logo />
      </div>

      <p className="sidebar-label">WORKSPACE</p>

      <nav className="sidebar-menu" aria-label="Dashboard navigation">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
                        <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={20} aria-hidden="true" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <NavLink to="/profile" className="sidebar-account">
        <div className="account-avatar">
          <UserRound size={20} aria-hidden="true" />
        </div>

        <div className="account-info">
          <strong>My Account</strong>
          <span>View profile</span>
        </div>
      </NavLink>
      <button type="button" className="sidebar-link" onClick={handleLogout}>
        <LogOut size={20} aria-hidden="true" />
        <span>Log out</span>
      </button>
    </aside>
  );
}

export default Sidebar;

