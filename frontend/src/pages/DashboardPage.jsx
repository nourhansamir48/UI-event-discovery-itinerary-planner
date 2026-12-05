import React from "react";
import {
  dashboardStats,
  monthlyAttendance,
  savedByType,
  upcomingEvents,
} from "../data/gatherData";
import "../../styles.css";
import "./pages.css";

const CHART_WIDTH = 600;
const CHART_HEIGHT = 210;
const CHART_TOP = 14;
const CHART_BOTTOM = 196;
const CHART_SIDE = 10;

function buildChart(values) {
  const maxValue = Math.max(...values, 1);
  const step = (CHART_WIDTH - CHART_SIDE * 2) / (values.length - 1);
  const points = values.map((value, index) => {
    const x = CHART_SIDE + step * index;
    const y = CHART_TOP + (1 - value / maxValue) * (CHART_BOTTOM - CHART_TOP);
    return { x, y };
  });

  const linePath = points
    .map(
      (point, index) =>
        `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(
          1
        )}`
    )
    .join(" ");

  const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(
    1
  )} ${CHART_HEIGHT} L${points[0].x.toFixed(1)} ${CHART_HEIGHT} Z`;

  return { points, linePath, areaPath };
}

const chart = buildChart(monthlyAttendance.map((item) => item.events));
const savedEventCount = 12;
const savedBreakdown = savedByType
  .map((item) => `${item.label} ${item.value}%`)
  .join(", ");

const donutGradient = savedByType.reduce((gradient, item, index) => {
  const start = savedByType
    .slice(0, index)
    .reduce((sum, entry) => sum + entry.value, 0);
  const end = start + item.value;
  return `${gradient}${index === 0 ? "" : ", "}${item.color} ${start}% ${end}%`;
}, "");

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
  return (
    <main id="main-content" className="app-main dashboard-page">
      <header className="app-head">
        <div>
          <h1>Welcome back, Sarah!</h1>
          <p>Here’s what’s happening with your events.</p>
        </div>
        <div className="head-actions">
          <button className="icon-btn" type="button" aria-label="Notifications">
            <BellIcon />
          </button>
          <div className="avatar" role="img" aria-label="Sarah Johnson">
            SJ
          </div>
        </div>
      </header>

      <section className="stats" aria-label="Account summary">
        {dashboardStats.map((stat) => (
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
              <p>Your activity over the last 12 months</p>
            </div>
            <div>
              <label className="sr-only" htmlFor="dashboard-period">
                Time period
              </label>
              <select
                id="dashboard-period"
                name="period"
                defaultValue="this-year"
              >
                <option value="this-year">This year</option>
                <option value="last-year">Last year</option>
              </select>
            </div>
          </div>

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
              <desc id="line-desc">
                Attendance rises from 1 event in July to a peak of 9 in
                February, then ends at 8 in June. Exact values are in the table
                below the chart.
              </desc>
              <defs>
                <linearGradient
                  id="dashboard-area"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0" stopColor="#6D5AE6" stopOpacity="0.22" />
                  <stop offset="1" stopColor="#6D5AE6" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path
                className="area"
                d={chart.areaPath}
                fill="url(#dashboard-area)"
              />
              <path
                className="line"
                d={chart.linePath}
                vectorEffect="non-scaling-stroke"
              />
              {chart.points.map((point, index) => (
                <g key={monthlyAttendance[index].month}>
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
            <div className="months" aria-hidden="true">
              {monthlyAttendance.map((item) => (
                <span key={item.month}>{item.month}</span>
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
                {monthlyAttendance.map((item) => (
                  <tr key={item.month}>
                    <th scope="row">{item.month}</th>
                    <td>{item.events}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </figure>
        </section>

        <section className="panel dough-panel" aria-labelledby="types-heading">
          <div className="panel-head">
            <div>
              <h2 id="types-heading">Saved events by type</h2>
              <p>Your interests at a glance</p>
            </div>
          </div>

          <div className="dough-wrap">
            <div
              className="dough"
              role="img"
              aria-label={`Donut chart of ${savedEventCount} saved events: ${savedBreakdown}.`}
              style={{ background: `conic-gradient(${donutGradient})` }}
            >
              <div>
                <b>{savedEventCount}</b>
                <span>events</span>
              </div>
            </div>

            <div className="legend">
              {savedByType.map((item) => (
                <div key={item.label}>
                  <i
                    aria-hidden="true"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.label}</span>
                  <b>{item.value}%</b>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="panel upcoming" aria-labelledby="schedule-heading">
        <div className="panel-head">
          <div>
            <h2 id="schedule-heading">Upcoming schedule</h2>
            <p>Your next moments</p>
          </div>
          <a href="/itinerary">
            View itinerary
            <ArrowRightIcon />
          </a>
        </div>

        <ul className="upcoming-list">
          {upcomingEvents.map((event) => (
            <li className="up-row" key={event.id}>
              <div className="date-box">
                <b>{event.day}</b>
                <span>{event.month}</span>
              </div>
              <img
                src={event.image}
                alt=""
                width="42"
                height="42"
                loading="lazy"
              />
              <div>
                <b>
                  <a className="event-link" href={`/events/${event.id}`}>
                    {event.title}
                  </a>
                </b>
                <span>
                  {event.venue}, {event.city}
                </span>
              </div>
              <small>{event.time}</small>
              <span className="badge">Confirmed</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
