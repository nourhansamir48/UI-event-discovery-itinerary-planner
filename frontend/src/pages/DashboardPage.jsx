import { useMemo } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Compass, LoaderCircle } from "lucide-react";
import useFetch from "../hooks/useFetch";
import {
  getAllEvents,
  getAttendingIds,
  getItineraryItems,
  getSavedIds,
} from "../services/eventsAdapter";

const CHART_WIDTH = 600;
const CHART_HEIGHT = 210;
const CHART_TOP = 14;
const CHART_BOTTOM = 196;
const CHART_SIDE = 10;
const MAX_FILLED_MONTHS = 24;

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const SAVED_TYPE_COLORS = [
  "#6d5ae6",
  "#8d7df0",
  "#45a9a0",
  "#f0b866",
  "#d9d6e8",
  "#e07a9b",
  "#7bb7e6",
];

function isValidDateString(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toMonthIndex(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  return year * 12 + (month - 1);
}

function monthKeyFromIndex(index) {
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}`;
}

function formatMonthKey(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  const shortMonth = MONTH_SHORT[month - 1] || monthKey;
  return { label: shortMonth, fullLabel: `${shortMonth} ${year}` };
}

function formatCurrency(value) {
  const number = Number.isFinite(value) ? value : 0;
  const rounded = Math.round(number * 100) / 100;
  return `$${Number.isInteger(rounded) ? rounded : rounded.toFixed(2)}`;
}

function formatList(items) {
  if (items.length <= 1) return items[0] || "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/**
 * Turns monthly counts into SVG coordinates and path strings.
 * Safe for 0 points, 1 point, all-zero and all-equal values: it never divides
 * by zero and never returns NaN or Infinity in a coordinate or path.
 *
 * @param {number[]} values - One count per month.
 * @returns {{points: {x: number, y: number}[], linePath: string, areaPath: string}}
 */
function buildChart(values) {
  const safeValues = (Array.isArray(values) ? values : []).map((value) => {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number : 0;
  });

  if (safeValues.length === 0) {
    return { points: [], linePath: "", areaPath: "" };
  }

  const maxValue = Math.max(...safeValues, 1);
  const step =
    safeValues.length === 1
      ? 0
      : (CHART_WIDTH - CHART_SIDE * 2) / (safeValues.length - 1);

  const points = safeValues.map((value, index) => {
    const rawX =
      safeValues.length === 1
        ? CHART_WIDTH / 2
        : CHART_SIDE + step * index;
    const rawY =
      CHART_TOP + (1 - value / maxValue) * (CHART_BOTTOM - CHART_TOP);
    return {
      x: Number.isFinite(rawX) ? rawX : CHART_WIDTH / 2,
      y: Number.isFinite(rawY) ? rawY : CHART_BOTTOM,
    };
  });

  const linePath = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`
    )
    .join(" ");

  const firstPoint = points[0];
  const lastPoint = points[points.length - 1];
  const areaPath =
    points.length > 1
      ? `${linePath} L${lastPoint.x.toFixed(1)} ${CHART_HEIGHT} L${firstPoint.x.toFixed(
          1
        )} ${CHART_HEIGHT} Z`
      : "";

  return { points, linePath, areaPath };
}

function buildLineDescription(monthlySeries) {
  if (monthlySeries.length === 0) {
    return "No events have been marked as attending or added to the itinerary yet.";
  }

  const total = monthlySeries.reduce((sum, item) => sum + item.events, 0);
  const eventWord = (count) => (count === 1 ? "event" : "events");

  if (monthlySeries.length === 1) {
    const onlyMonth = monthlySeries[0];
    return `Line chart with one month: ${onlyMonth.fullLabel} has ${
      onlyMonth.events
    } ${eventWord(onlyMonth.events)}. Exact values are in the table below the chart.`;
  }

  const peak = Math.max(...monthlySeries.map((item) => item.events));
  const peakMonths = monthlySeries
    .filter((item) => item.events === peak)
    .map((item) => item.fullLabel);

  return `Line chart of events attended per month from ${
    monthlySeries[0].fullLabel
  } to ${monthlySeries[monthlySeries.length - 1].fullLabel}. Total: ${total} ${eventWord(
    total
  )}. Peak: ${peak} ${eventWord(peak)} in ${formatList(
    peakMonths
  )}. Exact values are in the table below the chart.`;
}

