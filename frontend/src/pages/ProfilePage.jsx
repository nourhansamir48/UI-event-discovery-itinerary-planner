import React from "react";
import { profile } from "../data/gatherData";
import "../../styles.css";
import "./pages.css";

function UserIcon() {
  return (
    <svg
      className="icon"
      aria-hidden="true"
      focusable="false"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c.7-4 3.3-6 8-6s7.3 2 8 6" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg
      className="icon"
      aria-hidden="true"
      focusable="false"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg
      className="icon"
      aria-hidden="true"
      focusable="false"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      className="icon"
      aria-hidden="true"
      focusable="false"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3 4.5 6v5.5c0 4.5 3.2 7.7 7.5 9.5 4.3-1.8 7.5-5 7.5-9.5V6Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg
      className="icon"
      aria-hidden="true"
      focusable="false"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 7h3l2-3h6l2 3h3v12H4Z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}

function PreferenceIcon({ name }) {
  const commonProps = {
    className: "icon",
    "aria-hidden": "true",
    focusable: "false",
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  if (name === "arts") {
    return (
      <svg {...commonProps}>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    );
  }

  if (name === "sports") {
    return (
      <svg {...commonProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
      </svg>
    );
  }

  if (name === "food") {
    return (
      <svg {...commonProps}>
        <path d="M4 3v7a2 2 0 0 0 2 2 2 2 0 0 0 2-2V3" />
        <path d="M6 12v9" />
        <path d="M17 3c-1.7 2-2.5 4-2.5 6.5 0 2 1 3.5 2.5 3.5s2.5-1.5 2.5-3.5C19.5 7 18.7 5 17 3Z" />
        <path d="M17 13v8" />
      </svg>
    );
  }

  if (name === "conference") {
    return (
      <svg {...commonProps}>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M8 3v4M16 3v4M3 10h18" />
      </svg>
    );
  }

  if (name === "travel") {
    return (
      <svg {...commonProps}>
        <path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
    );
  }

  return (
    <svg {...commonProps}>
      <path d="M3 8V5h18v3a3 3 0 0 0 0 6v5H3v-5a3 3 0 0 0 0-6Z" />
      <path d="M13 5v14" />
    </svg>
  );
}

export default function ProfilePage() {
  return (
    <main id="main-content" className="app-main profile-main profile-page">
      <header className="app-head">
        <div>
          <h1>Profile &amp; settings</h1>
          <p>Manage your account, preferences and notifications.</p>
        </div>
        <div className="head-actions">
          <button className="icon-btn" type="button" aria-label="Notifications">
            <BellIcon />
          </button>
          <div className="avatar" role="img" aria-label={profile.name}>
            {profile.initials}
          </div>
        </div>
      </header>

      <div className="settings-grid">
        <nav aria-label="Profile settings" className="settings-nav">
          <a
            className="active"
            href="#personal-information"
            aria-current="location"
          >
            <UserIcon />
            <span>Personal information</span>
            <span aria-hidden="true">›</span>
          </a>
          <a href="#event-preferences">
            <HeartIcon />
            <span>Event preferences</span>
            <span aria-hidden="true">›</span>
          </a>
          <a href="#notifications">
            <BellIcon />
            <span>Notifications</span>
            <span aria-hidden="true">›</span>
          </a>
          <a href="#privacy-security">
            <ShieldIcon />
            <span>Privacy &amp; security</span>
            <span aria-hidden="true">›</span>
          </a>
        </nav>

        <div className="settings-content">
          <section
            className="panel profile-card"
            aria-labelledby="profile-card-heading"
          >
            <div className="profile-photo">
              <div
                className="avatar large"
                role="img"
                aria-label={profile.name}
              >
                {profile.initials}
              </div>
              <button type="button" aria-label="Edit profile photo">
                <CameraIcon />
              </button>
            </div>
            <div>
              <h2 id="profile-card-heading">{profile.name}</h2>
              <p>{profile.email}</p>
              <span>Member since {profile.memberSince}</span>
            </div>
            <button className="btn outline" type="button">
              Change photo
            </button>
          </section>

          <section
            id="personal-information"
            className="panel setting-section"
            aria-labelledby="personal-information-heading"
          >
            <div className="setting-title">
              <div>
                <h3 id="personal-information-heading">
                  Personal information
                </h3>
                <p>Update your personal details.</p>
              </div>
              <button className="btn primary" type="button">
                Save changes
              </button>
            </div>

            <div className="two-fields">
              <label className="field">
                <span>First name</span>
                <input
                  readOnly
                  defaultValue={profile.firstName}
                  autoComplete="given-name"
                />
              </label>
              <label className="field">
                <span>Last name</span>
                <input
                  readOnly
                  defaultValue={profile.lastName}
                  autoComplete="family-name"
                />
              </label>
              <label className="field">
                <span>Email address</span>
                <input
                  readOnly
                  type="email"
                  defaultValue={profile.email}
                  autoComplete="email"
                />
              </label>
              <label className="field">
                <span>Phone number</span>
                <input
                  readOnly
                  type="tel"
                  defaultValue={profile.phone}
                  autoComplete="tel"
                />
              </label>
            </div>

            <label className="field">
              <span>Home city</span>
              <input
                readOnly
                defaultValue={profile.homeCity}
                autoComplete="address-level2"
              />
            </label>
            <p className="profile-note">
              These fields are read-only until the forms phase is connected.
            </p>
          </section>

          <section
            id="event-preferences"
            className="panel setting-section"
            aria-labelledby="event-preferences-heading"
          >
            <div className="setting-title">
              <div>
                <h3 id="event-preferences-heading">Event preferences</h3>
                <p>Choose the categories you want to see more of.</p>
              </div>
            </div>

            <div className="preference-grid">
              {profile.preferences.map((preference) => (
                <button
                  key={preference.label}
                  type="button"
                  className={preference.selected ? "selected" : undefined}
                  aria-pressed={preference.selected}
                >
                  <PreferenceIcon name={preference.icon} />
                  <span>{preference.label}</span>
                  <span className="preference-check" aria-hidden="true">
                    {preference.selected ? "✓" : ""}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section
            id="notifications"
            className="panel setting-section"
            aria-labelledby="notifications-heading"
          >
            <div className="setting-title">
              <div>
                <h3 id="notifications-heading">Notification settings</h3>
                <p>Choose how you’d like to hear from us.</p>
              </div>
            </div>

            {profile.notifications.map((notification) => (
              <div className="notification" key={notification.label}>
                <div>
                  <b>{notification.label}</b>
                  <span>{notification.description}</span>
                </div>
                <button
                  className={
                    notification.enabled ? "toggle on" : "toggle"
                  }
                  type="button"
                  aria-label={notification.label}
                  aria-pressed={notification.enabled}
                >
                  <i />
                </button>
              </div>
            ))}
          </section>

          <section
            id="privacy-security"
            className="panel setting-section"
            aria-labelledby="privacy-security-heading"
          >
            <div className="setting-title">
              <div>
                <h3 id="privacy-security-heading">Privacy &amp; security</h3>
                <p>
                  Authentication and privacy controls are not connected in this
                  prototype.
                </p>
              </div>
            </div>
            <button className="btn outline" type="button">
              Review security settings
            </button>
          </section>
        </div>
      </div>
    </main>
  );
}
