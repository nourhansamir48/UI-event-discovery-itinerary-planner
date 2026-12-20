import { apiRequest } from "./api.js";
import { getEventById } from "./eventsService.js";
import { isValidDateString, timeToMinutes } from "../data/storage.js";

const DEFAULT_USER_ID = "demo-user";

async function validateItem(item) {
  if (
    !item.eventId ||
    !item.date ||
    !item.startTime ||
    !item.endTime ||
    !item.timeZone
  ) {
    throw new Error("Please complete all required fields.");
  }

  if (!isValidDateString(item.date)) {
    throw new Error("Invalid date.");
  }

  const start = timeToMinutes(item.startTime);
  const end = timeToMinutes(item.endTime);

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    throw new Error("Invalid time.");
  }

  if (end <= start) {
    throw new Error("End time must be after start time.");
  }

  if (!(await getEventById(item.eventId))) {
    throw new Error("Event not found.");
  }
}

export async function fetchItinerary(userId = DEFAULT_USER_ID) {
  const query = new URLSearchParams({ userId });

  return apiRequest(`/itinerary?${query}`);
}

export async function fetchItineraryItem(id, userId = DEFAULT_USER_ID) {
  if (!id) return null;

  try {
    const item = await apiRequest(`/itinerary/${encodeURIComponent(id)}`);

    return item.userId === userId ? item : null;
  } catch (error) {
    if (error.status === 404) {
      return null;
    }

    throw error;
  }
}

export async function createItineraryItem(itemData, userId = DEFAULT_USER_ID) {
  await validateItem(itemData);

  const now = new Date().toISOString();

  const newItem = {
    eventId: itemData.eventId,
    userId,
    date: itemData.date,
    startTime: itemData.startTime,
    endTime: itemData.endTime,
    timeZone: itemData.timeZone,
    notes: itemData.notes || "",
    createdAt: now,
    updatedAt: now,
  };

  return apiRequest("/itinerary", {
    method: "POST",
    body: JSON.stringify(newItem),
  });
}

export async function updateItineraryItem(
  id,
  itemData,
  userId = DEFAULT_USER_ID,
) {
  const existingItem = await fetchItineraryItem(id, userId);

  if (!existingItem) {
    throw new Error("Itinerary item not found.");
  }

  const updatedItem = {
    ...existingItem,
    ...itemData,
    id: existingItem.id,
    userId: existingItem.userId,
    createdAt: existingItem.createdAt,
    updatedAt: new Date().toISOString(),
  };

  await validateItem(updatedItem);

  return apiRequest(`/itinerary/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(updatedItem),
  });
}

export async function deleteItineraryItem(id, userId = DEFAULT_USER_ID) {
  const item = await fetchItineraryItem(id, userId);

  if (!item) {
    throw new Error("Itinerary item not found.");
  }

  await apiRequest(`/itinerary/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });

  return id;
}
