import { apiRequest } from "./api.js";

const DEFAULT_PAGE_SIZE = 4;

function toNumberOrNull(value) {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export async function getAllEvents() {
  return apiRequest("/events");
}

export async function getEventById(id) {
  if (!id) return null;

  try {
    return await apiRequest(`/events/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error.status === 404) {
      return null;
    }

    throw error;
  }
}

export async function getEvents(filters = {}) {
  const events = await getAllEvents();

  const keyword = String(filters.q ?? "")
    .trim()
    .toLowerCase();
  const category = String(filters.category ?? "")
    .trim()
    .toLowerCase();
  const city = String(filters.city ?? "")
    .trim()
    .toLowerCase();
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

    const matchesPriceType =
      priceType === "free"
        ? event.price === 0
        : priceType === "paid"
          ? event.price !== 0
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

  const requestedPageSize = Math.floor(Number(filters.pageSize));

  const pageSize =
    Number.isFinite(requestedPageSize) && requestedPageSize > 0
      ? requestedPageSize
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
const DEFAULT_USER_ID = "demo-user";

async function getUserRecords(collection, userId) {
  const query = new URLSearchParams({ userId });

  return apiRequest(`/${collection}?${query}`);
}

async function getEventIds(collection, userId) {
  const records = await getUserRecords(collection, userId);

  return [...new Set(records.map((record) => record.eventId))];
}

async function setEventStatus(collection, eventId, enabled, userId) {
  if (!eventId || !userId) {
    throw new Error("Event ID and user ID are required.");
  }

  const records = await getUserRecords(collection, userId);

  const matchingRecords = records.filter(
    (record) => record.eventId === eventId,
  );

  if (enabled) {
    const event = await getEventById(eventId);

    if (!event) {
      throw new Error("Event not found.");
    }

    if (matchingRecords.length === 0) {
      await apiRequest(`/${collection}`, {
        method: "POST",
        body: JSON.stringify({
          eventId,
          userId,
        }),
      });
    }
  } else {
    for (const record of matchingRecords) {
      await apiRequest(`/${collection}/${encodeURIComponent(record.id)}`, {
        method: "DELETE",
      });
    }
  }

  return getEventIds(collection, userId);
}

export async function getSavedIds(userId = DEFAULT_USER_ID) {
  return getEventIds("saved-events", userId);
}

export async function getSavedEvents(userId = DEFAULT_USER_ID) {
  const [events, savedIds] = await Promise.all([
    getAllEvents(),
    getSavedIds(userId),
  ]);

  return events.filter((event) => savedIds.includes(event.id));
}

export async function setSaved(eventId, saved, userId = DEFAULT_USER_ID) {
  return setEventStatus("saved-events", eventId, saved, userId);
}

export async function getAttendingIds(userId = DEFAULT_USER_ID) {
  return getEventIds("attending-events", userId);
}

export async function setAttending(
  eventId,
  attending,
  userId = DEFAULT_USER_ID,
) {
  return setEventStatus("attending-events", eventId, attending, userId);
}
