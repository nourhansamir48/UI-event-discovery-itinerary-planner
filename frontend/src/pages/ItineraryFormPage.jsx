import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  CalendarDays,
  Check,
  Keyboard,
  Loader2,
} from "lucide-react";
import { events, eventsById } from "../data/gatherData";
import {
  createItineraryItem,
  fetchItinerary,
  findConflictsForItem,
  formatTimeRange,
  getTodayDateString,
  isValidDateString,
  startOptimisticOperation,
  timeToMinutes,
  toggleStoredTheme,
  updateItineraryItem,
} from "../data/storage";
import Button from "../components/Button";
import KeyboardShortcutsModal from "../components/KeyboardShortcutsModal";
import Toast from "../components/Toast";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const MAX_NOTES_LENGTH = 500;

const FORM_SHORTCUTS = [
  { keys: ["Ctrl / Cmd", "Enter"], description: "Save itinerary event" },
  { keys: ["Esc"], description: "Cancel and return to itinerary" },
  { keys: ["T"], description: "Toggle Light / Dark mode" },
  { keys: ["?"], description: "Show keyboard shortcuts" },
];

const emptyForm = {
  eventId: "",
  date: "",
  startTime: "",
  endTime: "",
  timeZone: "Central European Time",
  notes: "",
};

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

