const API_BASE_URL = import.meta.env?.VITE_API_URL || "http://localhost:3001";

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response;

  try {
    response = await fetch(API_BASE_URL.replace(/\/+$/, "") + path, {
      ...options,
      headers,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new Error("Unable to connect to the server.");
  }

  if (!response.ok) {
    const error = new Error(`Request failed with status ${response.status}`);

    error.status = response.status;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}
