const USERS_KEY = "gatherUsers";
const CURRENT_USER_KEY = "gatherCurrentUser";
const ITINERARY_KEY = "gatherItinerary";
const THEME_KEY = "gatherTheme";
const ASYNC_DELAY_MS = 120;
const pendingOperations = new Map();

export function getStoredTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function applyTheme(theme) {
  const normalized = theme === "dark" ? "dark" : "light";
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = normalized;
  }
  if (typeof window !== "undefined" && typeof CustomEvent === "function") {
    window.dispatchEvent(
      new CustomEvent("gather-theme-change", { detail: normalized })
    );
  }
  return normalized;
}

export function saveTheme(theme) {
  const normalized = theme === "dark" ? "dark" : "light";
  try {
    localStorage.setItem(THEME_KEY, normalized);
  } catch {
    // Ignore storage quota errors and still apply theme in memory.
  }
  return applyTheme(normalized);
}

export function toggleStoredTheme() {
  const current =
    typeof document !== "undefined" && document.documentElement.dataset.theme
      ? document.documentElement.dataset.theme
      : getStoredTheme();
  return saveTheme(current === "dark" ? "light" : "dark");
}

export function startOptimisticOperation(opId, runner) {
  if (pendingOperations.has(opId)) {
    return pendingOperations.get(opId);
  }
  const promise = Promise.resolve()
    .then(runner)
    .finally(() => {
      setTimeout(() => {
        pendingOperations.delete(opId);
      }, 5000);
    });
  pendingOperations.set(opId, promise);
  return promise;
}

export function getPendingOperation(opId) {
  return pendingOperations.get(opId) || null;
}

export const getUsers = () =>
  JSON.parse(localStorage.getItem(USERS_KEY)) || [];

export const saveUsers = (users) =>
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

export const setCurrentUser = (user) =>
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));

