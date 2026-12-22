import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from "./components/ProtectedRoute";
import { applyTheme, getStoredTheme } from "./data/storage";

import HomePage from "./pages/HomePage";
import ExplorePage from "./pages/ExplorePage";
import EventDetailsPage from "./pages/EventDetailsPage";
import DashboardPage from "./pages/DashboardPage";
import ItineraryPage from "./pages/ItineraryPage";
import ItineraryFormPage from "./pages/ItineraryFormPage";
import ProfilePage from "./pages/ProfilePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import NotFoundPage from "./pages/NotFoundPage";

function PublicShell() {
  return (
    <PublicLayout>
      <Outlet />
    </PublicLayout>
  );
}

function DashboardShell({ activePage }) {
  return (
    <DashboardLayout activePage={activePage}>
      <Outlet />
    </DashboardLayout>
  );
}

if (typeof document !== "undefined") {
  applyTheme(getStoredTheme());
}

function App() {
  useEffect(() => {
    applyTheme(getStoredTheme());
  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicShell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/events/:id" element={<EventDetailsPage />} />
          <Route path="/event-details" element={<Navigate to="/explore" replace />} />
        </Route>

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardShell activePage="/dashboard" />}>
            <Route path="/dashboard" element={<DashboardPage />} />
          </Route>
          <Route element={<DashboardShell activePage="/itinerary" />}>
            <Route path="/itinerary" element={<ItineraryPage />} />
            <Route path="/itinerary/new" element={<ItineraryFormPage />} />
            <Route path="/itinerary/edit/:id" element={<ItineraryFormPage />} />
            <Route path="/itinerary-form" element={<ItineraryFormPage />} />
          </Route>
          <Route element={<DashboardShell activePage="/profile" />}>
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        <Route path="*" element={<PublicShell />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
