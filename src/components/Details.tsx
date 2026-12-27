import { aqiLabel, compass, uvLabel } from '../lib/weatherCodes';
import { formatClock } from '../lib/format';
import { formatTemp, formatVisibility, formatWind } from '../lib/units';
import type { Units, WeatherData } from '../lib/types';

interface Card { label: string; value: string; note: string }

export default function Details({ data, units }: { data: WeatherData; units: Units }) {
  const c = data.current;
  const today = data.daily[0];
  const uv = data.hourly[0]?.uvIndex ?? today?.uvIndexMax ?? null;
  const visibility = data.hourly[0]?.visibilityM ?? null;
  const aq = data.airQuality;
  const aqi = aq?.usAqi ?? null;

  const cards: Card[] = [
    {
      label: 'Feels like',
      value: formatTemp(c.feelsLikeC, units),
      note: c.feelsLikeC > c.temperatureC + 1 ? 'Humidity makes it feel warmer'
        : c.feelsLikeC < c.temperatureC - 1 ? 'Wind makes it feel cooler'
        : 'Similar to the actual temperature',
    },
    {
      label: 'Humidity',
      value: `${Math.round(c.humidity)}%`,
      note: c.humidity >= 70 ? 'Humid and heavy air' : c.humidity >= 40 ? 'Comfortable moisture' : 'Dry air',
    },
    {
      label: 'Wind',
      value: formatWind(c.windKmh, units),
      note: `${compass(c.windDirectionDeg)} · gusts ${formatWind(c.windGustKmh, units)}`,
    },
    {
      label: 'UV index',
      value: uv != null ? `${Math.round(uv)} ${uvLabel(uv)}` : '—',
      note: uv != null && uv >= 6 ? 'Sun protection advised' : 'No protection needed',
    },
    {
      label: 'Air quality',
      value: aqi != null ? `AQI ${Math.round(aqi)}` : '—',
      note: aqi != null
        ? `${aqiLabel(aqi)}${aq?.pm25 != null ? ` · PM2.5 ${Math.round(aq.pm25)} µg/m³` : ''}`
        : 'Not available for this place',
    },
    {
      label: 'Sun',
      value: today ? formatClock(today.sunrise) : '—',
      note: today ? `Sunset ${formatClock(today.sunset)}` : '',
    },
    {
      label: 'Pressure',
      value: `${Math.round(c.pressureHpa)} hPa`,
      note: c.pressureHpa >= 1018 ? 'High — settled weather' : c.pressureHpa <= 1005 ? 'Low — unsettled weather' : 'Near average',
    },
    {
      label: 'Visibility',
      value: visibility != null ? formatVisibility(visibility, units) : '—',
      note: visibility != null && visibility < 2000 ? 'Poor — take care travelling' : 'Clear views',
    },
  ];

  return (
    <section className="details-grid" aria-label="Weather details">
      {cards.map((card) => (
        <article key={card.label} className="card glass detail-card">
          <h3 className="card-label">{card.label}</h3>
          <p className="detail-value">{card.value}</p>
          <p className="detail-note">{card.note}</p>
        </article>
      ))}
    </section>
  );
}
