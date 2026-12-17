import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import { applyTheme, getStoredTheme } from "./data/storage";

import HomePage from "./pages/HomePage";
import ExplorePage from "./pages/ExplorePage";
import EventDetailsPage from "./pages/EventDetailsPage";
import DashboardPage from "./pages/DashboardPage";
import ItineraryPage from "./pages/ItineraryPage";
import ItineraryFormPage from "./pages/ItineraryFormPage";
import ProfilePage from "./pages/ProfilePage";

if (typeof document !== "undefined") {
  applyTheme(getStoredTheme());
}

function App() {
  useEffect(() => {
    applyTheme(getStoredTheme());
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/explore"
          element={
            <PublicLayout>
              <ExplorePage />
            </PublicLayout>
          }
        />
        <Route
          path="/explore.html"
          element={
            <PublicLayout>
              <ExplorePage />
            </PublicLayout>
          }
        />
        <Route
          path="/event-details"
          element={
            <PublicLayout>
              <EventDetailsPage />
            </PublicLayout>
          }
        />
        <Route
          path="/event-details.html"
          element={
            <PublicLayout>
              <EventDetailsPage />
            </PublicLayout>
          }
        />
        <Route
          path="/dashboard"
          element={
            <DashboardLayout activePage="/dashboard">
              <DashboardPage />
            </DashboardLayout>
          }
        />
        <Route
          path="/dashboard.html"
          element={
            <DashboardLayout activePage="/dashboard">
              <DashboardPage />
            </DashboardLayout>
          }
        />
        <Route
          path="/itinerary"
          element={
            <DashboardLayout activePage="/itinerary">
              <ItineraryPage />
            </DashboardLayout>
          }
        />
        <Route
          path="/itinerary.html"
          element={
            <DashboardLayout activePage="/itinerary">
              <ItineraryPage />
            </DashboardLayout>
          }
        />
        <Route
          path="/itinerary/new"
          element={
            <DashboardLayout activePage="/itinerary">
              <ItineraryFormPage />
            </DashboardLayout>
          }
        />
        <Route
          path="/itinerary/edit/:id"
          element={
            <DashboardLayout activePage="/itinerary">
              <ItineraryFormPage />
            </DashboardLayout>
          }
        />
        <Route
          path="/itinerary-form"
          element={
            <DashboardLayout activePage="/itinerary">
              <ItineraryFormPage />
            </DashboardLayout>
          }
        />
        <Route
          path="/profile"
          element={
            <DashboardLayout activePage="/profile">
              <ProfilePage />
            </DashboardLayout>
          }
        />
        <Route
          path="/profile.html"
          element={
            <DashboardLayout activePage="/profile">
              <ProfilePage />
            </DashboardLayout>
          }
        />
        <Route
          path="/"
          element={
            <PublicLayout>
              <HomePage />
            </PublicLayout>
          }
        />
        <Route
          path="*"
          element={
            <PublicLayout>
              <HomePage />
            </PublicLayout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
