import React from "react";
import { categories, featuredEvents } from "../data/gatherData";
import { Link } from "react-router-dom";


function SearchIcon() {
  return (
    <svg
      className="icon"
      aria-hidden="true"
      focusable="false"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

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

function ArrowRightIcon() {
  return (
    <svg
      className="icon"
      aria-hidden="true"
      focusable="false"
      width="15"
      height="15"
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

function CategoryIcon({ name }) {
  const commonProps = {
    className: "icon",
    "aria-hidden": "true",
    focusable: "false",
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  if (name === "sports") {
    return (
      <svg {...commonProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
      </svg>
    );
  }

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

export default function HomePage() {
  return (
    <main id="main-content" className="home home-page">
      <section className="hero" aria-labelledby="home-hero-heading">
        <div className="hero-copy">
          <span className="kicker">DISCOVER YOUR NEXT MOMENT</span>
          <h1 id="home-hero-heading">
            Discover amazing events around the world
          </h1>
          <p>
            Find concerts, festivals, sports, art and more. Plan your perfect
            itinerary.
          </p>

          <div className="hero-search" role="search" aria-label="Search events">
            <SearchIcon />
            <label className="sr-only" htmlFor="home-search-input">
              Search events, cities or venues
            </label>
            <input
              id="home-search-input"
              name="q"
              type="search"
              placeholder="Search events or cities"
            />
            <Link className="btn primary" to="/explore">
              Search
            </Link>
          </div>

          <div className="trust">
            <span>15k+ events</span>
            <span>80+ cities</span>
            <span>One perfect plan</span>
          </div>
        </div>

        <div className="hero-art">
          <img
            src="https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80"
            alt="Crowd enjoying a live music festival at sunset"
          />
          <div className="floating-date" aria-hidden="true">
            <b>10</b>
            <span>JUN</span>
          </div>
          <div className="floating-card">
            <span>Trending in Berlin</span>
            <strong>
              <Link className="event-link" to="/events/summer-music-festival">
                Summer Music Festival
              </Link>
            </strong>
            <small>2,480 people interested</small>
          </div>
        </div>
      </section>

      <section className="content-section" aria-labelledby="featured-heading">
        <div className="section-head">
          <h2 id="featured-heading">Featured events</h2>
          <Link to="/explore">
            View all events
            <ArrowRightIcon />
          </Link>
        </div>

        <div className="cards three">
          {featuredEvents.map((event) => (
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
                <button
                  className="save"
                  type="button"
                  aria-label={`Save ${event.title}`}
                >
                  <HeartIcon />
                </button>
              </div>

              <div className="event-info">
                <p className="eyebrow">
                  <time dateTime={event.dateTime}>{event.date}</time>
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
                <strong>{event.priceLabel}</strong>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="categories" aria-labelledby="categories-heading">
        <div className="section-head">
          <div>
            <span className="kicker">FIND YOUR SCENE</span>
            <h2 id="categories-heading">Popular categories</h2>
          </div>
        </div>

        <div className="category-row">
          {categories.map((category) => (
            <a
              key={category.slug}
              href={`/explore?category=${category.slug}`}
            >
              <span>
                <CategoryIcon name={category.icon} />
              </span>
              <b>{category.name}</b>
              <small>{category.count} events</small>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
