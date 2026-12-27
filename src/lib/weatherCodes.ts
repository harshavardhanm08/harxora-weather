import type { Condition, IconKind, SceneKind } from './types';

interface CodeInfo { label: string; icon: IconKind; sceneDay: SceneKind; sceneNight: SceneKind }

const TABLE: Record<number, CodeInfo> = {
  0:  { label: 'Clear sky', icon: 'sun', sceneDay: 'clear-day', sceneNight: 'clear-night' },
  1:  { label: 'Mainly clear', icon: 'sun', sceneDay: 'clear-day', sceneNight: 'clear-night' },
  2:  { label: 'Partly cloudy', icon: 'partly', sceneDay: 'partly-day', sceneNight: 'partly-night' },
  3:  { label: 'Overcast', icon: 'cloud', sceneDay: 'cloudy', sceneNight: 'cloudy' },
  45: { label: 'Fog', icon: 'fog', sceneDay: 'fog', sceneNight: 'fog' },
  48: { label: 'Rime fog', icon: 'fog', sceneDay: 'fog', sceneNight: 'fog' },
  51: { label: 'Light drizzle', icon: 'drizzle', sceneDay: 'rain', sceneNight: 'rain' },
  53: { label: 'Drizzle', icon: 'drizzle', sceneDay: 'rain', sceneNight: 'rain' },
  55: { label: 'Dense drizzle', icon: 'drizzle', sceneDay: 'rain', sceneNight: 'rain' },
  56: { label: 'Freezing drizzle', icon: 'drizzle', sceneDay: 'rain', sceneNight: 'rain' },
  57: { label: 'Freezing drizzle', icon: 'drizzle', sceneDay: 'rain', sceneNight: 'rain' },
  61: { label: 'Light rain', icon: 'rain', sceneDay: 'rain', sceneNight: 'rain' },
  63: { label: 'Rain', icon: 'rain', sceneDay: 'rain', sceneNight: 'rain' },
  65: { label: 'Heavy rain', icon: 'rain', sceneDay: 'rain', sceneNight: 'rain' },
  66: { label: 'Freezing rain', icon: 'rain', sceneDay: 'rain', sceneNight: 'rain' },
  67: { label: 'Freezing rain', icon: 'rain', sceneDay: 'rain', sceneNight: 'rain' },
  71: { label: 'Light snow', icon: 'snow', sceneDay: 'snow', sceneNight: 'snow' },
  73: { label: 'Snow', icon: 'snow', sceneDay: 'snow', sceneNight: 'snow' },
  75: { label: 'Heavy snow', icon: 'snow', sceneDay: 'snow', sceneNight: 'snow' },
  77: { label: 'Snow grains', icon: 'snow', sceneDay: 'snow', sceneNight: 'snow' },
  80: { label: 'Light showers', icon: 'rain', sceneDay: 'rain', sceneNight: 'rain' },
  81: { label: 'Showers', icon: 'rain', sceneDay: 'rain', sceneNight: 'rain' },
  82: { label: 'Violent showers', icon: 'rain', sceneDay: 'rain', sceneNight: 'rain' },
  85: { label: 'Snow showers', icon: 'snow', sceneDay: 'snow', sceneNight: 'snow' },
  86: { label: 'Snow showers', icon: 'snow', sceneDay: 'snow', sceneNight: 'snow' },
  95: { label: 'Thunderstorm', icon: 'thunder', sceneDay: 'thunder', sceneNight: 'thunder' },
  96: { label: 'Thunderstorm with hail', icon: 'hail', sceneDay: 'thunder', sceneNight: 'thunder' },
  99: { label: 'Thunderstorm with hail', icon: 'hail', sceneDay: 'thunder', sceneNight: 'thunder' },
};

export function conditionFor(code: number, isDay: boolean): Condition {
  const info = TABLE[code] ?? { label: 'Unknown', icon: 'cloud' as IconKind, sceneDay: 'cloudy' as SceneKind, sceneNight: 'cloudy' as SceneKind };
  let icon = info.icon;
  if (!isDay && icon === 'sun') icon = 'moon';
  if (!isDay && icon === 'partly') icon = 'partly-night';
  return { code, label: info.label, icon, scene: isDay ? info.sceneDay : info.sceneNight };
}

export const KNOWN_CODES = Object.keys(TABLE).map(Number);

export function uvLabel(uv: number): string {
  if (uv < 3) return 'Low';
  if (uv < 6) return 'Moderate';
  if (uv < 8) return 'High';
  if (uv < 11) return 'Very high';
  return 'Extreme';
}

export function aqiLabel(aqi: number): string {
  if (aqi <= 50) return 'Good';
  if (aqi <= 100) return 'Moderate';
  if (aqi <= 150) return 'Unhealthy for sensitive groups';
  if (aqi <= 200) return 'Unhealthy';
  if (aqi <= 300) return 'Very unhealthy';
  return 'Hazardous';
}

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export function compass(deg: number): string {
  const norm = ((deg % 360) + 360) % 360;
  return COMPASS[Math.round(norm / 45) % 8];
}
