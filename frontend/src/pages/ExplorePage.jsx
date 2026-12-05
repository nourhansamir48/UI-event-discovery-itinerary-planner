import React from "react";
import { events } from "../data/gatherData";
import "../../styles.css";
import "./pages.css";

function PinIcon() {
  return (
    <svg
      className="icon"
      aria-hidden="true"
      focusable="false"
      width="14"
      height="14"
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

export default function ExplorePage({ eventList }) {
  const list = eventList ?? events;

  return (
    <main id="main-content" className="explore-page ed-page">
      <div className="explore-title ed-intro">
        <div>
          <span className="kicker">EXPLORE</span>
          <h1>Discover your next experience</h1>
          <p>Browse the moments worth gathering for.</p>
        </div>
      </div>

      <form
        className="ed-filter-panel"
        role="search"
        aria-label="Find events"
        aria-describedby="explore-filter-note"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="ed-filter-grid">
          <label className="ed-field ed-search" htmlFor="explore-keyword">
            Event or venue
            <input
              id="explore-keyword"
              name="keyword"
              type="search"
              placeholder="Enter an event name or venue"
            />
          </label>

          <label className="ed-field" htmlFor="explore-start-date">
            From date
            <input id="explore-start-date" name="start-date" type="date" />
          </label>

          <label className="ed-field" htmlFor="explore-end-date">
            To date
            <input id="explore-end-date" name="end-date" type="date" />
          </label>

          <label className="ed-field" htmlFor="explore-category">
            Category
            <select
              id="explore-category"
              name="category"
              defaultValue="all"
            >
              <option value="all">All categories</option>
              <option value="music">Music</option>
              <option value="food">Food</option>
              <option value="tech">Tech</option>
              <option value="arts">Arts</option>
              <option value="sports">Sports</option>
            </select>
          </label>

          <label className="ed-field" htmlFor="explore-price">
            Price
            <select id="explore-price" name="price" defaultValue="any">
              <option value="any">Any price</option>
              <option value="free">Free</option>
              <option value="paid">Paid</option>
            </select>
          </label>

          <label className="ed-field" htmlFor="explore-city">
            City
            <select id="explore-city" name="city" defaultValue="berlin">
              <option value="berlin">Berlin</option>
              <option value="all">All cities</option>
            </select>
          </label>
        </div>

        <div className="ed-filter-footer">
          <p id="explore-filter-note" className="ed-note">
            Showing sample events for Berlin, June 2027.
          </p>
          <button className="btn primary" type="button">
            Search events
          </button>
        </div>
      </form>

      <section aria-labelledby="explore-results-heading">
        <div className="results-head">
          <h2 id="explore-results-heading">All events</h2>
          <p className="ed-note">{list.length} sample events</p>
        </div>

        <div className="ed-grid">
          {list.map((event) => (
            <article className="event-card" key={event.id}>
              <div className="event-image">
                <img
                  src={event.image}
                  alt={event.imageAlt}
                  loading="lazy"
                />
                <span
                  className={
                    event.badgeTone === "green" ? "badge green" : "badge"
                  }
                >
                  {event.badge}
                </span>
              </div>

              <div className="event-info">
                <p className="eyebrow">
                  <time dateTime={event.dateTime}>{event.date}</time>
                  {" · "}
                  {event.category}
                </p>
                <h3>
                  <a className="event-link" href={`/events/${event.id}`}>
                    {event.title}
                  </a>
                </h3>
                <p>
                  <PinIcon />
                  {event.venue}, {event.city}
                </p>

                <div className="ed-card-bottom">
                  <strong>{event.priceLabel}</strong>
                  <a className="btn outline" href={`/events/${event.id}`}>
                    View details
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        <nav className="pagination" aria-label="Event result pages">
          <span
            className="ed-page-number"
            aria-current="page"
            aria-label="Page 1"
          >
            1
          </span>
        </nav>

        <p className="ed-note">
          Select an event to see the full details and add it to your itinerary.
        </p>
      </section>
    </main>
  );
}
