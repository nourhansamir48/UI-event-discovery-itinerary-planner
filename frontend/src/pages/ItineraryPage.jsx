import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CalendarDays,
  GripVertical,
  Keyboard,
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
  getItinerary,
  getPendingOperation,
  isValidDateString,
  reorderItineraryItems,
  timeToMinutes,
  toggleStoredTheme,
} from "../data/storage";
import Button from "../components/Button";
import ConfirmDialog from "../components/ConfirmDialog";
import KeyboardShortcutsModal from "../components/KeyboardShortcutsModal";
import Toast from "../components/Toast";

const ITINERARY_SHORTCUTS = [
  { keys: ["N"], description: "Add a new itinerary event" },
  { keys: ["T"], description: "Toggle Light / Dark mode" },
  { keys: ["?"], description: "Open or close keyboard shortcuts" },
  { keys: ["Esc"], description: "Close open dialog" },
];

function isEditableElement(target) {
  if (!target || typeof target.tagName !== "string") return false;
  const tag = target.tagName.toUpperCase();
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    Boolean(target.isContentEditable)
  );
}

function sortDayItems(dayItems) {
  return [...dayItems].sort((a, b) => {
    const hasOrderA = typeof a.order === "number" && Number.isFinite(a.order);
    const hasOrderB = typeof b.order === "number" && Number.isFinite(b.order);
    if (hasOrderA && !hasOrderB) return -1;
    if (!hasOrderA && hasOrderB) return 1;
    if (hasOrderA && hasOrderB && a.order !== b.order) {
      return a.order - b.order;
    }
    const startDiff = timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
    if (!Number.isNaN(startDiff) && startDiff !== 0) {
      return startDiff;
    }
    return timeToMinutes(a.endTime) - timeToMinutes(b.endTime);
  });
}

function applyOptimisticSpec(baseline, spec) {
  if (!spec) return baseline;
  if (spec.type === "create") {
    return [
      ...baseline,
      {
        ...spec.payload,
        id: spec.targetId,
        _optimistic: true,
      },
    ];
  }
  if (spec.type === "update") {
    return baseline.map((item) =>
      String(item.id) === String(spec.targetId)
        ? { ...item, ...spec.payload, _optimistic: true }
        : item
    );
  }
  return baseline;
}

function buildReorderedList({ items, draggedId, targetDayDate, targetIndex }) {
  const draggedItem = items.find(
    (item) => String(item.id) === String(draggedId)
  );
  if (!draggedItem) return null;

  const sourceDayDate = draggedItem.date || "unscheduled";
  const remaining = items.filter(
    (item) => String(item.id) !== String(draggedId)
  );

  const targetDaySorted = sortDayItems(
    remaining.filter(
      (item) => (item.date || "unscheduled") === targetDayDate
    )
  );

  const movedItem = {
    ...draggedItem,
    date:
      targetDayDate === "unscheduled" ? draggedItem.date : targetDayDate,
  };

  const insertAt =
    targetIndex === null || targetIndex === undefined
      ? targetDaySorted.length
      : Math.max(0, Math.min(targetIndex, targetDaySorted.length));

  targetDaySorted.splice(insertAt, 0, movedItem);

  const orderById = new Map();
  targetDaySorted.forEach((item, idx) => {
    orderById.set(String(item.id), { ...item, order: idx });
  });

  if (sourceDayDate !== targetDayDate) {
    const sourceDaySorted = sortDayItems(
      remaining.filter(
        (item) => (item.date || "unscheduled") === sourceDayDate
      )
    );
    sourceDaySorted.forEach((item, idx) => {
      orderById.set(String(item.id), { ...item, order: idx });
    });
  }

  return remaining
    .concat(movedItem)
    .map((item) => orderById.get(String(item.id)) || item);
}

