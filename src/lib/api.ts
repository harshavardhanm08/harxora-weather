import type { AirQuality, Place, WeatherData } from './types';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const AIR_QUALITY_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const REVERSE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

export const DEFAULT_PLACE: Place = {
  id: 'visakhapatnam',
  name: 'Visakhapatnam',
  region: 'Andhra Pradesh',
  country: 'India',
  latitude: 17.6868,
  longitude: 83.2185,
  timezone: 'Asia/Kolkata',
};

interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
  timezone?: string;
}

export function parsePlaces(json: unknown): Place[] {
  const results = (json as { results?: GeocodingResult[] } | null)?.results;
  if (!Array.isArray(results)) return [];
  return results
    .filter((r) => typeof r?.name === 'string' && Number.isFinite(r.latitude) && Number.isFinite(r.longitude))
    .map((r) => ({
      id: String(r.id),
      name: r.name,
      region: r.admin1 ?? '',
      country: r.country ?? '',
      latitude: r.latitude,
      longitude: r.longitude,
      timezone: r.timezone,
    }));
}

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  const q = query.trim().slice(0, 80);
  if (q.length < 2) return [];
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(q)}&count=8&language=en&format=json`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`City search failed (${res.status})`);
  return parsePlaces(await res.json());
}

interface ForecastResponse {
  timezone: string;
  utc_offset_seconds: number;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    pressure_msl: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    wind_gusts_10m: number;
  };
  hourly: {
    time: string[];
    temperature_2m: (number | null)[];
    weather_code: (number | null)[];
    precipitation_probability: (number | null)[];
    is_day: (number | null)[];
    uv_index: (number | null)[];
    visibility: (number | null)[];
  };
  daily: {
    time: string[];
    weather_code: (number | null)[];
    temperature_2m_max: (number | null)[];
    temperature_2m_min: (number | null)[];
    sunrise: string[];
    sunset: string[];
    uv_index_max: (number | null)[];
    precipitation_probability_max: (number | null)[];
    wind_speed_10m_max: (number | null)[];
  };
}

const num = (v: number | null | undefined, fallback = 0): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : fallback;
const numOrNull = (v: number | null | undefined): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null;

/** Turn the raw Open-Meteo payload into the app's shape. Pure — unit tested. */
export function parseForecast(json: ForecastResponse, place: Place, fetchedAt = Date.now()): WeatherData {
  const c = json.current;
  const hourlyAll = json.hourly.time.map((time, i) => ({
    time,
    temperatureC: num(json.hourly.temperature_2m[i]),
    weatherCode: num(json.hourly.weather_code[i]),
    precipProbability: numOrNull(json.hourly.precipitation_probability[i]),
    isDay: num(json.hourly.is_day[i], 1) === 1,
    uvIndex: numOrNull(json.hourly.uv_index[i]),
    visibilityM: numOrNull(json.hourly.visibility[i]),
  }));
  // Next 24 hours starting from the current hour.
  const startIdx = Math.max(0, hourlyAll.findIndex((h) => h.time >= c.time.slice(0, 13)));
  const hourly = hourlyAll.slice(startIdx, startIdx + 24);

  const daily = json.daily.time.map((date, i) => ({
    date,
    weatherCode: num(json.daily.weather_code[i]),
    tempMaxC: num(json.daily.temperature_2m_max[i]),
    tempMinC: num(json.daily.temperature_2m_min[i]),
    sunrise: json.daily.sunrise[i] ?? '',
    sunset: json.daily.sunset[i] ?? '',
    uvIndexMax: numOrNull(json.daily.uv_index_max[i]),
    precipProbabilityMax: numOrNull(json.daily.precipitation_probability_max[i]),
    windMaxKmh: numOrNull(json.daily.wind_speed_10m_max[i]),
  }));

  return {
    place,
    timezone: json.timezone,
    utcOffsetSeconds: json.utc_offset_seconds,
    current: {
      time: c.time,
      temperatureC: num(c.temperature_2m),
      feelsLikeC: num(c.apparent_temperature),
      humidity: num(c.relative_humidity_2m),
      precipitationMm: num(c.precipitation),
      weatherCode: num(c.weather_code),
      isDay: c.is_day === 1,
      pressureHpa: num(c.pressure_msl),
      windKmh: num(c.wind_speed_10m),
      windDirectionDeg: num(c.wind_direction_10m),
      windGustKmh: num(c.wind_gusts_10m),
    },
    hourly,
    daily,
    airQuality: null,
    fetchedAt,
  };
}

export function parseAirQuality(json: unknown): AirQuality | null {
  const cur = (json as { current?: Record<string, number | null> } | null)?.current;
  if (!cur) return null;
  return {
    usAqi: numOrNull(cur.us_aqi),
    europeanAqi: numOrNull(cur.european_aqi),
    pm25: numOrNull(cur.pm2_5),
    pm10: numOrNull(cur.pm10),
  };
}

export async function fetchWeather(place: Place, signal?: AbortSignal): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
    hourly: 'temperature_2m,weather_code,precipitation_probability,is_day,uv_index,visibility',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,wind_speed_10m_max',
    timezone: 'auto',
    forecast_days: '7',
  });
  const res = await fetch(`${FORECAST_URL}?${params}`, { signal });
  if (!res.ok) throw new Error(`Weather request failed (${res.status})`);
  const data = parseForecast((await res.json()) as ForecastResponse, place);

  // Air quality is a bonus card — never let it break the forecast.
  try {
    const aqParams = new URLSearchParams({
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      current: 'us_aqi,european_aqi,pm2_5,pm10',
      timezone: 'auto',
    });
    const aqRes = await fetch(`${AIR_QUALITY_URL}?${aqParams}`, { signal });
    if (aqRes.ok) data.airQuality = parseAirQuality(await aqRes.json());
  } catch {
    data.airQuality = null;
  }
  return data;
}

/** Keyless reverse geocoding for the "my location" button. */
export async function reverseGeocode(latitude: number, longitude: number, signal?: AbortSignal): Promise<Place> {
  const fallback: Place = {
    id: `geo-${latitude.toFixed(3)}-${longitude.toFixed(3)}`,
    name: 'My location',
    region: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
    country: '',
    latitude,
    longitude,
  };
  try {
    const url = `${REVERSE_URL}?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;
    const res = await fetch(url, { signal });
    if (!res.ok) return fallback;
    const json = (await res.json()) as { city?: string; locality?: string; principalSubdivision?: string; countryName?: string };
    const name = json.city || json.locality;
    if (!name) return fallback;
    return {
      ...fallback,
      name,
      region: json.principalSubdivision ?? '',
      country: json.countryName ?? '',
    };
  } catch {
    return fallback;
  }
}
