const PREFIX = 'stocksphere:';

export function storageGet(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function storageSet(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // ignore quota/storage errors
  }
}

export function storageRemove(key) {
  try { localStorage.removeItem(PREFIX + key); } catch { /* ignore */ }
}
