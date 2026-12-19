/**
 * TEMPORARY - replace with Norhan's eventsService/itineraryService when merged. Same signatures.
 *
 * This shim wraps the static gatherData with a small simulated network delay so the
 * Phase 4 pages can be built before the API exists. It also reads the saved-event ids
 * and the itinerary items that are stored locally by the rest of the app.
 */

import { events } from "../data/gatherData";
import { getItinerary } from "../data/storage";

const SHIM_DELAY_MS = 300;
const DEFAULT_PAGE_SIZE = 4;
const SHIM_FAILURE_KEY = "gather:shimFail";
const SAVED_IDS_KEY = "gather:savedEventIds";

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

function readSavedIds() {
  try {
    const raw = localStorage.getItem(SAVED_IDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id) => typeof id === "string");
  } catch {
    return [];
  }
}

function toNumberOrNull(value) {
  if (value === "" || value === null || value === undefined) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

/**
 * Returns one page of events that match the supplied filters.
 *
 * @param {object} [filters] - { q, category, city, priceType, minPrice, maxPrice, dateFrom, dateTo, page }
 * @returns {Promise<{events: object[], total: number, page: number, pageSize: number, totalPages: number}>}
 */
export async function getEvents(filters = {}) {
  await simulateRequest();

  const keyword = String(filters.q ?? "").trim().toLowerCase();
  const category = String(filters.category ?? "").trim().toLowerCase();
  const city = String(filters.city ?? "").trim().toLowerCase();
  const priceType = String(filters.priceType ?? "all").toLowerCase();
  const minPrice = toNumberOrNull(filters.minPrice);
  const maxPrice = toNumberOrNull(filters.maxPrice);
  const dateFrom = String(filters.dateFrom ?? "").trim();
  const dateTo = String(filters.dateTo ?? "").trim();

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
  const savedIds = readSavedIds();
  return events.filter((event) => savedIds.includes(event.id));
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
