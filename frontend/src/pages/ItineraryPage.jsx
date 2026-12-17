import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  CalendarDays,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { eventsById } from "../data/gatherData";
import {
  buildConflictMap,
  deleteItineraryItem,
  fetchItinerary,
  formatDayHeader,
  formatTime12h,
  formatTimeRange,
  isValidDateString,
  timeToMinutes,
} from "../data/storage";
import Button from "../components/Button";
import ConfirmDialog from "../components/ConfirmDialog";
import Toast from "../components/Toast";

export default function ItineraryPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(() => location.state?.toast || null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);

  const handleCloseToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      setIsLoading(true);
      setError("");
      try {
        const data = await fetchItinerary();
        if (!active) return;
        setItems(data);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your itinerary. Please try again."
        );
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [reloadCount]);

  useEffect(() => {
    if (location.state?.toast) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  const groupedDays = useMemo(() => {
    const groups = new Map();
    for (const item of items) {
      const dateKey = item.date || "unscheduled";
      if (!groups.has(dateKey)) {
        groups.set(dateKey, []);
      }
      groups.get(dateKey).push(item);
    }

    return Array.from(groups.entries())
      .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
      .map(([date, dayItems]) => {
        const sortedItems = [...dayItems].sort((a, b) => {
          const startDiff =
            timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
          if (!Number.isNaN(startDiff) && startDiff !== 0) {
            return startDiff;
          }
          return timeToMinutes(a.endTime) - timeToMinutes(b.endTime);
        });
        const header = formatDayHeader(date);
        return {
          id: `day-${date}`,
          date,
          kicker: header.kicker,
          title: header.title,
          shortDate: header.shortDate,
          items: sortedItems,
        };
      });
  }, [items]);

  const conflictMap = useMemo(() => buildConflictMap(items), [items]);

  const conflictingEventCount = useMemo(
    () =>
      items.filter((item) => (conflictMap[item.id] || []).length > 0).length,
    [items, conflictMap]
  );

  const summary = useMemo(() => {
    const totalEvents = items.length;
    const totalDays = groupedDays.length;
    const totalPrice = items.reduce((sum, item) => {
      const event = eventsById[item.eventId];
      return sum + (event && typeof event.price === "number" ? event.price : 0);
    }, 0);

    let dateRange = "No dates scheduled";
    if (groupedDays.length === 1) {
      dateRange = groupedDays[0].shortDate || groupedDays[0].title;
    } else if (groupedDays.length > 1) {
      const first = groupedDays[0].shortDate || groupedDays[0].title;
      const last =
        groupedDays[groupedDays.length - 1].shortDate ||
        groupedDays[groupedDays.length - 1].title;
      dateRange = `${first} – ${last}`;
    }

    return {
      totalEvents,
      totalDays,
      estimated: `$${totalPrice}`,
      dateRange,
    };
  }, [items, groupedDays]);

  async function handleConfirmDelete() {
    if (!itemToDelete || isDeleting) return;
    setIsDeleting(true);
    setError("");

    try {
      await deleteItineraryItem(itemToDelete.id);
      setItems((prev) =>
        prev.filter((item) => String(item.id) !== String(itemToDelete.id))
      );
      setItemToDelete(null);
      setToast({
        type: "success",
        message: "Event removed from your itinerary.",
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to delete this itinerary event.";
      setItemToDelete(null);
      setError(message);
      setToast({ type: "error", message });
    } finally {
      setIsDeleting(false);
    }
  }

  const eventPendingDelete = itemToDelete
    ? eventsById[itemToDelete.eventId]
    : null;

  return (
    <div className="app-main itinerary-page">
      <Toast toast={toast} onClose={handleCloseToast} />

      <div className="page-title-row">
        <div>
          <span className="kicker">YOUR PLAN</span>
          <h1>My itinerary</h1>
          <p>Make every moment count.</p>
        </div>
        <div>
          <span className="date-range">
            <CalendarDays size={16} className="icon" aria-hidden="true" />
            {summary.dateRange}
          </span>
          <Link className="btn primary" to="/itinerary/new">
            <Plus size={18} className="icon" aria-hidden="true" />
            Add event
          </Link>
        </div>
      </div>

      <section className="trip-summary panel" aria-label="Trip summary">
        <div>
          <b>Personal itinerary</b>
          <span>
            {summary.totalEvents}{" "}
            {summary.totalEvents === 1 ? "event" : "events"} planned
          </span>
        </div>
        <div>
          <strong>{summary.totalDays}</strong>
          <span>{summary.totalDays === 1 ? "day" : "days"}</span>
        </div>
        <div>
          <strong>{summary.totalEvents}</strong>
          <span>{summary.totalEvents === 1 ? "event" : "events"}</span>
        </div>
        <div>
          <strong>{summary.estimated}</strong>
          <span>estimated</span>
        </div>
        <div className="faces" aria-hidden="true">
          <i>SJ</i>
        </div>
      </section>

      {error && items.length > 0 && (
        <div className="itinerary-error-banner" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <span>{error}</span>
          <button
            type="button"
            className="itinerary-error-dismiss"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      {!isLoading && items.length > 0 && conflictingEventCount > 0 && (
        <div className="itinerary-conflict-banner" role="status">
          <AlertTriangle size={18} aria-hidden="true" />
          <div>
            <strong>Schedule conflict detected</strong>
            <p>
              {conflictingEventCount}{" "}
              {conflictingEventCount === 1 ? "event has" : "events have"}{" "}
              overlapping times. Review the highlighted cards below or edit
              their times.
            </p>
          </div>
        </div>
      )}

      {isLoading ? (
        <section className="panel itinerary-state-card" role="status">
          <Loader2
            size={28}
            className="itinerary-spinner"
            aria-hidden="true"
          />
          <h2>Loading your itinerary...</h2>
          <p>Fetching your scheduled events.</p>
        </section>
      ) : error && items.length === 0 ? (
        <section className="panel itinerary-state-card" role="alert">
          <AlertCircle
            size={28}
            className="state-icon-error"
            aria-hidden="true"
          />
          <h2>Unable to load itinerary</h2>
          <p>{error}</p>
          <Button
            type="button"
            onClick={() => setReloadCount((count) => count + 1)}
          >
            Try again
          </Button>
        </section>
      ) : items.length === 0 ? (
        <section className="panel itinerary-state-card">
          <div className="empty-state-icon" aria-hidden="true">
            <CalendarDays size={28} />
          </div>
          <h2>Your itinerary is empty</h2>
          <p>
            Start building your schedule by adding an event with your preferred
            date and time.
          </p>
          <Link className="btn primary" to="/itinerary/new">
            <Plus size={18} className="icon" aria-hidden="true" />
            Add your first event
          </Link>
        </section>
      ) : (
        <div className="days">
          {groupedDays.map((day) => (
            <section
              className="day panel"
              key={day.id}
              aria-labelledby={`${day.id}-heading`}
            >
              <div className="day-head">
                <div>
                  <span className="kicker">{day.kicker}</span>
                  <h2 id={`${day.id}-heading`}>{day.title}</h2>
                </div>
                <div className="day-head-actions">
                  <span className="badge">
                    {day.items.length}{" "}
                    {day.items.length === 1 ? "event" : "events"}
                  </span>
                  <Link
                    className="day-add-link"
                    to={
                      isValidDateString(day.date)
                        ? `/itinerary/new?date=${encodeURIComponent(day.date)}`
                        : "/itinerary/new"
                    }
                    aria-label={`Add event on ${day.title}`}
                  >
                    <Plus size={14} aria-hidden="true" />
                    Add
                  </Link>
                </div>
              </div>

              {day.items.map((item) => {
                const event = eventsById[item.eventId];
                const title = event ? event.title : "Scheduled Event";
                const category = event ? event.category : "Event";
                const locationText = event
                  ? `${event.venue}, ${event.city}`
                  : "Venue unavailable";
                const timeRangeText = formatTimeRange(
                  item.startTime,
                  item.endTime
                );
                const detailParts = [locationText, timeRangeText, item.timeZone]
                  .filter(Boolean)
                  .join(" · ");
                const itemConflicts = conflictMap[item.id] || [];

                return (
                  <div className="timeline-event" key={item.id}>
                    <div className="time">{formatTime12h(item.startTime)}</div>
                    <span className="timeline-dot" aria-hidden="true" />
                    <div
                      className={`schedule-card${
                        itemConflicts.length > 0 ? " has-conflict" : ""
                      }`}
                    >
                      {event?.image ? (
                        <img
                          src={event.image}
                          alt={title}
                          width="40"
                          height="40"
                          loading="lazy"
                        />
                      ) : (
                        <div className="schedule-icon" aria-hidden="true">
                          <CalendarDays size={18} />
                        </div>
                      )}
                      <div>
                        <span className="badge">{category}</span>
                        <h3>
                          <Link className="event-link" to="/event-details">
                            {title}
                          </Link>
                        </h3>
                        <p>{detailParts}</p>
                        {item.notes && (
                          <p className="itinerary-notes">{item.notes}</p>
                        )}
                      </div>
                      <div className="itinerary-actions">
                        <Link
                          className="icon-btn edit-btn"
                          to={`/itinerary/edit/${item.id}`}
                          aria-label={`Edit ${title}`}
                          title="Edit event"
                        >
                          <Pencil size={16} aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          className="icon-btn delete-btn"
                          onClick={() => setItemToDelete(item)}
                          aria-label={`Delete ${title}`}
                          title="Delete event"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {itemConflicts.length > 0 && (
                      <div className="warning" role="status">
                        <AlertTriangle size={14} aria-hidden="true" />
                        <span>
                          Time conflict with{" "}
                          {itemConflicts
                            .map((conflict) => {
                              const conflictEvent = eventsById[conflict.eventId];
                              const conflictTitle = conflictEvent
                                ? conflictEvent.title
                                : "another event";
                              return `${conflictTitle} (${formatTimeRange(
                                conflict.startTime,
                                conflict.endTime
                              )})`;
                            })
                            .join(", ")}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(itemToDelete)}
        title="Remove from itinerary?"
        message={
          eventPendingDelete
            ? `Are you sure you want to remove "${eventPendingDelete.title}" on ${formatDayHeader(itemToDelete?.date).title} from your itinerary?`
            : "Are you sure you want to remove this event from your itinerary?"
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) {
            setItemToDelete(null);
          }
        }}
      />
    </div>
  );
}
