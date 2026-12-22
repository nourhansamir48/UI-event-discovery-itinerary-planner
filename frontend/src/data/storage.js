const USERS_KEY = "gatherUsers";
const CURRENT_USER_KEY = "gatherCurrentUser";
const ITINERARY_KEY = "gatherItinerary";
const THEME_KEY = "gatherTheme";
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

export async function fetchItinerary(...args) {
  const service = await import("../services/itineraryService.js");
  return service.fetchItinerary(...args);
}

export async function fetchItineraryItem(...args) {
  const service = await import("../services/itineraryService.js");
  return service.fetchItineraryItem(...args);
}

export async function createItineraryItem(...args) {
  const service = await import("../services/itineraryService.js");
  return service.createItineraryItem(...args);
}

export async function updateItineraryItem(...args) {
  const service = await import("../services/itineraryService.js");
  return service.updateItineraryItem(...args);
}

export async function deleteItineraryItem(...args) {
  const service = await import("../services/itineraryService.js");
  return service.deleteItineraryItem(...args);
}

export async function reorderItineraryItems(...args) {
  const service = await import("../services/itineraryService.js");
  return service.reorderItineraryItems(...args);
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
