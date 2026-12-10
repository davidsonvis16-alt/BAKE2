/** Recent menu searches, kept per browser. Storage can be unavailable, so every access is guarded. */
const KEY = 'bm:recent-searches';
const MAX = 6;

export function loadSearchHistory(): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter((q): q is string => typeof q === 'string').slice(0, MAX) : [];
  } catch {
    return [];
  }
}

function store(list: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* keep working without persistence */
  }
  return list;
}

export function saveSearch(query: string): string[] {
  const q = query.trim();
  const rest = loadSearchHistory().filter((h) => h.toLowerCase() !== q.toLowerCase());
  return store([q, ...rest].slice(0, MAX));
}

export function clearSearchHistory(): string[] {
  return store([]);
}
