import { useEffect, useState } from "react";

/**
 * Returns a delayed copy of a fast-changing value. The returned value only
 * changes after the input has stayed still for `delay` milliseconds.
 *
 * @template T
 * @param {T} value - The value to debounce, such as a search input.
 * @param {number} [delay=300] - Delay in milliseconds before the value updates.
 * @returns {T} The debounced value.
 *
 * @example
 * const [search, setSearch] = useState("");
 * const debouncedSearch = useDebounce(search, 300);
 */
export default function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timerId);
  }, [value, delay]);

  return debouncedValue;
}
