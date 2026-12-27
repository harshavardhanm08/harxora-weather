import type { Place, Units, WeatherData } from './types';

const RECENTS_KEY = 'harxora-weather:recents';
const CACHE_KEY = 'harxora-weather:last';
const UNITS_KEY = 'harxora-weather:units';
export const MAX_RECENTS = 6;

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked — the app works without persistence.
  }
}

/** Pure helper: newest first, de-duplicated by id, capped. */
export function addRecent(list: Place[], place: Place, max = MAX_RECENTS): Place[] {
  return [place, ...list.filter((p) => p.id !== place.id)].slice(0, max);
}

export function loadRecents(): Place[] {
  const list = read<Place[]>(RECENTS_KEY);
  return Array.isArray(list) ? list.filter((p) => p && typeof p.name === 'string') : [];
}

export function saveRecent(place: Place): Place[] {
  const next = addRecent(loadRecents(), place);
  write(RECENTS_KEY, next);
  return next;
}

export function loadCachedWeather(): WeatherData | null {
  const data = read<WeatherData>(CACHE_KEY);
  if (!data || !data.place || !data.current || !Array.isArray(data.daily)) return null;
  return data;
}

export function cacheWeather(data: WeatherData): void {
  write(CACHE_KEY, data);
}

export function loadUnits(): Units {
  return read<Units>(UNITS_KEY) === 'imperial' ? 'imperial' : 'metric';
}

export function saveUnits(units: Units): void {
  write(UNITS_KEY, units);
}
