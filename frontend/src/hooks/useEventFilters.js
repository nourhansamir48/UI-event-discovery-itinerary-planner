import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

const FILTER_KEYS = [
  "q",
  "category",
  "city",
  "price",
  "minPrice",
  "maxPrice",
  "from",
  "to",
  "page",
];

const PRICE_TYPES = ["all", "free", "paid"];

const DEFAULT_FILTERS = {
  q: "",
  category: "",
  city: "",
  price: "all",
  minPrice: "",
  maxPrice: "",
  from: "",
  to: "",
  page: 1,
};

function toCleanString(value) {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function sanitizePrice(value) {
  const text = toCleanString(value);
  if (!text) return "";
  const number = Number(text);
  if (!Number.isFinite(number) || number < 0) return "";
  return String(number);
}

function sanitizeDate(value) {
  const text = toCleanString(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return "";
  const date = new Date(`${text}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10) === text ? text : "";
}

function sanitizePage(value) {
  const text = toCleanString(value);
  if (!text) return 1;
  const number = Number(text);
  return Number.isInteger(number) && number >= 1 ? number : 1;
}

function sanitizeFilters(input) {
  const source = input && typeof input === "object" ? input : {};

  const q = toCleanString(source.q);
  const rawCategory = toCleanString(source.category).toLowerCase();
  const category = rawCategory === "all" ? "" : rawCategory;
  const city = toCleanString(source.city);
  const rawPrice = toCleanString(source.price).toLowerCase();
  const price = PRICE_TYPES.includes(rawPrice) ? rawPrice : "all";

  let minPrice = sanitizePrice(source.minPrice);
  let maxPrice = sanitizePrice(source.maxPrice);
  if (
    minPrice !== "" &&
    maxPrice !== "" &&
    Number(minPrice) > Number(maxPrice)
  ) {
    minPrice = "";
    maxPrice = "";
  }

  let from = sanitizeDate(source.from);
  let to = sanitizeDate(source.to);
  if (from && to && from > to) {
    from = "";
    to = "";
  }

  return {
    q,
    category,
    city,
    price,
    minPrice,
    maxPrice,
    from,
    to,
    page: sanitizePage(source.page),
  };
}

function parseFilters(searchParams) {
  return sanitizeFilters({
    q: searchParams.get("q"),
    category: searchParams.get("category"),
    city: searchParams.get("city"),
    price: searchParams.get("price"),
    minPrice: searchParams.get("minPrice"),
    maxPrice: searchParams.get("maxPrice"),
    from: searchParams.get("from"),
    to: searchParams.get("to"),
    page: searchParams.get("page"),
  });
}

function buildSearchParams(input) {
  const filters = sanitizeFilters(input);
  const params = new URLSearchParams();

  if (filters.q) params.set("q", filters.q);
  if (filters.category) params.set("category", filters.category);
  if (filters.city) params.set("city", filters.city);
  if (filters.price !== "all") params.set("price", filters.price);
  if (filters.minPrice !== "") params.set("minPrice", filters.minPrice);
  if (filters.maxPrice !== "") params.set("maxPrice", filters.maxPrice);
  if (filters.from) params.set("from", filters.from);
  if (filters.to) params.set("to", filters.to);
  if (filters.page > 1) params.set("page", String(filters.page));

  return params;
}

/**
 * Stores Explore's filters in the URL query string.
 *
 * Supported params are q, category, city, price (all|free|paid), minPrice,
 * maxPrice, from, to and page. Default values are left out of the URL.
 * Values are sanitized on read: page must be an integer >= 1, prices must be
 * numbers >= 0, and reversed price or date pairs are ignored.
 *
 * Keyword typing flow: keep the search input's text in local state in the page
 * for instant feedback, pass it through useDebounce, then call
 * setFilter("q", debouncedValue) when the debounced value changes. That uses
 * history replace so each keystroke does not create a Back/Forward entry.
 * Explicit changes (category, city, price, dates, page) push a history entry
 * so Back and Forward move between filter states.
 *
 * @returns {{
 *   filters: {q: string, category: string, city: string, price: "all"|"free"|"paid", minPrice: string, maxPrice: string, from: string, to: string, page: number},
 *   setFilter: (name: string, value: string|number) => void,
 *   setFilters: (updates: object, options?: {replace?: boolean}) => void,
 *   clearFilters: () => void,
 *   activeCount: number
 * }}
 *
 * @example
 * const { filters, setFilter, clearFilters, activeCount } = useEventFilters();
 * const debouncedSearch = useDebounce(search, 300);
 *
 * useEffect(() => {
 *   if (debouncedSearch !== filters.q) setFilter("q", debouncedSearch);
 * }, [debouncedSearch, filters.q, setFilter]);
 */
export default function useEventFilters() {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramsKey = searchParams.toString();

  const filters = useMemo(
    () => parseFilters(new URLSearchParams(paramsKey)),
    [paramsKey]
  );

  const activeCount = useMemo(() => {
    let count = 0;
    if (filters.q) count += 1;
    if (filters.category) count += 1;
    if (filters.city) count += 1;
    if (filters.price !== "all") count += 1;
    if (filters.minPrice !== "") count += 1;
    if (filters.maxPrice !== "") count += 1;
    if (filters.from) count += 1;
    if (filters.to) count += 1;
    return count;
  }, [filters]);

  const updateFilters = useCallback(
    (updates, options = {}) => {
      if (!updates || typeof updates !== "object") return;
      const replace = Boolean(options.replace);

      setSearchParams(
        (previousParams) => {
          const currentFilters = parseFilters(previousParams);
          const nextFilters = { ...currentFilters, ...updates };
          const changesFilter = Object.keys(updates).some(
            (key) => FILTER_KEYS.includes(key) && key !== "page"
          );

          if (changesFilter) {
            nextFilters.page = 1;
          }

          return buildSearchParams(sanitizeFilters(nextFilters));
        },
        { replace }
      );
    },
    [setSearchParams]
  );

  const setFilter = useCallback(
    (name, value) => {
      if (!FILTER_KEYS.includes(name)) return;
      updateFilters({ [name]: value }, { replace: name === "q" });
    },
    [updateFilters]
  );

  const setFilters = useCallback(
    (updates, options = {}) => {
      updateFilters(updates, options);
    },
    [updateFilters]
  );

  const clearFilters = useCallback(() => {
    setSearchParams(buildSearchParams(DEFAULT_FILTERS), { replace: false });
  }, [setSearchParams]);

  return { filters, setFilter, setFilters, clearFilters, activeCount };
}
