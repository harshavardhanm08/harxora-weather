import { useCallback, useEffect, useRef, useState } from 'react';
import Background from './components/Background';
import SearchBar from './components/SearchBar';
import Details from './components/Details';
import { DailyList, HourlyStrip } from './components/Forecast';
import WeatherIcon from './components/WeatherIcon';
import { DEFAULT_PLACE, fetchWeather, reverseGeocode } from './lib/api';
import { formatClock, formatDayLong, minutesAgo } from './lib/format';
import { cacheWeather, loadCachedWeather, loadRecents, loadUnits, saveRecent, saveUnits } from './lib/storage';
import { formatTemp, tempUnit } from './lib/units';
import { conditionFor } from './lib/weatherCodes';
import type { Place, Units, WeatherData } from './lib/types';

export default function App() {
  const [data, setData] = useState<WeatherData | null>(() => loadCachedWeather());
  const [units, setUnits] = useState<Units>(() => loadUnits());
  const [recents, setRecents] = useState<Place[]>(() => loadRecents());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [online, setOnline] = useState(() => navigator.onLine);
  const requestRef = useRef<AbortController | null>(null);
  const placeRef = useRef<Place>(data?.place ?? DEFAULT_PLACE);

  const load = useCallback(async (place: Place) => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    placeRef.current = place;
    setLoading(true);
    setError(null);
    try {
      const fresh = await fetchWeather(place, controller.signal);
      setData(fresh);
      cacheWeather(fresh);
      setRecents(saveRecent(place));
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setError('Could not load the weather. Check your connection and try again.');
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(placeRef.current);
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
    // Initial load only; later loads are user-driven.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const locate = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setError('Geolocation is not available in this browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const place = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
        setLocating(false);
        void load(place);
      },
      () => {
        setLocating(false);
        setError('Location permission was denied. Search for your city instead.');
      },
      { timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  }, [load]);

  const toggleUnits = (next: Units) => {
    setUnits(next);
    saveUnits(next);
  };

  const condition = data ? conditionFor(data.current.weatherCode, data.current.isDay) : null;
  const today = data?.daily[0];
  const stale = data != null && (!online || Date.now() - data.fetchedAt > 30 * 60 * 1000);

  return (
    <>
      <Background scene={condition?.scene ?? 'partly-day'} />
      <div className="page">
        <header className="topbar">
          <div className="brand">
            <img className="brand-mark" src="/icons/logo.png" alt="Harxora Weather logo" width="44" height="44" />
            <div>
              <h1>Harxora <span className="gradient-text">Weather</span></h1>
              <p>Your sky, beautifully forecast.</p>
            </div>
          </div>
          <SearchBar recents={recents} onSelect={(p) => void load(p)} onLocate={locate} locating={locating} />
          <div className="units-toggle glass" role="group" aria-label="Temperature units">
            <button type="button" aria-pressed={units === 'metric'} className={units === 'metric' ? 'on' : ''} onClick={() => toggleUnits('metric')}>°C</button>
            <span aria-hidden="true">|</span>
            <button type="button" aria-pressed={units === 'imperial'} className={units === 'imperial' ? 'on' : ''} onClick={() => toggleUnits('imperial')}>°F</button>
          </div>
        </header>

        {error && (
          <div className="banner banner-error glass" role="alert">
            <span>{error}</span>
            <button type="button" onClick={() => void load(placeRef.current)}>Retry</button>
          </div>
        )}
        {!error && stale && data && (
          <div className="banner glass" role="status">
            {online ? 'Showing saved data' : 'You are offline — showing saved data'} from {minutesAgo(data.fetchedAt)}.
          </div>
        )}

        {!data && loading && (
          <main className="layout" aria-busy="true" aria-label="Loading weather">
            <div className="card glass skeleton hero-skeleton" />
            <div className="card glass skeleton daily-skeleton" />
            <div className="card glass skeleton hourly-skeleton" />
          </main>
        )}

        {!data && !loading && (
          <main className="empty glass card">
            <h2>No weather yet</h2>
            <p>Search for a city or use your location to see the forecast.</p>
            <button type="button" className="primary-btn" onClick={() => void load(DEFAULT_PLACE)}>
              Show Visakhapatnam
            </button>
          </main>
        )}

        {data && condition && (
          <main className={`layout${loading ? ' is-refreshing' : ''}`} aria-busy={loading}>
            <section className="card glass hero" aria-label="Current weather">
              <p className="hero-place">
                {[data.place.name, data.place.region, data.place.country].filter(Boolean).join(', ')}
              </p>
              <p className="hero-time">
                {formatDayLong(data.current.time.slice(0, 10))} · {formatClock(data.current.time)}
              </p>
              <div className="hero-main">
                <p className="hero-temp" aria-label={`${formatTemp(data.current.temperatureC, units)}${tempUnit(units).slice(1)}`}>
                  {formatTemp(data.current.temperatureC, units)}
                </p>
                <WeatherIcon kind={condition.icon} size={132} title={condition.label} />
              </div>
              <p className="hero-condition">{condition.label}</p>
              <p className="hero-sub">
                Feels like {formatTemp(data.current.feelsLikeC, units)}
                {today && <> · H {formatTemp(today.tempMaxC, units)} L {formatTemp(today.tempMinC, units)}</>}
              </p>
            </section>

            <DailyList daily={data.daily} units={units} todayIso={data.current.time.slice(0, 10)} />
            <HourlyStrip hourly={data.hourly} units={units} />
            <Details data={data} units={units} />
          </main>
        )}

        <footer className="footer">
          Built by Harsha Vardhan Maradana · Weather data by{' '}
          <a href="https://open-meteo.com" target="_blank" rel="noreferrer">Open-Meteo</a>
          {data && <> · Updated {minutesAgo(data.fetchedAt)}</>}
        </footer>
      </div>
    </>
  );
}
