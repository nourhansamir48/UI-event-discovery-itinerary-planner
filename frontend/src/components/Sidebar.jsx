import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import {
  LayoutDashboard,
  Compass,
  CalendarDays,
  Heart,
  UserRound,
} from "lucide-react";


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

function Sidebar({ activePage = "/dashboard" }) {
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
            <a
              key={item.path}
              href={item.path}
              className={`sidebar-link ${
                activePage === item.path ? "active" : ""
              }`}
              aria-current={activePage === item.path ? "page" : undefined}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{item.name}</span>
            </a>
          );
        })}
      </nav>

      <ThemeToggle className="theme-toggle-sidebar" showLabel />

      <a href="/profile" className="sidebar-account">
        <div className="account-avatar">
          <UserRound size={20} aria-hidden="true" />
        </div>

        <div className="account-info">
          <strong>My Account</strong>
          <span>View profile</span>
        </div>
      </a>
    </aside>
  );
}

export default Sidebar;

