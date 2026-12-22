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

export async function reorderItineraryItems(
  nextItems,
  userId = DEFAULT_USER_ID
) {
  if (!Array.isArray(nextItems)) {
    throw new Error("Invalid itinerary order.");
  }

  const current = await fetchItinerary(userId);
  const byId = new Map(current.map(item => [String(item.id), item]));
  const ids = new Set(nextItems.map(item => String(item.id)));

  if (
    ids.size !== nextItems.length ||
    ids.size !== byId.size ||
    [...ids].some(id => !byId.has(id))
  ) {
    throw new Error("Itinerary changed. Reload and try again.");
  }

  const changes = nextItems.map(next => {
    const previous = byId.get(String(next.id));

    if (
      !isValidDateString(next.date) ||
      (next.order != null &&
        (!Number.isInteger(next.order) || next.order < 0))
    ) {
      throw new Error("Invalid itinerary date or order.");
    }

    return { previous, next };
  }).filter(({ previous, next }) =>
    previous.date !== next.date ||
    previous.order !== next.order
  );

  const attempted = [];

  try {
    for (const change of changes) {
      attempted.push(change);

      await updateItineraryItem(
        change.next.id,
        {
          date: change.next.date,
          order: change.next.order ?? null
        },
        userId
      );
    }
  } catch (error) {
    const results = await Promise.allSettled(
      attempted.map(({ previous }) =>
        updateItineraryItem(
          previous.id,
          {
            date: previous.date,
            order: previous.order ?? null
          },
          userId
        )
      )
    );

    if (results.some(result => result.status === "rejected")) {
      throw new Error("Order save failed. Reload to verify saved changes.");
    }

    throw error;
  }

  return nextItems;
}
