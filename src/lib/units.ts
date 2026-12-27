import type { Units } from './types';

export const cToF = (c: number) => (c * 9) / 5 + 32;
export const kmhToMph = (kmh: number) => kmh * 0.621371;
export const mToKm = (m: number) => m / 1000;
export const mToMi = (m: number) => m / 1609.344;

export function formatTemp(c: number, units: Units): string {
  return `${Math.round(units === 'metric' ? c : cToF(c))}°`;
}
export function tempUnit(units: Units): string {
  return units === 'metric' ? '°C' : '°F';
}
export function formatWind(kmh: number, units: Units): string {
  return units === 'metric'
    ? `${Math.round(kmh)} km/h`
    : `${Math.round(kmhToMph(kmh))} mph`;
}
export function formatVisibility(m: number, units: Units): string {
  return units === 'metric'
    ? `${mToKm(m).toFixed(m >= 10000 ? 0 : 1)} km`
    : `${mToMi(m).toFixed(1)} mi`;
}