function Field({ label, required = false, error, children }) {
  return (
    <label className="field">
      <span>
        {label}
        {required && (
          <span className="required-star" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </span>
      {children}
      {error && (
        <small className="input-error" role="alert">
          {error}
        </small>
      )}
    </label>
  );
}

function validateForm(values, originalDate = null) {
  const newErrors = {};

  if (!values.eventId || !eventsById[values.eventId]) {
    newErrors.eventId = "Please select an event.";
  }

  if (!values.date) {
    newErrors.date = "Please choose a date.";
  } else if (!isValidDateString(values.date)) {
    newErrors.date = "Please enter a valid date.";
  } else if (
    values.date < getTodayDateString() &&
    values.date !== originalDate
  ) {
    newErrors.date = "Date cannot be in the past.";
  }

  if (!values.startTime) {
    newErrors.startTime = "Please choose a start time.";
  } else if (!TIME_PATTERN.test(values.startTime)) {
    newErrors.startTime = "Please enter a valid start time.";
  }

  if (!values.endTime) {
    newErrors.endTime = "Please choose an end time.";
  } else if (!TIME_PATTERN.test(values.endTime)) {
    newErrors.endTime = "Please enter a valid end time.";
  } else if (
    TIME_PATTERN.test(values.startTime) &&
    timeToMinutes(values.endTime) <= timeToMinutes(values.startTime)
  ) {
    newErrors.endTime = "End time must be after the start time.";
  }

  if (!values.timeZone) {
    newErrors.timeZone = "Please select a time zone.";
  }

  if (values.notes && values.notes.length > MAX_NOTES_LENGTH) {
    newErrors.notes = `Notes must be ${MAX_NOTES_LENGTH} characters or fewer.`;
  }

  return newErrors;
}

function ItineraryFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const formRef = useRef(null);
  const isEditMode = Boolean(id);

  const initialDateParam = searchParams.get("date");
  const initialDate =
    !isEditMode && isValidDateString(initialDateParam || "")
      ? initialDateParam
      : "";

  const [form, setForm] = useState({ ...emptyForm, date: initialDate });
  const [originalDate, setOriginalDate] = useState(null);
  const [existingItems, setExistingItems] = useState([]);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [toast, setToast] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);
  const [showShortcuts, setShowShortcuts] = useState(false);

  const handleCloseToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      setIsLoading(true);
      setLoadError("");
      setNotFound(false);
      setErrors({});
      setSubmitError("");

      try {
        const items = await fetchItinerary();
        if (!active) return;
        setExistingItems(items);

        if (isEditMode) {
          const itemToEdit = items.find(
            (item) => String(item.id) === String(id)
          );
          if (!itemToEdit) {
            setNotFound(true);
          } else {
            setForm({
              eventId: itemToEdit.eventId || "",
              date: itemToEdit.date || "",
              startTime: itemToEdit.startTime || "",
              endTime: itemToEdit.endTime || "",
              timeZone: itemToEdit.timeZone || "Central European Time",
              notes: itemToEdit.notes || "",
            });
            setOriginalDate(itemToEdit.date || null);
          }
        } else {
          setForm({ ...emptyForm, date: initialDate });
          setOriginalDate(null);
        }
      } catch (error) {
        if (!active) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : "Unable to load itinerary data."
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
  }, [id, isEditMode, initialDate, reloadCount]);

  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        if (!isLoading && !loadError && !notFound && !showShortcuts) {
          event.preventDefault();
          formRef.current?.requestSubmit();
        }
        return;
      }

      if (event.key === "Escape") {
        if (showShortcuts) {
          event.preventDefault();
          setShowShortcuts(false);
          return;
        }
        if (!isEditableElement(event.target)) {
          event.preventDefault();
          navigate("/itinerary");
        }
        return;
      }

      if (isEditableElement(event.target)) {
        return;
      }

      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      if (event.key === "?" || (event.shiftKey && event.key === "/")) {
        event.preventDefault();
        setShowShortcuts((open) => !open);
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
  }, [isLoading, loadError, notFound, showShortcuts, navigate]);

  const conflicts = useMemo(() => {
    if (
      !isValidDateString(form.date) ||
      !TIME_PATTERN.test(form.startTime) ||
      !TIME_PATTERN.test(form.endTime) ||
      timeToMinutes(form.endTime) <= timeToMinutes(form.startTime)
    ) {
      return [];
    }
    return findConflictsForItem(existingItems, form, isEditMode ? id : null);
  }, [existingItems, form, id, isEditMode]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      const next = { ...prev, [name]: "" };
      if (name === "startTime" || name === "endTime") {
        next.endTime = "";
      }
      return next;
    });
    if (submitError) {
      setSubmitError("");
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validateForm(form, originalDate);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    const payload = {
      eventId: form.eventId,
      date: form.date,
      startTime: form.startTime,
      endTime: form.endTime,
      timeZone: form.timeZone,
      notes: form.notes.trim(),
    };

    const opId = `op-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const targetId = isEditMode ? id : `temp-${Date.now()}`;

    startOptimisticOperation(opId, () =>
      isEditMode
        ? updateItineraryItem(id, payload)
        : createItineraryItem(payload)
    );

    navigate("/itinerary", {
      state: {
        optimistic: {
          opId,
          type: isEditMode ? "update" : "create",
          targetId,
          payload,
          baseline: existingItems,
        },
      },
    });
  }

  const selectedEvent = eventsById[form.eventId];

  if (isLoading) {
    return (
      <div className="form-page">
        <div className="form-breadcrumb">
          <Link to="/itinerary">My Itinerary</Link> <span>/</span>{" "}
          {isEditMode ? "Edit event" : "Add event"}
        </div>
        <div className="form-card form-state-card" role="status">
          <Loader2
            size={28}
            className="itinerary-spinner"
            aria-hidden="true"
          />
          <p>Loading itinerary details...</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="form-page">
        <div className="form-breadcrumb">
          <Link to="/itinerary">My Itinerary</Link> <span>/</span>{" "}
          {isEditMode ? "Edit event" : "Add event"}
        </div>
        <div className="form-card form-state-card" role="alert">
          <AlertCircle size={28} className="state-icon-error" aria-hidden="true" />
          <h2>Unable to load itinerary</h2>
          <p>{loadError}</p>
          <div className="state-actions">
            <Link className="btn outline" to="/itinerary">
              Back to itinerary
            </Link>
            <Button
              type="button"
              onClick={() => setReloadCount((count) => count + 1)}
            >
              Try again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="form-page">
        <div className="form-breadcrumb">
          <Link to="/itinerary">My Itinerary</Link> <span>/</span> Edit event
        </div>
        <div className="form-card form-state-card">
          <AlertCircle size={28} className="state-icon-error" aria-hidden="true" />
          <h2>Itinerary event not found</h2>
          <p>
            The event you tried to edit may have been removed from your
            itinerary.
          </p>
          <div className="state-actions">
            <Link className="btn primary" to="/itinerary">
              Back to itinerary
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="form-page">
      <Toast toast={toast} onClose={handleCloseToast} />

      <div className="form-breadcrumb">
        <Link to="/itinerary">My Itinerary</Link> <span>/</span>{" "}
        {isEditMode ? "Edit event" : "Add event"}
      </div>

      <form
        ref={formRef}
        className="form-card"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="form-intro">
          <div className="form-icon" aria-hidden="true">
            <CalendarDays size={22} />
          </div>
          <div className="form-intro-copy">
            <h1>
              {isEditMode ? "Edit itinerary event" : "Add event to itinerary"}
            </h1>
            <p>Build your schedule and make every moment count.</p>
          </div>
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
        </div>

        {submitError && (
          <div className="form-alert form-alert-error" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="form-section">
          <div>
            <b>Event details</b>
            <p>Select the event you’d like to add.</p>
          </div>
          <div className="form-fields">
            <Field label="Event" required error={errors.eventId}>
              <select
                name="eventId"
                value={form.eventId}
                onChange={handleChange}
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.eventId)}
              >
                <option value="">Select an event</option>
                {events.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.title}
                  </option>
                ))}
              </select>
            </Field>
            <div className="selected-event">
              {selectedEvent ? (
                <img src={selectedEvent.image} alt={selectedEvent.title} />
              ) : (
                <div className="selected-event-placeholder" aria-hidden="true">
                  <CalendarDays size={18} />
                </div>
              )}
              <div>
                <b>
                  {selectedEvent
                    ? selectedEvent.title
                    : "Choose an event above"}
                </b>
                <span>
                  {selectedEvent
                    ? `${selectedEvent.venue}, ${selectedEvent.city} · ${selectedEvent.priceLabel}`
                    : "Your selection will be added to this itinerary."}
                </span>
              </div>
              {selectedEvent && (
                <Check size={18} className="icon" aria-hidden="true" />
              )}
            </div>
          </div>
        </div>

        <div className="form-section">
          <div>
            <b>Date &amp; time</b>
            <p>Choose when it fits your plan.</p>
          </div>
          <div className="form-fields">
            <div className="two-fields">
              <Field label="Date" required error={errors.date}>
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.date)}
                />
              </Field>
              <Field label="Start time" required error={errors.startTime}>
                <input
                  type="time"
                  name="startTime"
                  value={form.startTime}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.startTime)}
                />
              </Field>
              <Field label="End time" required error={errors.endTime}>
                <input
                  type="time"
                  name="endTime"
                  value={form.endTime}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.endTime)}
                />
              </Field>
              <Field label="Time zone" required error={errors.timeZone}>
                <select
                  name="timeZone"
                  value={form.timeZone}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.timeZone)}
                >
                  <option value="Central European Time">
                    Central European Time
                  </option>
                  <option value="Greenwich Mean Time">
                    Greenwich Mean Time
                  </option>
                  <option value="Eastern Time">Eastern Time</option>
                </select>
              </Field>
            </div>

            {conflicts.length > 0 && (
              <div className="form-conflict-warning" role="status">
                <AlertTriangle size={18} aria-hidden="true" />
                <div>
                  <strong>Time conflict warning</strong>
                  <p>
                    This time overlaps with{" "}
                    {conflicts
                      .map((conflict) => {
                        const conflictEvent = eventsById[conflict.eventId];
                        const title = conflictEvent
                          ? conflictEvent.title
                          : "another scheduled event";
                        return `${title} (${formatTimeRange(
                          conflict.startTime,
                          conflict.endTime
                        )})`;
                      })
                      .join(", ")}
                    . You can still save or adjust the times above.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="form-section">
          <div>
            <b>Notes</b>
            <p>Add anything you want to remember.</p>
          </div>
          <div className="form-fields">
            <Field label="Notes (optional)" error={errors.notes}>
              <textarea
                name="notes"
                placeholder="Meet Anna at the north entrance..."
                value={form.notes}
                onChange={handleChange}
                disabled={isSubmitting}
                maxLength={MAX_NOTES_LENGTH + 50}
                aria-invalid={Boolean(errors.notes)}
              />
            </Field>
          </div>
        </div>

        <div className="form-actions">
          <Link className="btn outline" to="/itinerary">
            Cancel
          </Link>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && (
              <Loader2
                size={16}
                className="itinerary-spinner"
                aria-hidden="true"
              />
            )}
            {isSubmitting
              ? isEditMode
                ? "Updating..."
                : "Saving..."
              : isEditMode
                ? "Save changes"
                : "Save to itinerary"}
          </Button>
        </div>
      </form>

      <KeyboardShortcutsModal
        isOpen={showShortcuts}
        onClose={() => setShowShortcuts(false)}
        shortcuts={FORM_SHORTCUTS}
      />
    </div>
  );
}

export default ItineraryFormPage;
