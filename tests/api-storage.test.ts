import { describe, expect, it } from 'vitest';
import { DEFAULT_PLACE, parseAirQuality, parseForecast, parsePlaces } from '../src/lib/api';
import { addRecent } from '../src/lib/storage';
import type { Place } from '../src/lib/types';

const forecastFixture = {
  timezone: 'Asia/Kolkata',
  utc_offset_seconds: 19800,
  current: {
    time: '2026-12-27T11:15', temperature_2m: 29.1, relative_humidity_2m: 68,
    apparent_temperature: 32.4, is_day: 1, precipitation: 0, weather_code: 2,
    pressure_msl: 1014.2, wind_speed_10m: 13.7, wind_direction_10m: 45, wind_gusts_10m: 22.1,
  },
  hourly: {
    time: Array.from({ length: 48 }, (_, i) =>
      `2026-12-${27 + Math.floor(i / 24)}T${String(i % 24).padStart(2, '0')}:00`),
    temperature_2m: Array.from({ length: 48 }, () => 29),
    weather_code: Array.from({ length: 48 }, () => 2),
    precipitation_probability: Array.from({ length: 48 }, () => 10),
    is_day: Array.from({ length: 48 }, (_, i) => (i % 24 >= 6 && i % 24 < 18 ? 1 : 0)),
    uv_index: Array.from({ length: 48 }, () => 5),
    visibility: Array.from({ length: 48 }, () => 10000),
  },
  daily: {
    time: ['2026-12-27', '2026-12-28'],
    weather_code: [2, 61],
    temperature_2m_max: [31, 30],
    temperature_2m_min: [24, 23],
    sunrise: ['2026-12-27T06:28', '2026-12-28T06:28'],
    sunset: ['2026-12-27T17:52', '2026-12-28T17:53'],
    uv_index_max: [7.2, 5.1],
    precipitation_probability_max: [20, 70],
    wind_speed_10m_max: [18, 24],
  },
};

describe('parseForecast', () => {
  it('maps current conditions', () => {
    const data = parseForecast(forecastFixture, DEFAULT_PLACE, 123);
    expect(data.current.temperatureC).toBe(29.1);
    expect(data.current.isDay).toBe(true);
    expect(data.current.pressureHpa).toBe(1014.2);
    expect(data.fetchedAt).toBe(123);
    expect(data.timezone).toBe('Asia/Kolkata');
  });
  it('slices the next 24 hours from the current hour', () => {
    const data = parseForecast(forecastFixture, DEFAULT_PLACE);
    expect(data.hourly).toHaveLength(24);
    expect(data.hourly[0].time).toBe('2026-12-27T11:00');
    expect(data.hourly[23].time).toBe('2026-12-28T10:00');
  });
  it('maps daily rows', () => {
    const data = parseForecast(forecastFixture, DEFAULT_PLACE);
    expect(data.daily[0]).toMatchObject({ date: '2026-12-27', tempMaxC: 31, tempMinC: 24 });
    expect(data.daily[1].precipProbabilityMax).toBe(70);
  });
});

describe('parsePlaces and parseAirQuality', () => {
  it('maps geocoding results and drops malformed rows', () => {
    const places = parsePlaces({ results: [
      { id: 1, name: 'Hyderabad', latitude: 17.38, longitude: 78.48, admin1: 'Telangana', country: 'India' },
      { id: 2, name: 'Broken', latitude: Number.NaN, longitude: 0 },
    ] });
    expect(places).toHaveLength(1);
    expect(places[0]).toMatchObject({ name: 'Hyderabad', region: 'Telangana', country: 'India' });
  });
  it('returns empty list when there are no results', () => {
    expect(parsePlaces({})).toEqual([]);
    expect(parsePlaces(null)).toEqual([]);
  });
  it('maps air quality and tolerates missing data', () => {
    expect(parseAirQuality({ current: { us_aqi: 82, european_aqi: 45, pm2_5: 28, pm10: 54 } }))
      .toMatchObject({ usAqi: 82, pm25: 28 });
    expect(parseAirQuality({})).toBeNull();
    expect(parseAirQuality(null)).toBeNull();
  });
});

describe('addRecent', () => {
  const place = (id: string): Place => ({ id, name: id, region: '', country: '', latitude: 0, longitude: 0 });
  it('puts the newest first and de-duplicates', () => {
    const list = addRecent([place('a'), place('b')], place('b'));
    expect(list.map((p) => p.id)).toEqual(['b', 'a']);
  });
  it('caps the list at six', () => {
    let list: Place[] = [];
    for (let i = 0; i < 9; i++) list = addRecent(list, place(String(i)));
    expect(list).toHaveLength(6);
    expect(list[0].id).toBe('8');
  });
});
