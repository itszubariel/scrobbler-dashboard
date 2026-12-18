interface CacheEntry {
  data: unknown;
  timestamp: number;
  ttl: number;
}

const memoryCache = new Map<string, any>();

const persistentCache = new Map<string, CacheEntry>();

export const CACHE_TTL = {
  NOW_PLAYING: 5 * 60 * 1000,
  RECENT_TRACKS: 5 * 60 * 1000,
  TOP_ARTISTS: 2 * 60 * 60 * 1000,
  TOP_TRACKS: 2 * 60 * 60 * 1000,
  TOP_ALBUMS: 2 * 60 * 60 * 1000,
  TASTE: 2 * 60 * 60 * 1000,
  PERSONALITY: 6 * 60 * 60 * 1000,
  DISCOVERY: 6 * 60 * 60 * 1000,
};

function getFromLocalStorage(key: string): CacheEntry | null {
  try {
    const item = localStorage.getItem(`scrobbler_cache_${key}`);
    if (!item) return null;
    return JSON.parse(item);
  } catch {
    return null;
  }
}

function setToLocalStorage(key: string, entry: CacheEntry): void {
  try {
    localStorage.setItem(`scrobbler_cache_${key}`, JSON.stringify(entry));
  } catch {
  }
}

export function getMemoryCache<T>(key: string): T | null {
  return memoryCache.get(key) || null;
}

export function setMemoryCache<T>(key: string, data: T): void {
  memoryCache.set(key, data);
}

export function getCachedDataSync<T>(key: string): T | null {
  const now = Date.now();

  let cached: CacheEntry | undefined = persistentCache.get(key);

  if (!cached) {
    const fromStorage = getFromLocalStorage(key);
    if (fromStorage) {
      cached = fromStorage;
      persistentCache.set(key, fromStorage);
    }
  }

  if (cached && now - cached.timestamp < cached.ttl) {
    return cached.data as T;
  }

  return null;
}

export async function cachedFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttl: number,
): Promise<T> {
  const now = Date.now();

  let cached: CacheEntry | undefined = persistentCache.get(key);

  if (!cached) {
    const fromStorage = getFromLocalStorage(key);
    if (fromStorage) {
      cached = fromStorage;
      persistentCache.set(key, fromStorage);
    }
  }

  if (cached && now - cached.timestamp < cached.ttl) {
    return cached.data as T;
  }

  const data = await fetcher();
  const entry: CacheEntry = { data, timestamp: now, ttl };

  persistentCache.set(key, entry);
  setToLocalStorage(key, entry);

  return data;
}

export function clearCache() {
  memoryCache.clear();
  persistentCache.clear();
  try {
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith("scrobbler_cache_")) {
        localStorage.removeItem(key);
      }
    });
  } catch {
  }
}
