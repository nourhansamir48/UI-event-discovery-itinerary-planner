import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, ExternalLink, LoaderCircle } from "lucide-react";
import useFetch from "../hooks/useFetch";
import {
  getAttendingIds,
  getEventById,
  getSavedIds,
  setAttending,
  setSaved,
} from "../services/eventsAdapter";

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

function HeartIcon({ filled = false }) {
  return (
    <svg
      className="icon"
      aria-hidden="true"
      focusable="false"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    </svg>
  );
}

function Breadcrumbs({ current }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <Link to="/explore">Explore</Link>
      <span aria-hidden="true">/</span>
      <span aria-current="page">{current}</span>
    </nav>
  );
}

function EventDetailsContent({
  event,
  initialAttendingIds,
  initialSavedIds,
}) {
  const [attendingIds, setAttendingIds] = useState(initialAttendingIds);
  const [attendingPending, setAttendingPending] = useState(false);
  const [attendingMessage, setAttendingMessage] = useState("");
  const [savedIds, setSavedIds] = useState(initialSavedIds);
  const [savedPending, setSavedPending] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");

  const isAttending = attendingIds.includes(event.id);
  const isSaved = savedIds.includes(event.id);
  const isFree = event.price === 0;

  const highlights = Array.isArray(event.highlights)
    ? event.highlights.filter(
        (highlight) => typeof highlight === "string" && highlight.trim()
      )
    : [];
  const schedule = Array.isArray(event.schedule)
    ? event.schedule.filter((item) => item && typeof item === "object")
    : [];

  const categoryAndBadge = [event.category, event.badge]
    .filter(Boolean)
    .join(" · ")
    .toUpperCase();
  const dateDetails = [event.weekday, event.timeRange]
    .filter(Boolean)
    .join(" · ");
  const addressLine = event.address || event.city;
  const venueQuery = [event.venue, event.address].filter(Boolean).join(", ");
  const mapsUrl = venueQuery
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        venueQuery
      )}`
    : "";

  async function handleAttendingClick() {
    if (attendingPending) return;

    const nextAttending = !isAttending;
    setAttendingPending(true);
    setAttendingMessage("");

    try {
      const nextIds = await setAttending(event.id, nextAttending);
      setAttendingIds(nextIds);
      setAttendingMessage(
        nextAttending ? "You're attending this event" : "Removed from attending"
      );
    } catch (caughtError) {
      setAttendingMessage(
        caughtError instanceof Error && caughtError.message.trim()
          ? `Could not update attendance: ${caughtError.message}`
          : "Could not update attendance. Please try again."
      );
    } finally {
      setAttendingPending(false);
    }
  }

  async function handleSaveClick() {
    if (savedPending) return;

    const nextSaved = !isSaved;
    setSavedPending(true);
    setSavedMessage("");

    try {
      const nextIds = await setSaved(event.id, nextSaved);
      setSavedIds(nextIds);
      setSavedMessage(
        nextSaved ? "Saved to your events" : "Removed from saved events"
      );
    } catch (caughtError) {
      setSavedMessage(
        caughtError instanceof Error && caughtError.message.trim()
          ? `Could not update saved events: ${caughtError.message}`
          : "Could not update saved events. Please try again."
      );
    } finally {
      setSavedPending(false);
    }
  }

  return (
    <>
      <Breadcrumbs current={event.title} />

      {event.image && (
        <>
          <div className="details-hero">
            <img src={event.image} alt={event.imageAlt} />
            <button
              className={isSaved ? "save saved" : "save"}
              type="button"
              onClick={handleSaveClick}
              disabled={savedPending}
              aria-busy={savedPending}
              aria-pressed={isSaved}
              aria-label={isSaved ? "Remove from saved" : "Save event"}
              aria-describedby="save-status"
              style={
                savedPending ? { opacity: 0.7, cursor: "wait" } : undefined
              }
            >
              <HeartIcon filled={isSaved} />
            </button>
          </div>
          <p
            id="save-status"
            className="ed-note"
            role="status"
            aria-live="polite"
            style={{ margin: "8px 0 0" }}
          >
            {savedMessage}
          </p>
        </>
      )}

      <div className="details-grid">
        <article className="details-content">
          {categoryAndBadge && (
            <span className="pill">{categoryAndBadge}</span>
          )}
          <h1>{event.title}</h1>
          {event.summary && <p className="lead">{event.summary}</p>}

          <div className="meta-row">
            <div>
              <CalendarIcon />
              <span>
                <b>
                  <time dateTime={event.dateTime || undefined}>{event.date}</time>
                </b>
                {dateDetails && <small>{dateDetails}</small>}
              </span>
            </div>
            <div>
              <PinIcon />
              <span>
                <b>{event.venue}</b>
                {event.city && <small>{event.city}</small>}
              </span>
            </div>
            <div>
              <TicketIcon />
              <span>
                <b>{isFree ? "Free entry" : `From ${event.priceLabel}`}</b>
                <small>
                  {isFree ? "No ticket required" : "Standard admission"}
                </small>
              </span>
            </div>
          </div>

          <hr />

          {event.about && (
            <>
              <h2>About this event</h2>
              <p>{event.about}</p>
            </>
          )}

          {highlights.length > 0 && (
            <>
              <h2>What to expect</h2>
              <ul className="event-expectations">
                {highlights.map((highlight, index) => (
                  <li key={`${index}-${highlight}`}>
                    <CheckIcon />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {schedule.length > 0 && (
            <>
              <h2>Event schedule</h2>
              <ol className="ed-agenda">
                {schedule.map((item, index) => (
                  <li key={`${item.dateTime ?? item.time ?? "slot"}-${index}`}>
                    <time dateTime={item.dateTime}>{item.time}</time>
                    <span>{item.label}</span>
                  </li>
                ))}
              </ol>
            </>
          )}

          {event.timeZone && (
            <p className="ed-note">Times shown in {event.timeZone}.</p>
          )}
          <Link
            className="btn outline"
            to="/explore"
            style={{ marginTop: "16px" }}
          >
            Back to Explore
          </Link>
        </article>

        <aside className="booking" aria-labelledby="booking-heading">
          <h2 id="booking-heading">Make it part of your plan</h2>
          <div className="price">
            <span>{isFree ? "Entry" : "Standard admission"}</span>
            <b>{event.priceLabel}</b>
            <small>
              {isFree ? "Free to attend" : "Sample ticket price · per person"}
            </small>
          </div>
          <p>Add {event.title} to your weekend itinerary.</p>
          <Link
            className="btn primary"
            to={`/itinerary/new?eventId=${encodeURIComponent(event.id)}`}
          >
            Save to itinerary
          </Link>
          <button
            className={isAttending ? "btn primary" : "btn outline"}
            type="button"
            onClick={handleAttendingClick}
            disabled={attendingPending}
            aria-busy={attendingPending}
            aria-pressed={isAttending}
            aria-describedby="attend-status"
            style={
              attendingPending ? { opacity: 0.7, cursor: "wait" } : undefined
            }
          >
            {attendingPending
              ? "Updating..."
              : isAttending
                ? "Attending"
                : "Mark as attending"}
          </button>
          <p
            id="attend-status"
            className="ed-note"
            role="status"
            aria-live="polite"
          >
            {attendingMessage}
          </p>

          <section className="ed-venue" aria-labelledby="venue-heading">
            <h3 id="venue-heading">Venue</h3>
            <p>
              <strong>{event.venue}</strong>
              {addressLine && (
                <>
                  <br />
                  {addressLine}
                </>
              )}
            </p>
            {mapsUrl && (
              <a
                className="btn outline"
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink size={16} aria-hidden="true" />
                Open in Maps
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}

export default function EventDetailsPage() {
  const { id } = useParams();
  const { data, loading, error, retry } = useFetch(async () => {
    const [event, attendingIds, savedIds] = await Promise.all([
      getEventById(id),
      getAttendingIds(),
      getSavedIds(),
    ]);
    return { event, attendingIds, savedIds };
  }, [id]);

  const event = data?.event ?? null;

  return (
    <div className="details-page ed-page" aria-busy={loading}>
      {loading && (
        <>
          <Breadcrumbs current="Event details" />
          <div className="panel itinerary-state-card" role="status">
            <div className="empty-state-icon" aria-hidden="true">
              <LoaderCircle
                className="itinerary-spinner"
                size={26}
                aria-hidden="true"
              />
            </div>
            <h2>Loading event details...</h2>
            <p>Fetching the latest information for this event.</p>
          </div>
        </>
      )}

      {!loading && error && (
        <>
          <Breadcrumbs current="Event details" />
          <div className="itinerary-error-banner" role="alert">
            <AlertCircle size={20} aria-hidden="true" />
            <div>
              <strong>Could not load event details.</strong>
              <div>{error}</div>
            </div>
            <button
              className="btn outline"
              type="button"
              onClick={retry}
              style={{ marginLeft: "auto", flexShrink: 0 }}
            >
              Retry
            </button>
          </div>
        </>
      )}

      {!loading && !error && !event && (
        <>
          <Breadcrumbs current="Event not found" />
          <div className="panel itinerary-state-card">
            <div className="empty-state-icon" aria-hidden="true">
              <AlertCircle size={26} aria-hidden="true" />
            </div>
            <h2>Event not found</h2>
            <p>
              We couldn&apos;t find an event with this link. Check the address
              or head back to Explore to browse other events.
            </p>
            <Link className="btn primary" to="/explore">
              Back to Explore
            </Link>
          </div>
        </>
      )}

      {!loading && !error && event && (
        <EventDetailsContent
          event={event}
          initialAttendingIds={data.attendingIds ?? []}
          initialSavedIds={data.savedIds ?? []}
        />
      )}
    </div>
  );
}
