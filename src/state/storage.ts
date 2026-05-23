const RATINGS_KEY = 'mundial2026.ratings';
const VERSION_KEY = 'mundial2026.version';
const SCHEMA_VERSION = '3';

export function saveRatings(ratings: Record<string, number>): void {
  try {
    localStorage.setItem(VERSION_KEY, SCHEMA_VERSION);
    localStorage.setItem(RATINGS_KEY, JSON.stringify(ratings));
  } catch {
    // storage may be unavailable
  }
}

export function loadRatings(): Record<string, number> | null {
  try {
    const version = localStorage.getItem(VERSION_KEY);
    if (version !== SCHEMA_VERSION) return null;
    const raw = localStorage.getItem(RATINGS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