function StatIcon({ name }) {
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

  if (name === "heart") {
    return (
      <svg {...commonProps}>
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
      </svg>
    );
  }

  if (name === "ticket") {
    return (
      <svg {...commonProps}>
        <path d="M3 8V5h18v3a3 3 0 0 0 0 6v5H3v-5a3 3 0 0 0 0-6Z" />
        <path d="M13 5v14" />
      </svg>
    );
  }

  return (
    <svg {...commonProps}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 10h18" />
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

function BellIcon() {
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
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </svg>
  );
}

export default function DashboardPage() {
  const { data, loading, error, retry } = useFetch(async () => {
    const [events, savedIds, attendingIds, itineraryItems] = await Promise.all(
      [
        getAllEvents(),
        getSavedIds(),
        getAttendingIds(),
        getItineraryItems(),
      ]
    );
    return { events, savedIds, attendingIds, itineraryItems };
  }, []);

  const dashboard = useMemo(() => {
    const events = Array.isArray(data?.events) ? data.events : [];
    const savedIds = Array.isArray(data?.savedIds) ? data.savedIds : [];
    const attendingIds = Array.isArray(data?.attendingIds)
      ? data.attendingIds
      : [];
    const itineraryItems = Array.isArray(data?.itineraryItems)
      ? data.itineraryItems
      : [];

    const eventsById = new Map();
    for (const event of events) {
      if (event && event.id) eventsById.set(event.id, event);
    }

    // Saved events: unique ids that still match a real event.
    const savedEvents = [];
    const seenSaved = new Set();
    for (const rawId of savedIds) {
      const id = String(rawId);
      if (seenSaved.has(id)) continue;
      const event = eventsById.get(id);
      if (!event) continue;
      seenSaved.add(id);
      savedEvents.push(event);
    }

    const categoryCounts = new Map();
    for (const event of savedEvents) {
      const category = event.category || "Other";
      categoryCounts.set(category, (categoryCounts.get(category) || 0) + 1);
    }
    const savedTotal = savedEvents.length;
    const sortedCategories = [...categoryCounts.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
    );
    const savedBreakdown = sortedCategories.map(([label, count], index) => {
      const before = sortedCategories
        .slice(0, index)
        .reduce((sum, [, previousCount]) => sum + previousCount, 0);
      const start = savedTotal === 0 ? 0 : (before / savedTotal) * 100;
      const end = savedTotal === 0 ? 0 : ((before + count) / savedTotal) * 100;
      return {
        label,
        count,
        percent: savedTotal === 0 ? 0 : Math.round((count / savedTotal) * 100),
        color: SAVED_TYPE_COLORS[index % SAVED_TYPE_COLORS.length],
        start,
        end,
      };
    });
    const donutGradient = savedBreakdown
      .map((item) => `${item.color} ${item.start.toFixed(2)}% ${item.end.toFixed(2)}%`)
      .join(", ");
    const donutLabel =
      savedTotal > 0
        ? `Donut chart of ${savedTotal} saved ${
            savedTotal === 1 ? "event" : "events"
          }: ${savedBreakdown
            .map((item) => `${item.label} ${item.count} (${item.percent}%)`)
            .join(", ")}.`
        : "No saved events yet.";

    // Attending + itinerary activity, one entry per event.
    // Itinerary entries use their planned date when valid; attending-only
    // entries use the event date. An itinerary date wins on overlap.
    const activityByEventId = new Map();
    for (const item of itineraryItems) {
      if (!item || typeof item !== "object") continue;
      const eventId = item.eventId == null ? "" : String(item.eventId);
      const event = eventsById.get(eventId);
      if (!event) continue;
      const eventDate = isValidDateString(event.dateTime)
        ? event.dateTime
        : "";
      const date = isValidDateString(item.date) ? item.date : eventDate;
      if (!date) continue;
      activityByEventId.set(eventId, {
        event,
        date,
        inItinerary: true,
        inAttending: false,
      });
    }
    for (const rawId of attendingIds) {
      const eventId = String(rawId);
      const event = eventsById.get(eventId);
      if (!event) continue;
      const existing = activityByEventId.get(eventId);
      if (existing) {
        existing.inAttending = true;
        continue;
      }
      const date = isValidDateString(event.dateTime) ? event.dateTime : "";
      if (!date) continue;
      activityByEventId.set(eventId, {
        event,
        date,
        inItinerary: false,
        inAttending: true,
      });
    }
    const activities = [...activityByEventId.values()];

    // Monthly counts. Missing months between the first and last active month
    // are filled with 0 so the trend does not skip gaps.
    const monthCounts = new Map();
    for (const activity of activities) {
      const monthKey = activity.date.slice(0, 7);
      monthCounts.set(monthKey, (monthCounts.get(monthKey) || 0) + 1);
    }
    const sortedMonthKeys = [...monthCounts.keys()].sort();
    let monthKeys = [];
    if (sortedMonthKeys.length > 0) {
      const firstIndex = toMonthIndex(sortedMonthKeys[0]);
      const lastIndex = toMonthIndex(sortedMonthKeys[sortedMonthKeys.length - 1]);
      if (lastIndex - firstIndex < MAX_FILLED_MONTHS) {
        for (let index = firstIndex; index <= lastIndex; index += 1) {
          monthKeys.push(monthKeyFromIndex(index));
        }
      } else {
        monthKeys = sortedMonthKeys;
      }
    }
    const monthlySeries = monthKeys.map((monthKey) => {
      const { label, fullLabel } = formatMonthKey(monthKey);
      return {
        key: monthKey,
        label,
        fullLabel,
        events: monthCounts.get(monthKey) || 0,
      };
    });
    const chart = buildChart(monthlySeries.map((item) => item.events));
    const lineDescription = buildLineDescription(monthlySeries);

    // Upcoming: future dated activities, soonest first.
    const today = getTodayDateString();
    const upcomingList = activities
      .filter((activity) => activity.date >= today)
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date) ||
          a.event.title.localeCompare(b.event.title)
      )
      .map((activity) => {
        const day = Number(activity.date.slice(8, 10));
        const monthIndex = Number(activity.date.slice(5, 7)) - 1;
        return {
          ...activity,
          dayLabel: String(day),
          monthLabel: (MONTH_SHORT[monthIndex] || "").toUpperCase(),
        };
      });

    const attendingUpcomingCount = upcomingList.filter(
      (activity) => activity.inAttending
    ).length;
    const itineraryUpcomingCount = upcomingList.filter(
      (activity) => activity.inItinerary
    ).length;
    const ticketedActivities = activities.filter(
      (activity) => activity.event.price > 0
    );
    const totalSpending = ticketedActivities.reduce(
      (sum, activity) => sum + activity.event.price,
      0
    );

    const stats = [
      {
        label: "Upcoming events",
        value: String(upcomingList.length),
        note: `${attendingUpcomingCount} attending · ${itineraryUpcomingCount} in itinerary`,
        icon: "calendar",
      },
      {
        label: "Saved events",
        value: String(savedTotal),
        note: `${sortedCategories.length} ${
          sortedCategories.length === 1 ? "category" : "categories"
        }`,
        icon: "heart",
      },
      {
        label: "Total spending",
        value: formatCurrency(totalSpending),
        note: `${ticketedActivities.length} ticketed ${
          ticketedActivities.length === 1 ? "event" : "events"
        }`,
        icon: "ticket",
      },
    ];

    return {
      hasData: savedTotal > 0 || activities.length > 0,
      stats,
      monthlySeries,
      chart,
      lineDescription,
      savedTotal,
      savedBreakdown,
      donutGradient,
      donutLabel,
      upcomingList,
    };
  }, [data]);

  return (
    <div className="app-main dashboard-page" aria-busy={loading}>
      <header className="app-head">
        <div>
          <h1>Welcome back</h1>
          <p>Here&apos;s what&apos;s happening with your events.</p>
        </div>
        <div className="head-actions">
          <button className="icon-btn" type="button" aria-label="Notifications">
            <BellIcon />
          </button>
        </div>
      </header>

      {loading && (
        <div className="panel itinerary-state-card" role="status">
          <div className="empty-state-icon" aria-hidden="true">
            <LoaderCircle
              className="itinerary-spinner"
              size={26}
              aria-hidden="true"
            />
          </div>
          <h2>Loading your dashboard...</h2>
          <p>Fetching your events, saved items and itinerary.</p>
        </div>
      )}

      {!loading && error && (
        <div className="itinerary-error-banner" role="alert">
          <AlertCircle size={20} aria-hidden="true" />
          <div>
            <strong>Could not load your dashboard.</strong>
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

      {!loading && !error && !dashboard.hasData && (
        <div className="panel itinerary-state-card">
          <div className="empty-state-icon" aria-hidden="true">
            <Compass size={26} aria-hidden="true" />
          </div>
          <h2>Nothing here yet</h2>
          <p>
            Save events you like or add them to your itinerary, then come back
            to see your stats, charts and upcoming schedule.
          </p>
          <Link className="btn primary" to="/explore">
            Explore events
          </Link>
        </div>
      )}

      {!loading && !error && dashboard.hasData && (
        <>
          <section className="stats" aria-label="Account summary">
            {dashboard.stats.map((stat) => (
              <article className="stat" key={stat.label}>
                <div className="stat-icon">
                  <StatIcon name={stat.icon} />
                </div>
                <div>
                  <p>{stat.label}</p>
                  <p className="stat-value">{stat.value}</p>
                  <small>{stat.note}</small>
                </div>
              </article>
            ))}
          </section>

          <div className="chart-grid">
            <section
              className="panel chart-panel"
              aria-labelledby="monthly-heading"
            >
              <div className="panel-head">
                <div>
                  <h2 id="monthly-heading">Monthly events attended</h2>
                  <p>Attending and itinerary events by month</p>
                </div>
              </div>

              {dashboard.monthlySeries.length === 0 ? (
                <div className="empty-results">
                  <h3>No events attended yet</h3>
                  <p>
                    Mark an event as attending or add one to your itinerary to
                    start your monthly chart.
                  </p>
                  <Link className="btn outline" to="/explore">
                    Explore events
                  </Link>
                </div>
              ) : (
                <figure className="line-chart">
                  <div className="grid-lines" aria-hidden="true" />
                  <svg
                    viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
                    preserveAspectRatio="none"
                    role="img"
                    aria-labelledby="line-title line-desc"
                  >
                    <title id="line-title">
                      Line chart of events attended per month
                    </title>
                    <desc id="line-desc">{dashboard.lineDescription}</desc>
                    <defs>
                      <linearGradient
                        id="dashboard-area"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0"
                          stopColor="#6D5AE6"
                          stopOpacity="0.22"
                        />
                        <stop
                          offset="1"
                          stopColor="#6D5AE6"
                          stopOpacity="0.02"
                        />
                      </linearGradient>
                    </defs>
                    {dashboard.chart.areaPath && (
                      <path
                        className="area"
                        d={dashboard.chart.areaPath}
                        fill="url(#dashboard-area)"
                      />
                    )}
                    <path
                      className="line"
                      d={dashboard.chart.linePath}
                      vectorEffect="non-scaling-stroke"
                    />
                    {dashboard.chart.points.map((point, index) => (
                      <g key={dashboard.monthlySeries[index].key}>
                        <line
                          x1={point.x}
                          y1={point.y}
                          x2={point.x}
                          y2={point.y}
                          stroke="#5948c8"
                          strokeWidth="11"
                          strokeLinecap="round"
                          vectorEffect="non-scaling-stroke"
                        />
                        <line
                          x1={point.x}
                          y1={point.y}
                          x2={point.x}
                          y2={point.y}
                          stroke="#fff"
                          strokeWidth="5"
                          strokeLinecap="round"
                          vectorEffect="non-scaling-stroke"
                        />
                      </g>
                    ))}
                  </svg>
                  <div
                    className="months"
                    aria-hidden="true"
                    style={{
                      gridTemplateColumns: `repeat(${dashboard.monthlySeries.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {dashboard.monthlySeries.map((item) => (
                      <span key={item.key} title={item.fullLabel}>
                        {item.label}
                      </span>
                    ))}
                  </div>
                  <table className="sr-only">
                    <caption>Events attended per month</caption>
                    <thead>
                      <tr>
                        <th scope="col">Month</th>
                        <th scope="col">Events</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboard.monthlySeries.map((item) => (
                        <tr key={item.key}>
                          <th scope="row">{item.fullLabel}</th>
                          <td>{item.events}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </figure>
              )}
            </section>

            <section
              className="panel dough-panel"
              aria-labelledby="types-heading"
            >
              <div className="panel-head">
                <div>
                  <h2 id="types-heading">Saved events by type</h2>
                  <p>Your interests at a glance</p>
                </div>
              </div>

              {dashboard.savedBreakdown.length === 0 ? (
                <div className="empty-results">
                  <h3>No saved events yet</h3>
                  <p>
                    Use the heart button on an event to save it for later.
                  </p>
                  <Link className="btn outline" to="/explore">
                    Explore events
                  </Link>
                </div>
              ) : (
                <div className="dough-wrap">
                  <div
                    className="dough"
                    role="img"
                    aria-label={dashboard.donutLabel}
                    style={{
                      background: `conic-gradient(${dashboard.donutGradient})`,
                    }}
                  >
                    <div>
                      <b>{dashboard.savedTotal}</b>
                      <span>
                        {dashboard.savedTotal === 1 ? "event" : "events"}
                      </span>
                    </div>
                  </div>

                  <div className="legend">
                    {dashboard.savedBreakdown.map((item) => (
                      <div key={item.label}>
                        <i
                          aria-hidden="true"
                          style={{ backgroundColor: item.color }}
                        />
                        <span>{item.label}</span>
                        <b>{item.percent}%</b>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>

          <section
            className="panel upcoming"
            aria-labelledby="schedule-heading"
          >
            <div className="panel-head">
              <div>
                <h2 id="schedule-heading">Upcoming schedule</h2>
                <p>Your next moments</p>
              </div>
              <Link to="/itinerary">
                View itinerary
                <ArrowRightIcon />
              </Link>
            </div>

            {dashboard.upcomingList.length === 0 ? (
              <div className="empty-results">
                <h3>No upcoming events yet</h3>
                <p>
                  Mark an event as attending or add it to your itinerary with a
                  future date to see it here.
                </p>
                <Link className="btn outline" to="/explore">
                  Explore events
                </Link>
              </div>
            ) : (
              <ul className="upcoming-list">
                {dashboard.upcomingList.map(
                  ({ event, date, dayLabel, monthLabel, inAttending }) => (
                    <li className="up-row" key={event.id}>
                      <div className="date-box">
                        <b>{dayLabel}</b>
                        <span>{monthLabel}</span>
                      </div>
                      {event.image ? (
                        <img
                          src={event.image}
                          alt=""
                          width="42"
                          height="42"
                          loading="lazy"
                        />
                      ) : (
                        <span aria-hidden="true" />
                      )}
                      <div>
                        <b>
                          <Link className="event-link" to={`/events/${event.id}`}>
                            {event.title}
                          </Link>
                        </b>
                        <span>
                          {[event.venue, event.city].filter(Boolean).join(", ")}
                        </span>
                      </div>
                      <small>
                        {event.time || event.timeRange || date}
                      </small>
                      <span className="badge">
                        {inAttending ? "Attending" : "In itinerary"}
                      </span>
                    </li>
                  )
                )}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
