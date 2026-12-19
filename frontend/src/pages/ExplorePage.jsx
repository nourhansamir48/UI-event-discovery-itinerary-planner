import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";
import useDebounce from "../hooks/useDebounce";
import useEventFilters from "../hooks/useEventFilters";
import useFetch from "../hooks/useFetch";
import { getEvents } from "../services/eventsAdapter";

const CATEGORY_OPTIONS = [
  { value: "", label: "All categories" },
  { value: "music", label: "Music" },
  { value: "food", label: "Food" },
  { value: "tech", label: "Tech" },
  { value: "arts", label: "Arts" },
  { value: "sports", label: "Sports" },
];

const CITY_OPTIONS = [
  { value: "", label: "All cities" },
  { value: "Berlin", label: "Berlin" },
];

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

export default function ExplorePage() {
  const { filters, setFilter, clearFilters, activeCount } = useEventFilters();
  const [keywordInput, setKeywordInput] = useState(filters.q);
  const debouncedKeyword = useDebounce(keywordInput, 300);
  const resultsHeadingRef = useRef(null);

  const lastPushedKeywordRef = useRef(filters.q);
  const lastUrlKeywordRef = useRef(filters.q);

  const filtersKey = JSON.stringify(filters);
  const { data, loading, error, retry } = useFetch(
    () => getEvents(filters),
    [filtersKey]
  );

  useEffect(() => {
    const urlKeywordChanged = filters.q !== lastUrlKeywordRef.current;
    lastUrlKeywordRef.current = filters.q;

    // External URL changes (Back/Forward, Clear filters) update the input once.
    if (urlKeywordChanged && filters.q !== lastPushedKeywordRef.current) {
      lastPushedKeywordRef.current = filters.q;
      setKeywordInput(filters.q);
      return;
    }

    // Only write after local typing has settled to the debounced value.
    const nextKeyword = debouncedKeyword.trim();
    if (debouncedKeyword === keywordInput && nextKeyword !== filters.q) {
      lastPushedKeywordRef.current = nextKeyword;
      setFilter("q", nextKeyword);
    }
  }, [filters.q, debouncedKeyword, keywordInput, setFilter]);

  const resultEvents = data?.events ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;
  const currentPage = data?.page ?? filters.page;
  const pageNumbers = Array.from(
    { length: totalPages },
    (_, index) => index + 1
  );

  function handlePageChange(nextPage) {
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) {
      return;
    }

    setFilter("page", nextPage);
    resultsHeadingRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <div className="explore-page ed-page">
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
              name="q"
              type="search"
              placeholder="Enter an event name or venue"
              value={keywordInput}
              onChange={(event) => setKeywordInput(event.target.value)}
            />
          </label>

          <label className="ed-field" htmlFor="explore-category">
            Category
            <select
              id="explore-category"
              name="category"
              value={filters.category}
              onChange={(event) => setFilter("category", event.target.value)}
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="ed-field" htmlFor="explore-city">
            City
            <select
              id="explore-city"
              name="city"
              value={filters.city}
              onChange={(event) => setFilter("city", event.target.value)}
            >
              {CITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="ed-field" htmlFor="explore-price">
            Price
            <select
              id="explore-price"
              name="price"
              value={filters.price}
              onChange={(event) => setFilter("price", event.target.value)}
            >
              <option value="all">Any price</option>
              <option value="free">Free</option>
              <option value="paid">Paid</option>
            </select>
          </label>

          <label className="ed-field" htmlFor="explore-min-price">
            Min price ($)
            <input
              id="explore-min-price"
              name="minPrice"
              type="number"
              min="0"
              step="1"
              placeholder="0"
              value={filters.minPrice}
              onChange={(event) => setFilter("minPrice", event.target.value)}
            />
          </label>

          <label className="ed-field" htmlFor="explore-max-price">
            Max price ($)
            <input
              id="explore-max-price"
              name="maxPrice"
              type="number"
              min="0"
              step="1"
              placeholder="Any"
              value={filters.maxPrice}
              onChange={(event) => setFilter("maxPrice", event.target.value)}
            />
          </label>

          <label className="ed-field" htmlFor="explore-start-date">
            From date
            <input
              id="explore-start-date"
              name="from"
              type="date"
              value={filters.from}
              onChange={(event) => setFilter("from", event.target.value)}
            />
          </label>

          <label className="ed-field" htmlFor="explore-end-date">
            To date
            <input
              id="explore-end-date"
              name="to"
              type="date"
              value={filters.to}
              onChange={(event) => setFilter("to", event.target.value)}
            />
          </label>
        </div>

        <div className="ed-filter-footer">
          <p id="explore-filter-note" className="ed-note">
            Filters update results automatically and are saved in the URL.
            {activeCount > 0
              ? ` ${activeCount} active filter${activeCount === 1 ? "" : "s"}.`
              : ""}
          </p>
          {activeCount > 0 && (
            <button
              className="btn outline"
              type="button"
              onClick={clearFilters}
            >
              Clear filters
            </button>
          )}
        </div>
      </form>

      <section aria-labelledby="explore-results-heading" aria-busy={loading}>
        <div className="results-head">
          <h2 id="explore-results-heading" ref={resultsHeadingRef}>
            Explore events
          </h2>
          <p className="ed-note" aria-live="polite">
            {!loading && !error
              ? `${total} ${total === 1 ? "event" : "events"} found`
              : ""}
          </p>
        </div>

        {loading && (
          <div className="panel itinerary-state-card" role="status">
            <div className="empty-state-icon" aria-hidden="true">
              <LoaderCircle
                className="itinerary-spinner"
                size={26}
                aria-hidden="true"
              />
            </div>
            <h2>Loading events...</h2>
            <p>Finding events that match your filters.</p>
          </div>
        )}

        {!loading && error && (
          <div className="itinerary-error-banner" role="alert">
            <AlertCircle size={20} aria-hidden="true" />
            <div>
              <strong>Could not load events.</strong>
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
        )}

        {!loading && !error && resultEvents.length === 0 && (
          <div className="empty-results">
            <h3>No events found</h3>
            <p>Try a different search or clear your filters.</p>
            <button className="btn primary" type="button" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        )}

        {!loading && !error && resultEvents.length > 0 && (
          <>
            <div className="ed-grid">
              {resultEvents.map((event) => (
                <article className="event-card" key={event.id}>
                  <div className="event-image">
                    <img
                      src={event.image}
                      alt={event.imageAlt}
                      loading="lazy"
                    />
                    {event.badge && (
                      <span
                        className={
                          event.badgeTone === "green" ? "badge green" : "badge"
                        }
                      >
                        {event.badge}
                      </span>
                    )}
                  </div>

                  <div className="event-info">
                    <p className="eyebrow">
                      <time dateTime={event.dateTime}>{event.date}</time>
                      {" · "}
                      {event.category}
                    </p>
                    <h3>
                      <Link
                        className="event-link"
                        to={`/events/${event.id}`}
                      >
                        {event.title}
                      </Link>
                    </h3>
                    <p>
                      <PinIcon />
                      {event.venue}, {event.city}
                    </p>

                    <div className="ed-card-bottom">
                      <strong>{event.priceLabel}</strong>
                      <Link
                        className="btn outline"
                        to={`/events/${event.id}`}
                      >
                        View details
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <nav className="pagination" aria-label="Event result pages">
              <button
                type="button"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage <= 1}
                aria-label="Previous page"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>

              {pageNumbers.map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  className={pageNumber === currentPage ? "active" : undefined}
                  onClick={() => handlePageChange(pageNumber)}
                  aria-label={`Page ${pageNumber}`}
                  aria-current={pageNumber === currentPage ? "page" : undefined}
                >
                  {pageNumber}
                </button>
              ))}

              <button
                type="button"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage >= totalPages}
                aria-label="Next page"
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </nav>

            <p className="ed-note">
              Select an event to see the full details and add it to your
              itinerary.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
