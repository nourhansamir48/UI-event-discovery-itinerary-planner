import { Heart, MapPin, CalendarDays } from "lucide-react";
import "../styles/EventCard.css";

function EventCard({
  title,
  image,
  imageAlt = "",
  date,
  location,
  price,
  badge,
  href,
  saved = false,
  onSave,
}) {
  return (
    <article className="event-card">
      <div className="event-card-image">
        <img src={image} alt={imageAlt} loading="lazy" />

        {badge && <span className="event-card-badge">{badge}</span>}

        {onSave && (
          <button
            type="button"
            className={`event-save ${saved ? "saved" : ""}`}
            onClick={onSave}
            aria-label={`${saved ? "Remove saved" : "Save"} event: ${title}`}
            aria-pressed={saved}
          >
            <Heart
              size={20}
              fill={saved ? "currentColor" : "none"}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      <div className="event-card-content">
        <div className="event-card-date">
          <CalendarDays size={15} aria-hidden="true" />
          <span>{date}</span>
        </div>

        <h3 className="event-card-title">
          {href ? <a href={href}>{title}</a> : title}
        </h3>

        <div className="event-card-location">
          <MapPin size={16} aria-hidden="true" />
          <span>{location}</span>
        </div>

        <div className="event-card-bottom">
          <strong className={`event-price ${price === "Free" ? "free" : ""}`}>
            {price}
          </strong>

          {href && (
            <a
              className="event-details-link"
              href={href}
              aria-label={`View details for ${title}`}
            >
              View details →
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default EventCard;
