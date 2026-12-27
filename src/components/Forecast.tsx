import { conditionFor } from '../lib/weatherCodes';
import { formatDayShort, formatHour } from '../lib/format';
import { formatTemp } from '../lib/units';
import type { DayPoint, HourPoint, Units } from '../lib/types';
import WeatherIcon from './WeatherIcon';

export function HourlyStrip({ hourly, units }: { hourly: HourPoint[]; units: Units }) {
  return (
    <section className="card glass hourly-card" aria-label="Hourly forecast">
      <h2 className="card-label">Hourly forecast</h2>
      <div className="hourly-scroll">
        {hourly.map((h, i) => {
          const cond = conditionFor(h.weatherCode, h.isDay);
          return (
            <div key={h.time} className={`hour${i === 0 ? ' hour-now' : ''}`}>
              <span className="hour-time">{i === 0 ? 'Now' : formatHour(h.time)}</span>
              <WeatherIcon kind={cond.icon} size={34} title={cond.label} />
              <span className="hour-temp">{formatTemp(h.temperatureC, units)}</span>
              <span className="hour-rain">
                {h.precipProbability != null && h.precipProbability > 0 ? `${Math.round(h.precipProbability)}%` : ' '}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function DailyList({ daily, units, todayIso }: { daily: DayPoint[]; units: Units; todayIso: string }) {
  const weekMin = Math.min(...daily.map((d) => d.tempMinC));
  const weekMax = Math.max(...daily.map((d) => d.tempMaxC));
  const span = Math.max(1, weekMax - weekMin);
  return (
    <section className="card glass daily-card" aria-label="7-day forecast">
      <h2 className="card-label">7-day forecast</h2>
      <ul className="daily-list">
        {daily.map((d) => {
          const cond = conditionFor(d.weatherCode, true);
          const left = ((d.tempMinC - weekMin) / span) * 100;
          const width = Math.max(6, ((d.tempMaxC - d.tempMinC) / span) * 100);
          return (
            <li key={d.date} className="day-row">
              <span className="day-name">{formatDayShort(d.date, todayIso)}</span>
              <WeatherIcon kind={cond.icon} size={30} title={cond.label} />
              <span className="day-min">{formatTemp(d.tempMinC, units)}</span>
              <span className="day-bar" aria-hidden="true">
                <span className="day-bar-fill" style={{ left: `${left}%`, width: `${width}%` }} />
              </span>
              <span className="day-max">{formatTemp(d.tempMaxC, units)}</span>
              <span className="day-rain">
                {d.precipProbabilityMax != null && d.precipProbabilityMax > 0
                  ? `${Math.round(d.precipProbabilityMax)}%`
                  : ''}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
