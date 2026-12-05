import React from "react";
import { events } from "../data/gatherData";
import { Link, useParams } from "react-router-dom";
import NotFoundPage from "./NotFoundPage";

function CalendarIcon() {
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
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </svg>
  );
}

function PinIcon() {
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
      <path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function TicketIcon() {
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
      <path d="M3 8V5h18v3a3 3 0 0 0 0 6v5H3v-5a3 3 0 0 0 0-6Z" />
      <path d="M13 5v14" />
    </svg>
  );
}

function CheckIcon() {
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
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m5 12 4 4L19 6" />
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

export default function EventDetailsPage() {
  const { id } = useParams();
  const selectedEvent = events.find((item) => item.id === id);

  if (!selectedEvent) return <NotFoundPage />;

  const isFree = selectedEvent.price === 0;

  return (
    <main id="main-content" className="details-page ed-page">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/explore">Explore</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{selectedEvent.title}</span>
      </nav>

      <div className="details-hero">
        <img src={selectedEvent.image} alt={selectedEvent.imageAlt} />
        <button
          className="save"
          type="button"
          aria-label={`Save ${selectedEvent.title}`}
        >
          <HeartIcon />
        </button>
      </div>

      <div className="details-grid">
        <article className="details-content">
          <span className="pill">
            {selectedEvent.category.toUpperCase()} ·{" "}
            {selectedEvent.badge.toUpperCase()}
          </span>
          <h1>{selectedEvent.title}</h1>
          <p className="lead">{selectedEvent.summary}</p>

          <div className="meta-row">
            <div>
              <CalendarIcon />
              <span>
                <b>
                  <time dateTime={selectedEvent.dateTime}>
                    {selectedEvent.date}
                  </time>
                </b>
                <small>
                  {selectedEvent.weekday} · {selectedEvent.timeRange}
                </small>
              </span>
            </div>
            <div>
              <PinIcon />
              <span>
                <b>{selectedEvent.venue}</b>
                <small>{selectedEvent.city}, Germany</small>
              </span>
            </div>
            <div>
              <TicketIcon />
              <span>
                <b>{isFree ? "Free entry" : `From ${selectedEvent.priceLabel}`}</b>
                <small>
                  {isFree ? "No ticket required" : "Standard admission"}
                </small>
              </span>
            </div>
          </div>

          <hr />

          <h2>About this event</h2>
          <p>{selectedEvent.about}</p>

          <h2>What to expect</h2>
          <ul className="event-expectations">
            {selectedEvent.highlights.map((highlight) => (
              <li key={highlight}>
                <CheckIcon />
                <span>{highlight}</span>
              </li>
            ))}
          </ul>

          <h2>Event schedule</h2>
          <ol className="ed-agenda">
            {selectedEvent.schedule.map((item) => (
              <li key={item.time}>
                <time dateTime={item.dateTime}>{item.time}</time>
                <span>{item.label}</span>
              </li>
            ))}
          </ol>

          <p className="ed-note">
            Times shown in Berlin summer time (CEST).
          </p>
          <Link className="btn outline" to="/explore">
            Back to Explore
          </Link>
        </article>

        <aside className="booking" aria-labelledby="booking-heading">
          <h2 id="booking-heading">Make it part of your plan</h2>
          <div className="price">
            <span>{isFree ? "Entry" : "Standard admission"}</span>
            <b>{selectedEvent.priceLabel}</b>
            <small>
              {isFree ? "Free to attend" : "Sample ticket price · per person"}
            </small>
          </div>
          <p>Add {selectedEvent.title} to your weekend itinerary.</p>
          <Link className="btn primary" to="/itinerary">
            Save to itinerary
          </Link>
          <button
            className="btn outline"
            type="button"
            aria-describedby="attend-note"
          >
            Mark as attending
          </button>
          <p id="attend-note" className="ed-note">
            Attendance controls are a preview until accounts are connected.
          </p>

          <section className="ed-venue" aria-labelledby="venue-heading">
            <h3 id="venue-heading">Venue</h3>
            <div
              className="mini-map"
              role="img"
              aria-label={`Illustrated map placeholder for ${selectedEvent.venue}`}
            >
              <div className="map-lines" aria-hidden="true" />
              <span>
                <PinIcon />
              </span>
            </div>
            <p>
              <strong>{selectedEvent.venue}</strong>
              <br />
              {selectedEvent.address}
            </p>
            <p className="ed-note">
              Map integration is reserved for a later phase.
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}
