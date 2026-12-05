import React from "react";
import {
  eventsById,
  itineraryDays,
  itinerarySummary,
} from "../data/gatherData";
import { Link } from "react-router-dom";

function CalendarIcon() {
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
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </svg>
  );
}

function PlusIcon({ size = 18 }) {
  return (
    <svg
      className="icon"
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function ArrowRightIcon() {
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
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

export default function ItineraryPage() {
  const totalEvents = itineraryDays.reduce(
    (sum, day) => sum + day.events.length,
    0
  );

  return (
    <main id="main-content" className="app-main itinerary-page">
      <div className="page-title-row">
        <div>
          <span className="kicker">YOUR PLAN</span>
          <h1>My itinerary</h1>
          <p>Make every moment count.</p>
        </div>
        <div>
          <span className="date-range">
            <CalendarIcon />
            {itinerarySummary.dateRange}
          </span>
          <Link className="btn primary" to="/itinerary/new">
            <PlusIcon />
            Add event
          </Link>
        </div>
      </div>

      <section className="trip-summary panel" aria-label="Trip summary">
        <div>
          <b>{itinerarySummary.name}</b>
          <span>{totalEvents} events planned</span>
        </div>
        <div>
          <strong>{itinerarySummary.days}</strong>
          <span>days</span>
        </div>
        <div>
          <strong>{totalEvents}</strong>
          <span>events</span>
        </div>
        <div>
          <strong>{itinerarySummary.estimated}</strong>
          <span>estimated</span>
        </div>
        <div className="faces" aria-hidden="true">
          <i>SJ</i>
          <i>MK</i>
          <i>AL</i>
          <i>+1</i>
        </div>
      </section>

      <div className="days">
        {itineraryDays.map((day) => (
          <section
            className="day panel"
            key={day.id}
            aria-labelledby={`${day.id}-heading`}
          >
            <div className="day-head">
              <div>
                <span className="kicker">{day.label}</span>
                <h2 id={`${day.id}-heading`}>{day.title}</h2>
              </div>
              <span className="badge">
                {day.events.length}{" "}
                {day.events.length === 1 ? "event" : "events"}
              </span>
            </div>

            {day.events.length === 0 ? (
              <div className="empty-day">
                <PlusIcon />
                <p>
                  Keep the day open or{" "}
                  <Link to="/explore">add an event</Link>.
                </p>
              </div>
            ) : (
              day.events.map((item) => {
                const event = eventsById[item.eventId];
                if (!event) {
                  return null;
                }

                return (
                  <div className="timeline-event" key={item.eventId}>
                    <div className="time">{item.time}</div>
                    <span className="timeline-dot" aria-hidden="true" />
                    <div className="schedule-card">
                      <img
                        src={event.image}
                        alt=""
                        width="40"
                        height="40"
                        loading="lazy"
                      />
                      <div>
                        <span className="badge">{event.category}</span>
                        <h3>
                          <a
                            className="event-link"
                            href={`/events/${event.id}`}
                          >
                            {event.title}
                          </a>
                        </h3>
                        <p>{item.detail}</p>
                      </div>
                      <a
                        className="icon-btn"
                        href={`/events/${event.id}`}
                        aria-label={`View ${event.title}`}
                      >
                        <ArrowRightIcon />
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
