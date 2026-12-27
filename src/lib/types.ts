export type Units = 'metric' | 'imperial';

export interface Place {
  id: string;
  name: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export type SceneKind =
  | 'clear-day' | 'clear-night' | 'partly-day' | 'partly-night'
  | 'cloudy' | 'fog' | 'rain' | 'snow' | 'thunder';

export interface Condition {
  code: number;
  label: string;
  scene: SceneKind;
  icon: IconKind;
}

export type IconKind =
  | 'sun' | 'moon' | 'partly' | 'partly-night' | 'cloud' | 'fog'
  | 'drizzle' | 'rain' | 'snow' | 'thunder' | 'hail';

export interface CurrentWeather {
  time: string;
  temperatureC: number;
  feelsLikeC: number;
  humidity: number;
  precipitationMm: number;
  weatherCode: number;
  isDay: boolean;
  pressureHpa: number;
  windKmh: number;
  windDirectionDeg: number;
  windGustKmh: number;
}

export interface HourPoint {
  time: string;
  temperatureC: number;
  weatherCode: number;
  precipProbability: number | null;
  isDay: boolean;
  uvIndex: number | null;
  visibilityM: number | null;
}

export interface DayPoint {
  date: string;
  weatherCode: number;
  tempMaxC: number;
  tempMinC: number;
  sunrise: string;
  sunset: string;
  uvIndexMax: number | null;
  precipProbabilityMax: number | null;
  windMaxKmh: number | null;
}

export interface AirQuality {
  usAqi: number | null;
  europeanAqi: number | null;
  pm25: number | null;
  pm10: number | null;
}

export interface WeatherData {
  place: Place;
  timezone: string;
  utcOffsetSeconds: number;
  current: CurrentWeather;
  hourly: HourPoint[];
  daily: DayPoint[];
  airQuality: AirQuality | null;
  fetchedAt: number;
}
