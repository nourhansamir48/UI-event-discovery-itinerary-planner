import { useCallback, useEffect, useRef, useState } from "react";

const DEFAULT_ERROR_MESSAGE = "Something went wrong. Please try again.";

function toReadableMessage(error) {
  if (error instanceof TypeError) {
    return "Could not reach the server. Check your connection and try again.";
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  if (typeof error === "string" && error.trim()) {
    return error;
  }

  return DEFAULT_ERROR_MESSAGE;
}

/**
 * Runs an async function and tracks its data, loading and error state.
 *
 * `asyncFn` is kept in a ref so passing an inline arrow function does not
 * refetch on every render. A request runs on mount, whenever an item in
 * `deps` changes, or when `retry()` is called. Each run gets its own abort
 * signal and ignore flag, so a slow older response cannot overwrite a newer one.
 *
 * @template T
 * @param {(signal: AbortSignal) => Promise<T>} asyncFn - Loader to run. It can use the signal to cancel a real fetch, or ignore it.
 * @param {Array<unknown>} [deps=[]] - Values that should start a new request when they change.
 * @returns {{data: T|null, loading: boolean, error: string|null, retry: () => void}}
 *
 * @example
 * const { data, loading, error, retry } = useFetch(
 *   () => fetchEvents(filters),
 *   [filters.q, filters.page]
 * );
 */
export default function useFetch(asyncFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const asyncFnRef = useRef(asyncFn);

  // Keep the latest function without making its identity an effect dependency.
  useEffect(() => {
    asyncFnRef.current = asyncFn;
  });

  useEffect(() => {
    let ignore = false;
    const controller = new AbortController();

    async function run() {
      setLoading(true);
      setError(null);
      setData(null);

      try {
        const result = await asyncFnRef.current(controller.signal);
        if (ignore || controller.signal.aborted) return;
        setData(result);
      } catch (caughtError) {
        if (ignore || controller.signal.aborted) return;

        if (import.meta.env.DEV) {
          console.error("useFetch request failed:", caughtError);
        }

        setError(toReadableMessage(caughtError));
        setData(null);
      } finally {
        if (!ignore && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    run();

    return () => {
      ignore = true;
      controller.abort();
    };
    // The caller owns deps; spreading is intentional so each entry plus retryCount triggers a run.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, retryCount]);

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1);
  }, []);

  return { data, loading, error, retry };
}
