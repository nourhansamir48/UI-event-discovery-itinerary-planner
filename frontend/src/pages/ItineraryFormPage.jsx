import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { events, eventsById } from "../data/gatherData";
import { getItinerary, saveItinerary } from "../data/storage";
import Button from "../components/Button";
const emptyForm = {
  eventId: "",
  date: "2027-06-10",
  startTime: "16:00",
  endTime: "23:00",
  timeZone: "Central European Time",
  notes: "",
};

function Field({ label, error, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <small className="input-error">{error}</small>}
    </label>
  );
}
function ItineraryFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const itemToEdit = id ? getItinerary().find((i) => i.id === id) : null;
  const [form, setForm] = useState(itemToEdit || emptyForm);
  const [errors, setErrors] = useState({});
  useEffect(() => {
    if (id && !itemToEdit) navigate("/itinerary");
  }, [id, itemToEdit, navigate]);
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  }
  function handleSubmit(e) {
    e.preventDefault();
    const newErrors = {};
    if (form.eventId === "") newErrors.eventId = "Please select an event.";
    if (form.date === "") newErrors.date = "Please choose a date.";
    if (form.startTime === "")
      newErrors.startTime = "Please choose a start time.";
    if (form.endTime === "") newErrors.endTime = "Please choose an end time.";
    else if (form.endTime <= form.startTime)
      newErrors.endTime = "End time must be after the start time.";
    if (Object.keys(newErrors).length > 0) return setErrors(newErrors);
    const items = getItinerary();
    if (id) saveItinerary(items.map((i) => (i.id === id ? form : i)));
    else saveItinerary([...items, { ...form, id: String(Date.now()) }]);
    navigate("/itinerary");
  }
  const selectedEvent = eventsById[form.eventId];
  return (
    <div className="form-page">
      <div className="form-breadcrumb">
        <Link to="/itinerary">My Itinerary</Link> <span>/</span>{" "}
        {id ? "Edit event" : "Add event"}
      </div>
      <form className="form-card" onSubmit={handleSubmit} noValidate>
        <div className="form-intro">
          <div>
            <h1>{id ? "Edit itinerary event" : "Add event to itinerary"}</h1>
            <p>Build your schedule and make every moment count.</p>
          </div>
        </div>
        <div className="form-section">
          <div>
            <b>Event details</b>
            <p>Select the event you’d like to add.</p>
          </div>
          <div className="form-fields">
            <Field label="Event" error={errors.eventId}>
              <select
                name="eventId"
                value={form.eventId}
                onChange={handleChange}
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
              {selectedEvent && <img src={selectedEvent.image} alt="" />}
              <div>
                <b>
                  {selectedEvent
                    ? selectedEvent.title
                    : "Choose an event above"}
                </b>
                <span>
                  {selectedEvent
                    ? `${selectedEvent.venue}, ${selectedEvent.city}`
                    : "Your selection will be added to this itinerary."}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="form-section">
          <div>
            <b>Date & time</b>
            <p>Choose when it fits your plan.</p>
          </div>
          <div className="form-fields two-fields">
            <Field label="Date" error={errors.date}>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                aria-invalid={Boolean(errors.date)}
              />
            </Field>
            <Field label="Start time" error={errors.startTime}>
              <input
                type="time"
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
                aria-invalid={Boolean(errors.startTime)}
              />
            </Field>
            <Field label="End time" error={errors.endTime}>
              <input
                type="time"
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
                aria-invalid={Boolean(errors.endTime)}
              />
            </Field>
            <Field label="Time zone">
              <select
                name="timeZone"
                value={form.timeZone}
                onChange={handleChange}
              >
                <option>Central European Time</option>
                <option>Greenwich Mean Time</option>
                <option>Eastern Time</option>
              </select>
            </Field>
          </div>
        </div>
        <div className="form-section">
          <div>
            <b>Notes</b>
            <p>Add anything you want to remember.</p>
          </div>
          <div className="form-fields">
            <Field label="Notes (optional)">
              <textarea
                name="notes"
                placeholder="Meet Anna at the north entrance..."
                value={form.notes}
                onChange={handleChange}
              />
            </Field>
          </div>
        </div>
        <div className="form-actions">
          <Link className="btn outline" to="/itinerary">
            Cancel
          </Link>
          <Button type="submit">
            {id ? "Save changes" : "Save to itinerary"}
          </Button>
        </div>
      </form>
    </div>
  );
}
export default ItineraryFormPage;
