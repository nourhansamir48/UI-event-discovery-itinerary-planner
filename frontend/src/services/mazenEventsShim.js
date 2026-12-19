/**
 * TEMPORARY - replace with Norhan's eventsService/itineraryService when merged. Same signatures.
 *
 * This shim wraps the static gatherData with a small simulated network delay so the
 * Phase 4 pages can be built before the API exists. It also reads and writes the
 * saved-event ids, the attending-event ids and the itinerary items that are stored
 * locally by the rest of the app.
 */

import { events } from "../data/gatherData";
import { getItinerary } from "../data/storage";

const SHIM_DELAY_MS = 300;
const DEFAULT_PAGE_SIZE = 4;
const SHIM_FAILURE_KEY = "gather:shimFail";
const SAVED_IDS_KEY = "gather:savedEventIds";
const ATTENDING_IDS_KEY = "gather:attendingEventIds";

/**
 * Lets you force the next shim calls to fail so the error/retry UI can be tested.
 * It can also be toggled from the browser console with:
 * localStorage.setItem("gather:shimFail", "true")
 *
 * @param {boolean} enabled - true to simulate failed requests, false to recover.
 */
export function setShimFailure(enabled) {
  try {
    if (enabled) {
      localStorage.setItem(SHIM_FAILURE_KEY, "true");
    } else {
      localStorage.removeItem(SHIM_FAILURE_KEY);
    }
  } catch {
    // localStorage can be unavailable; the temporary shim simply ignores it.
  }
}

function isFailureForced() {
  try {
    return localStorage.getItem(SHIM_FAILURE_KEY) === "true";
  } catch {
    return false;
  }
}

async function simulateRequest() {
  await new Promise((resolve) => setTimeout(resolve, SHIM_DELAY_MS));
  if (isFailureForced()) {
    throw new Error("Simulated network error: events could not be loaded.");
  }
}

function readStoredIds(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => typeof id === "string");
  } catch {
    return [];
  }
}

function writeStoredIds(key, ids) {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
    return true;
  } catch {
    return false;
  }
}

function toNumberOrNull(value) {
  if (value === "" || value === null || value === undefined) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

/**
 * Returns every event without filtering or pagination (used by the dashboard).
 *
 * @returns {Promise<object[]>}
 */
export async function getAllEvents() {
  await simulateRequest();
  return events;
}

/**
 * Returns one page of events that match the supplied filters.
 *
 * @param {object} [filters] - { q, category, city, price, minPrice, maxPrice, from, to, page }
 * @returns {Promise<{events: object[], total: number, page: number, pageSize: number, totalPages: number}>}
 */
export async function getEvents(filters = {}) {
  await simulateRequest();

  const keyword = String(filters.q ?? "").trim().toLowerCase();
  const category = String(filters.category ?? "").trim().toLowerCase();
  const city = String(filters.city ?? "").trim().toLowerCase();
  const priceType = String(filters.price ?? "all").toLowerCase();
  const minPrice = toNumberOrNull(filters.minPrice);
  const maxPrice = toNumberOrNull(filters.maxPrice);
  const dateFrom = String(filters.from ?? "").trim();
  const dateTo = String(filters.to ?? "").trim();

  const filtered = events.filter((event) => {
    const matchesKeyword =
      !keyword ||
      event.title.toLowerCase().includes(keyword) ||
      event.venue.toLowerCase().includes(keyword);
    const matchesCategory =
      !category ||
      event.categorySlug.toLowerCase() === category ||
      event.category.toLowerCase() === category;
    const matchesCity = !city || event.city.toLowerCase().includes(city);

    const isFree = event.price === 0;
    const matchesPriceType =
      priceType === "free"
        ? isFree
        : priceType === "paid"
          ? !isFree
          : true;
    const matchesMinPrice = minPrice === null || event.price >= minPrice;
    const matchesMaxPrice = maxPrice === null || event.price <= maxPrice;
    const matchesDateFrom = !dateFrom || event.dateTime >= dateFrom;
    const matchesDateTo = !dateTo || event.dateTime <= dateTo;

    return (
      matchesKeyword &&
      matchesCategory &&
      matchesCity &&
      matchesPriceType &&
      matchesMinPrice &&
      matchesMaxPrice &&
      matchesDateFrom &&
      matchesDateTo
    );
  });

  const requestedPageSize = Number(filters.pageSize);
  const pageSize =
    Number.isFinite(requestedPageSize) && requestedPageSize > 0
      ? Math.floor(requestedPageSize)
      : DEFAULT_PAGE_SIZE;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const requestedPage = Math.max(1, Math.floor(Number(filters.page)) || 1);
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * pageSize;

  return {
    events: filtered.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages,
  };
}

/**
 * Returns one event by id, or null when it does not exist.
 *
 * @param {string} id - Event id from the URL.
 * @returns {Promise<object|null>}
 */
export async function getEventById(id) {
  await simulateRequest();
  const eventId = String(id ?? "").trim();
  if (!eventId) return null;
  return events.find((event) => event.id === eventId) ?? null;
}

/**
 * Returns the events whose ids were saved locally.
 *
 * @returns {Promise<object[]>}
 */
export async function getSavedEvents() {
  await simulateRequest();
  const savedIds = readStoredIds(SAVED_IDS_KEY);
  return events.filter((event) => savedIds.includes(event.id));
}

/**
 * Returns the event ids the visitor saved.
 *
 * @returns {Promise<string[]>}
 */
export async function getSavedIds() {
  await simulateRequest();
  return readStoredIds(SAVED_IDS_KEY);
}

/**
 * Returns the event ids the visitor marked as attending.
 *
 * @returns {Promise<string[]>}
 */
export async function getAttendingIds() {
  await simulateRequest();
  return readStoredIds(ATTENDING_IDS_KEY);
}

async function updateStoredIds(key, eventId, enabled, storageErrorMessage) {
  await simulateRequest();
  const id = String(eventId ?? "").trim();
  if (!id) {
    throw new Error("A valid event id is required.");
  }
  if (!events.some((event) => event.id === id)) {
    throw new Error("This event no longer exists.");
  }

  const currentIds = readStoredIds(key);
  const nextIds = enabled
    ? Array.from(new Set([...currentIds, id]))
    : currentIds.filter((storedId) => storedId !== id);

  if (!writeStoredIds(key, nextIds)) {
    throw new Error(storageErrorMessage);
  }
  return nextIds;
}

/**
 * Saves or removes a saved event and returns the updated id list.
 *
 * @param {string} eventId - Id of the event to update.
 * @param {boolean} saved - true to save, false to remove.
 * @returns {Promise<string[]>}
 */
export async function setSaved(eventId, saved) {
  return updateStoredIds(
    SAVED_IDS_KEY,
    eventId,
    saved,
    "Could not update saved events. Browser storage is unavailable."
  );
}

/**
 * Marks or unmarks an event as attending and returns the updated id list.
 *
 * @param {string} eventId - Id of the event to update.
 * @param {boolean} attending - true to mark as attending, false to remove.
 * @returns {Promise<string[]>}
 */
export async function setAttending(eventId, attending) {
  return updateStoredIds(
    ATTENDING_IDS_KEY,
    eventId,
    attending,
    "Could not save attendance. Browser storage is unavailable."
  );
}

/**
 * Returns the itinerary items stored by the itinerary pages.
 *
 * @returns {Promise<object[]>}
 */
export async function getItineraryItems() {
  await simulateRequest();
  return getItinerary();
}