export const getItinerary = () => {
  try {
    const raw = localStorage.getItem(ITINERARY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const saveItinerary = (items) =>
  localStorage.setItem(ITINERARY_KEY, JSON.stringify(items));

function delay(ms = ASYNC_DELAY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readItineraryStrict() {
  try {
    const raw = localStorage.getItem(ITINERARY_KEY);
    if (raw === null || raw === "") {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (
      !Array.isArray(parsed) ||
      !parsed.every(
        (entry) => entry && typeof entry === "object" && !Array.isArray(entry)
      )
    ) {
      throw new Error("Invalid itinerary data format.");
    }
    return parsed;
  } catch {
    throw new Error(
      "Unable to load your itinerary. Saved data appears corrupted or storage is unavailable."
    );
  }
}

function assertValidPayload(itemData) {
  if (
    !itemData ||
    typeof itemData !== "object" ||
    !itemData.eventId ||
    !itemData.date ||
    !itemData.startTime ||
    !itemData.endTime
  ) {
    throw new Error("Please complete all required itinerary fields.");
  }
}

function writeItineraryStrict(items) {
  try {
    localStorage.setItem(ITINERARY_KEY, JSON.stringify(items));
  } catch {
    throw new Error(
      "Unable to save changes. Browser storage may be full or unavailable."
    );
  }
}

function generateItineraryId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/*
 * Async CRUD helpers currently persist via localStorage because no backend API
 * service exists in the project yet. Once the backend team provides the API
 * service, these functions can be swapped to call the real endpoints.
 */

export async function fetchItinerary() {
  await delay();
  return readItineraryStrict();
}

export async function fetchItineraryItem(id) {
  const items = await fetchItinerary();
  return items.find((item) => String(item.id) === String(id)) || null;
}

export async function createItineraryItem(itemData) {
  await delay();
  assertValidPayload(itemData);
  const items = readItineraryStrict();
  const now = new Date().toISOString();
  const newItem = {
    ...itemData,
    id: generateItineraryId(),
    createdAt: now,
    updatedAt: now,
  };
  writeItineraryStrict([...items, newItem]);
  return newItem;
}

export async function updateItineraryItem(id, itemData) {
  await delay();
  assertValidPayload(itemData);
  const items = readItineraryStrict();
  const existingIndex = items.findIndex((item) => String(item.id) === String(id));
  if (existingIndex === -1) {
    throw new Error("Itinerary event not found.");
  }
  const existing = items[existingIndex];
  const updatedItem = {
    ...existing,
    ...itemData,
    id: existing.id,
    createdAt: existing.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const nextItems = items.map((item, idx) =>
    idx === existingIndex ? updatedItem : item
  );
  writeItineraryStrict(nextItems);
  return updatedItem;
}

export async function deleteItineraryItem(id) {
  await delay();
  const items = readItineraryStrict();
  const exists = items.some((item) => String(item.id) === String(id));
  if (!exists) {
    throw new Error("Itinerary event not found.");
  }
  const nextItems = items.filter((item) => String(item.id) !== String(id));
  writeItineraryStrict(nextItems);
  return id;
}

export async function reorderItineraryItems(nextItems) {
  await delay();
  if (!Array.isArray(nextItems)) {
    throw new Error("Invalid itinerary order payload.");
  }
  const now = new Date().toISOString();
  const normalized = nextItems.map((item) => {
    assertValidPayload(item);
    return {
      ...item,
      updatedAt: now,
    };
  });
  writeItineraryStrict(normalized);
  return normalized;
}

export function timeToMinutes(timeStr) {
  if (typeof timeStr !== "string") return NaN;
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(timeStr.trim());
  if (!match) return NaN;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function formatTime12h(timeStr) {
  const mins = timeToMinutes(timeStr);
  if (Number.isNaN(mins)) return timeStr || "";
  const hours24 = Math.floor(mins / 60);
  const minutes = mins % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  return `${hours12}:${String(minutes).padStart(2, "0")} ${period}`;
}

export function formatTimeRange(startTime, endTime) {
  if (!startTime && !endTime) return "";
  if (!endTime) return formatTime12h(startTime);
  if (!startTime) return formatTime12h(endTime);
  return `${formatTime12h(startTime)} – ${formatTime12h(endTime)}`;
}

export function isValidDateString(dateStr) {
  if (typeof dateStr !== "string") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatDayHeader(dateStr) {
  if (!isValidDateString(dateStr)) {
    return {
      kicker: "SCHEDULED DAY",
      title: dateStr || "Unscheduled",
      shortDate: dateStr || "",
    };
  }
  const [year, month, day] = dateStr.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const weekday = date.toLocaleDateString("en-US", { weekday: "long" });
  const monthDay = date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });
  const title = date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const shortDate = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  return {
    kicker: `${weekday.toUpperCase()}, ${monthDay.toUpperCase()}`,
    title,
    shortDate,
  };
}

export function itemsOverlap(a, b) {
  if (!a || !b || !a.date || !b.date || a.date !== b.date) {
    return false;
  }
  const startA = timeToMinutes(a.startTime);
  const endA = timeToMinutes(a.endTime);
  const startB = timeToMinutes(b.startTime);
  const endB = timeToMinutes(b.endTime);
  if (
    Number.isNaN(startA) ||
    Number.isNaN(endA) ||
    Number.isNaN(startB) ||
    Number.isNaN(endB)
  ) {
    return false;
  }
  if (endA <= startA || endB <= startB) {
    return false;
  }
  return startA < endB && startB < endA;
}

export function findConflictsForItem(items, candidate, excludeId = null) {
  if (!Array.isArray(items) || !candidate) return [];
  return items.filter((item) => {
    if (excludeId !== null && excludeId !== undefined && String(item.id) === String(excludeId)) {
      return false;
    }
    return itemsOverlap(candidate, item);
  });
}

export function buildConflictMap(items) {
  const map = {};
  if (!Array.isArray(items)) return map;
  for (const item of items) {
    map[item.id] = findConflictsForItem(items, item, item.id);
  }
  return map;
}
