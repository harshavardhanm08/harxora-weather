import { describe, expect, it } from 'vitest';
import { KNOWN_CODES, aqiLabel, compass, conditionFor, uvLabel } from '../src/lib/weatherCodes';

describe('conditionFor', () => {
  it('maps clear day and night differently', () => {
    expect(conditionFor(0, true)).toMatchObject({ label: 'Clear sky', icon: 'sun', scene: 'clear-day' });
    expect(conditionFor(0, false)).toMatchObject({ icon: 'moon', scene: 'clear-night' });
  });
  it('maps partly cloudy night to partly-night', () => {
    expect(conditionFor(2, false).scene).toBe('partly-night');
    expect(conditionFor(2, false).icon).toBe('partly-night');
  });
  it('maps rain, snow, fog and thunder scenes', () => {
    expect(conditionFor(63, true).scene).toBe('rain');
    expect(conditionFor(73, true).scene).toBe('snow');
    expect(conditionFor(45, true).scene).toBe('fog');
    expect(conditionFor(95, false).scene).toBe('thunder');
    expect(conditionFor(96, true).icon).toBe('hail');
  });
  it('falls back safely for unknown codes', () => {
    expect(conditionFor(1234, true)).toMatchObject({ label: 'Unknown', scene: 'cloudy' });
  });
  it('covers every documented WMO code with a label', () => {
    expect(KNOWN_CODES.length).toBe(28);
    for (const code of KNOWN_CODES) {
      expect(conditionFor(code, true).label.length).toBeGreaterThan(2);
    }
  });
});

describe('labels', () => {
  it('classifies UV index bands', () => {
    expect(uvLabel(1)).toBe('Low');
    expect(uvLabel(4)).toBe('Moderate');
    expect(uvLabel(7)).toBe('High');
    expect(uvLabel(9)).toBe('Very high');
    expect(uvLabel(12)).toBe('Extreme');
  });
  it('classifies AQI bands', () => {
    expect(aqiLabel(30)).toBe('Good');
    expect(aqiLabel(82)).toBe('Moderate');
    expect(aqiLabel(130)).toContain('sensitive');
    expect(aqiLabel(180)).toBe('Unhealthy');
    expect(aqiLabel(320)).toBe('Hazardous');
  });
  it('converts wind direction to compass points', () => {
    expect(compass(0)).toBe('N');
    expect(compass(45)).toBe('NE');
    expect(compass(180)).toBe('S');
    expect(compass(359)).toBe('N');
    expect(compass(-90)).toBe('W');
  });
});
