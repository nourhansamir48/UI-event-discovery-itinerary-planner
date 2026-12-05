import PublicLayout from "./layouts/PublicLayout";
import DashboardLayout from "./layouts/DashboardLayout";

import HomePage from "./pages/HomePage";
import ExplorePage from "./pages/ExplorePage";
import EventDetailsPage from "./pages/EventDetailsPage";
import DashboardPage from "./pages/DashboardPage";
import ItineraryPage from "./pages/ItineraryPage";
import ProfilePage from "./pages/ProfilePage";

function App() {
  const path = window.location.pathname.replace(/\/$/, "");

  switch (path) {
    case "/explore":
    case "/explore.html":
      return (
        <PublicLayout>
          <ExplorePage />
        </PublicLayout>
      );

    case "/event-details":
    case "/event-details.html":
      return (
        <PublicLayout>
          <EventDetailsPage />
        </PublicLayout>
      );

    case "/dashboard":
    case "/dashboard.html":
      return (
        <DashboardLayout activePage="/dashboard">
          <DashboardPage />
        </DashboardLayout>
      );

    case "/itinerary":
    case "/itinerary.html":
      return (
        <DashboardLayout activePage="/itinerary">
          <ItineraryPage />
        </DashboardLayout>
      );

    case "/profile":
    case "/profile.html":
      return (
        <DashboardLayout activePage="/profile">
          <ProfilePage />
        </DashboardLayout>
      );

    default:
      return (
        <PublicLayout>
          <HomePage />
        </PublicLayout>
      );
  }
}

export default App;