export default function ItineraryPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [initialOptimistic] = useState(
    () => location.state?.optimistic || null
  );
  const [optimisticBaseline] = useState(() =>
    initialOptimistic ? getItinerary() : []
  );

  const [items, setItems] = useState(() =>
    initialOptimistic
      ? applyOptimisticSpec(optimisticBaseline, initialOptimistic)
      : []
  );
  const [isLoading, setIsLoading] = useState(() => !initialOptimistic);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(() => location.state?.toast || null);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverTarget, setDragOverTarget] = useState(null);

  const handleCloseToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (location.state?.toast || location.state?.optimistic) {
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, location.pathname, navigate]);

  useEffect(() => {
    let active = true;

    async function resolveInitialLoad() {
      if (initialOptimistic && reloadCount === 0) {
        const pending = getPendingOperation(initialOptimistic.opId);
        if (pending) {
          try {
            const savedItem = await pending;
            if (!active) return;
            setItems((prev) =>
              prev.map((item) =>
                String(item.id) === String(initialOptimistic.targetId)
                  ? savedItem
                  : item
              )
            );
            setToast({
              type: "success",
              message:
                initialOptimistic.type === "update"
                  ? "Itinerary event updated successfully."
                  : "Event added to your itinerary.",
            });
          } catch (err) {
            if (!active) return;
            const message =
              err instanceof Error
                ? err.message
                : "Unable to save your itinerary changes.";
            setItems(optimisticBaseline);
            setError(message);
            setToast({ type: "error", message });
          }
          return;
        }
      }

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

    resolveInitialLoad();
    return () => {
      active = false;
    };
  }, [initialOptimistic, optimisticBaseline, reloadCount]);

  useEffect(() => {
    function handleKeyDown(event) {
      if (isEditableElement(event.target)) {
        return;
      }

      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      if (event.key === "Escape" && showShortcuts) {
        event.preventDefault();
        setShowShortcuts(false);
        return;
      }

      if (itemToDelete) {
        return;
      }

      if (event.key === "?" || (event.shiftKey && event.key === "/")) {
        event.preventDefault();
        setShowShortcuts((open) => !open);
        return;
      }

      if (showShortcuts) {
        return;
      }

      if (event.key.toLowerCase() === "n") {
        event.preventDefault();
        navigate("/itinerary/new");
        return;
      }

      if (event.key.toLowerCase() === "t") {
        event.preventDefault();
        const nextTheme = toggleStoredTheme();
        setToast({
          type: "info",
          message:
            nextTheme === "dark"
              ? "Switched to Dark mode."
              : "Switched to Light mode.",
        });
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [itemToDelete, showShortcuts, navigate]);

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
        const sortedItems = sortDayItems(dayItems);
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
    if (!itemToDelete) return;
    const target = itemToDelete;
    const previousItems = items;

    setItemToDelete(null);
    setError("");
    setItems((prev) =>
      prev.filter((item) => String(item.id) !== String(target.id))
    );

    try {
      await deleteItineraryItem(target.id);
      setToast({
        type: "success",
        message: "Event removed from your itinerary.",
      });
    } catch (err) {
      setItems(previousItems);
      const message =
        err instanceof Error
          ? err.message
          : "Could not remove event. Your itinerary was restored.";
      setError(message);
      setToast({ type: "error", message });
    }
  }

  async function applyOptimisticReorder(nextItems, successMessage) {
    if (!nextItems) return;
    const previousItems = items;
    setError("");
    setItems(nextItems);

    try {
      await reorderItineraryItems(nextItems);
      setToast({
        type: "success",
        message: successMessage || "Itinerary order updated.",
      });
    } catch (err) {
      setItems(previousItems);
      const message =
        err instanceof Error
          ? err.message
          : "Unable to save new order. Previous order restored.";
      setError(message);
      setToast({ type: "error", message });
    }
  }

  function handleMoveWithinDay(dayDate, currentIndex, delta) {
    const dayGroup = groupedDays.find((day) => day.date === dayDate);
    if (!dayGroup) return;
    const nextIndex = currentIndex + delta;
    if (nextIndex < 0 || nextIndex >= dayGroup.items.length) return;
    const moved = dayGroup.items[currentIndex];
    const nextItems = buildReorderedList({
      items,
      draggedId: moved.id,
      targetDayDate: dayDate,
      targetIndex: nextIndex,
    });
    applyOptimisticReorder(nextItems, "Itinerary order updated.");
  }

  function handleDragStart(event, itemId) {
    setDraggedId(String(itemId));
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", String(itemId));
    }
  }

  function handleDragEnd() {
    setDraggedId(null);
    setDragOverTarget(null);
  }

  function handleCardDragOver(event, itemId) {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = "move";
    }
    if (
      dragOverTarget?.type !== "card" ||
      String(dragOverTarget.id) !== String(itemId)
    ) {
      setDragOverTarget({ type: "card", id: String(itemId) });
    }
  }

  function handleCardDrop(event, targetItem, targetDayDate, targetIndex) {
    event.preventDefault();
    event.stopPropagation();
    const sourceId =
      draggedId || event.dataTransfer?.getData("text/plain") || "";
    setDraggedId(null);
    setDragOverTarget(null);

    if (!sourceId || String(sourceId) === String(targetItem.id)) {
      return;
    }

    const nextItems = buildReorderedList({
      items,
      draggedId: sourceId,
      targetDayDate,
      targetIndex,
    });
    const sourceItem = items.find(
      (item) => String(item.id) === String(sourceId)
    );
    const movedDays =
      sourceItem && (sourceItem.date || "unscheduled") !== targetDayDate;
    applyOptimisticReorder(
      nextItems,
      movedDays ? "Event moved to another day." : "Itinerary order updated."
    );
  }

  function handleDayDragOver(event, dayDate) {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = "move";
    }
    if (
      dragOverTarget?.type !== "day" ||
      dragOverTarget.date !== dayDate
    ) {
      setDragOverTarget({ type: "day", date: dayDate });
    }
  }

  function handleDayDrop(event, dayDate) {
    event.preventDefault();
    const sourceId =
      draggedId || event.dataTransfer?.getData("text/plain") || "";
    setDraggedId(null);
    setDragOverTarget(null);

    if (!sourceId) return;
    const nextItems = buildReorderedList({
      items,
      draggedId: sourceId,
      targetDayDate: dayDate,
      targetIndex: null,
    });
    applyOptimisticReorder(nextItems, "Itinerary order updated.");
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
        <div className="itinerary-header-controls">
          <span className="date-range">
            <CalendarDays size={16} className="icon" aria-hidden="true" />
            {summary.dateRange}
          </span>
          <button
            type="button"
            className="shortcuts-btn"
            onClick={() => setShowShortcuts(true)}
            aria-label="Show keyboard shortcuts"
          >
            <Keyboard size={16} aria-hidden="true" />
            <span>Shortcuts</span>
            <kbd>?</kbd>
          </button>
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
          {items.length > 1 && (
            <p className="itinerary-reorder-hint">
              Tip: Drag cards to reorder or move between days, or use the arrow
              buttons. Press <kbd>?</kbd> for keyboard shortcuts.
            </p>
          )}

          {groupedDays.map((day) => {
            const isDayDragOver =
              dragOverTarget?.type === "day" &&
              dragOverTarget.date === day.date;

            return (
              <section
                className={`day panel${isDayDragOver ? " is-drag-over" : ""}`}
                key={day.id}
                aria-labelledby={`${day.id}-heading`}
                onDragOver={(event) => handleDayDragOver(event, day.date)}
                onDrop={(event) => handleDayDrop(event, day.date)}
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

                {day.items.map((item, index) => {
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
                  const detailParts = [
                    locationText,
                    timeRangeText,
                    item.timeZone,
                  ]
                    .filter(Boolean)
                    .join(" · ");
                  const itemConflicts = conflictMap[item.id] || [];
                  const isDragging = String(draggedId) === String(item.id);
                  const isDragOver =
                    dragOverTarget?.type === "card" &&
                    String(dragOverTarget.id) === String(item.id) &&
                    !isDragging;

                  return (
                    <div className="timeline-event" key={item.id}>
                      <div className="time">
                        {formatTime12h(item.startTime)}
                      </div>
                      <span className="timeline-dot" aria-hidden="true" />
                      <div
                        className={`schedule-card${
                          itemConflicts.length > 0 ? " has-conflict" : ""
                        }${isDragging ? " is-dragging" : ""}${
                          isDragOver ? " is-drag-over" : ""
                        }`}
                        draggable={!item._optimistic}
                        onDragStart={(e) => handleDragStart(e, item.id)}
                        onDragEnd={handleDragEnd}
                        onDragOver={(e) => handleCardDragOver(e, item.id)}
                        onDrop={(e) =>
                          handleCardDrop(e, item, day.date, index)
                        }
                      >
                        <div className="schedule-card-lead">
                          <span
                            className="drag-handle"
                            title="Drag to reorder"
                            aria-hidden="true"
                          >
                            <GripVertical size={16} />
                          </span>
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
                        </div>
                        <div className="schedule-card-body">
                          <div className="schedule-card-badges">
                            <span className="badge">{category}</span>
                            {item._optimistic && (
                              <span className="optimistic-pill">Saving...</span>
                            )}
                          </div>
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
                          {day.items.length > 1 && (
                            <>
                              <button
                                type="button"
                                className="icon-btn reorder-btn"
                                disabled={index === 0 || Boolean(item._optimistic)}
                                onClick={() =>
                                  handleMoveWithinDay(day.date, index, -1)
                                }
                                aria-label={`Move ${title} up`}
                                title="Move up"
                              >
                                <ArrowUp size={15} aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                className="icon-btn reorder-btn"
                                disabled={
                                  index === day.items.length - 1 ||
                                  Boolean(item._optimistic)
                                }
                                onClick={() =>
                                  handleMoveWithinDay(day.date, index, 1)
                                }
                                aria-label={`Move ${title} down`}
                                title="Move down"
                              >
                                <ArrowDown size={15} aria-hidden="true" />
                              </button>
                            </>
                          )}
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
                            disabled={Boolean(item._optimistic)}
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
                                const conflictEvent =
                                  eventsById[conflict.eventId];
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
            );
          })}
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
        onConfirm={handleConfirmDelete}
        onCancel={() => setItemToDelete(null)}
      />

      <KeyboardShortcutsModal
        isOpen={showShortcuts}
        onClose={() => setShowShortcuts(false)}
        shortcuts={ITINERARY_SHORTCUTS}
      />
    </div>
  );
}
