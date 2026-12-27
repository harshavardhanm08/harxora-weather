import { describe, expect, it } from 'vitest';
import { cToF, formatTemp, formatVisibility, formatWind, kmhToMph } from '../src/lib/units';
import { formatClock, formatDayLong, formatDayShort, formatHour, minutesAgo, parseLocal } from '../src/lib/format';

describe('unit conversion', () => {
  it('converts Celsius to Fahrenheit', () => {
    expect(cToF(0)).toBe(32);
    expect(cToF(100)).toBe(212);
    expect(cToF(-40)).toBe(-40);
  });
  it('formats temperatures per unit system', () => {
    expect(formatTemp(29.4, 'metric')).toBe('29°');
    expect(formatTemp(29.4, 'imperial')).toBe('85°');
  });
  it('converts wind speed', () => {
    expect(kmhToMph(100)).toBeCloseTo(62.14, 1);
    expect(formatWind(14, 'metric')).toBe('14 km/h');
    expect(formatWind(14, 'imperial')).toBe('9 mph');
  });
  it('formats visibility in km and miles', () => {
    expect(formatVisibility(10000, 'metric')).toBe('10 km');
    expect(formatVisibility(1500, 'metric')).toBe('1.5 km');
    expect(formatVisibility(16093, 'imperial')).toBe('10.0 mi');
  });
});

describe('local time formatting', () => {
  it('parses wall-clock ISO without timezone shifting', () => {
    const d = parseLocal('2026-12-27T11:20');
    expect(d.getFullYear()).toBe(2026);
    expect(d.getHours()).toBe(11);
    expect(d.getMinutes()).toBe(20);
  });
  it('formats long and short day names', () => {
    expect(formatDayLong('2026-12-27')).toBe('Sunday, 27 Dec');
    expect(formatDayShort('2026-12-27', '2026-12-27')).toBe('Today');
    expect(formatDayShort('2026-12-28', '2026-12-27')).toBe('Mon');
  });
  it('formats hours and clocks in 12-hour form', () => {
    expect(formatHour('2026-12-27T00:00')).toBe('12 AM');
    expect(formatHour('2026-12-27T13:00')).toBe('1 PM');
    expect(formatClock('2026-12-27T06:28')).toBe('6:28 AM');
    expect(formatClock('2026-12-27T17:52')).toBe('5:52 PM');
  });
  it('describes elapsed time', () => {
    const now = 1_000_000_000;
    expect(minutesAgo(now, now)).toBe('just now');
    expect(minutesAgo(now - 5 * 60000, now)).toBe('5 minutes ago');
    expect(minutesAgo(now - 2 * 3600000, now)).toBe('2 hours ago');
  });
});
