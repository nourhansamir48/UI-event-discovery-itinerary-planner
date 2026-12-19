/**
 * Single data seam for Mazen's Phase 4 pages.
 *
 * Hooks import from this adapter only, and this adapter imports from the temporary shim.
 *
 * WHEN NORHAN'S eventsService/itineraryService LAND:
 * 1. Replace the shim import below with imports from Norhan's service files.
 * 2. Point fetchEvents at her get-events function and keep returning
 *    { events, total, page, pageSize, totalPages } from this file.
 * 3. Point fetchEventById at her single-event function; map a 404/null response to null.
 * 4. Point fetchSavedEvents at her saved-events function (or saved ids + events lookup).
 * 5. Point fetchItineraryItems at itineraryService's list function.
 * 6. If her field names differ, map them inside normalizeEvent below.
 * 7. Delete mazenEventsShim.js once the swap is verified.
 */

import * as shim from "./mazenEventsShim";

const DEFAULT_PAGE_SIZE = 4;

function normalizeEvent(raw) {
  if (!raw || typeof raw !== "object") return null;

  const parsedPrice = Number(raw.price);
  const price = Number.isFinite(parsedPrice) ? parsedPrice : 0;
  const category = raw.category ?? "Other";

  return {
    ...raw,
    id: raw.id == null ? "" : String(raw.id),
    title: raw.title ?? "Untitled event",
    category,
    categorySlug: raw.categorySlug ?? category.toLowerCase(),
    date: raw.date ?? "",
    dateTime: raw.dateTime ?? "",
    venue: raw.venue ?? "",
    city: raw.city ?? "",
    address: raw.address ?? "",
    price,
    priceLabel: raw.priceLabel ?? (price === 0 ? "Free" : `$${price}`),
    badge: raw.badge ?? "",
    image: raw.image ?? "",
    imageAlt: raw.imageAlt ?? raw.title ?? "",
    summary: raw.summary ?? "",
    about: raw.about ?? "",
    highlights: Array.isArray(raw.highlights) ? raw.highlights : [],
    schedule: Array.isArray(raw.schedule) ? raw.schedule : [],
  };
}

/**
 * Fetches one page of filtered events in the shape the pages expect.
 *
 * @param {object} [filters] - Keyword, category, city, price, date and page filters.
 * @returns {Promise<{events: object[], total: number, page: number, pageSize: number, totalPages: number}>}
 */
export async function fetchEvents(filters = {}) {
  const response = await shim.getEvents(filters);
  const rawEvents = Array.isArray(response)
    ? response
    : (response?.events ?? response?.items ?? []);
  const events = rawEvents.map(normalizeEvent).filter(Boolean);

  const pageSize = Number(response?.pageSize) || DEFAULT_PAGE_SIZE;
  const total = Number.isFinite(response?.total)
    ? response.total
    : events.length;
  const totalPages = Math.max(
    1,
    Number(response?.totalPages) || Math.ceil(total / pageSize) || 1
  );
  const page = Math.min(Math.max(1, Number(response?.page) || 1), totalPages);

  return { events, total, page, pageSize, totalPages };
}

/**
 * Fetches a single event by id. Returns null when the event does not exist.
 *
 * @param {string} id - Event id.
 * @returns {Promise<object|null>}
 */
export async function fetchEventById(id) {
  if (!id) return null;
  const raw = await shim.getEventById(id);
  return raw ? normalizeEvent(raw) : null;
}

/**
 * Fetches all events saved by the current user.
 *
 * @returns {Promise<object[]>}
 */
export async function fetchSavedEvents() {
  const response = await shim.getSavedEvents();
  const rawEvents = Array.isArray(response)
    ? response
    : (response?.events ?? response?.items ?? []);
  return rawEvents.map(normalizeEvent).filter(Boolean);
}

/**
 * Fetches all itinerary items for the current user.
 *
 * @returns {Promise<object[]>}
 */
export async function fetchItineraryItems() {
  const response = await shim.getItineraryItems();
  const rawItems = Array.isArray(response)
    ? response
    : (response?.items ?? []);
  return rawItems.filter((item) => item && typeof item === "object");
}
