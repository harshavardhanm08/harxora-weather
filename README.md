<p align="center"><img src="docs/logo.png" alt="Harxora Weather logo" width="160"></p>

# Harxora Weather

**Your sky, beautifully forecast.**

Built by Harsha Vardhan Maradana.

A weather PWA with a living sky: the animated background changes with the
actual conditions — rain streaks, snowfall, drifting clouds, fog, lightning,
a glowing sun, or a star field at night. Search any city, or use your
location, and get current conditions, an hourly strip, a 7-day forecast,
detail cards, and air quality. Install it on your phone and it keeps working
offline with the last forecast you loaded.

No API keys, no accounts, no tracking. Weather data comes from
[Open-Meteo](https://open-meteo.com), which is free and keyless.

## Why I built this

I'm a CSE–AI student and this is the third app in my Harxora series. I wanted
a weather app that feels alive instead of a table of numbers — and a real
PWA I can install on my own phone: service worker, offline shell, cached
forecasts, and a design I made first in Figma, then built to match.

## Features

- **City search with autocomplete** — debounced, abortable, full keyboard
  support (arrow keys, Enter, Escape), recent searches remembered
- **My location** — geolocation on click only, reverse-geocoded to a city
  name, graceful handling when permission is denied
- **Current conditions hero** — big temperature, condition, feels-like,
  today's high/low
- **Hourly forecast** — next 24 hours with rain probability
- **7-day forecast** — temperature range bars scaled to the week
- **Detail cards** — feels-like, humidity, wind + gusts + compass direction,
  UV index, air quality (US AQI + PM2.5), sunrise/sunset, pressure, visibility
- **Animated sky** — canvas rain/snow/stars, CSS sun, moon, clouds, fog and
  lightning, matched to the WMO weather code and day/night; pauses when the
  tab is hidden and respects `prefers-reduced-motion`
- **°C / °F toggle** — converts temperature, wind (km/h ↔ mph) and
  visibility (km ↔ mi), remembered between visits
- **Installable PWA** — manifest, maskable icons, offline app shell, and the
  last forecast cached so it opens instantly and works offline with a
  "saved data" note
- **Accessible** — ARIA combobox search, labelled regions, focus rings,
  sufficient contrast, custom SVG weather icons (no emoji)

## Screenshots

_Coming after deployment — desktop and mobile, day and night scenes._

## Tech stack

- Vite + React + TypeScript (strict)
- vite-plugin-pwa (Workbox) — chosen over a hand-written service worker for
  reliable precaching and runtime caching of Open-Meteo responses
- Open-Meteo forecast, geocoding and air-quality APIs (no key required);
  BigDataCloud keyless reverse geocoding for the location button
- Plain CSS design system — deep navy, cyan → violet, glassmorphism
- Vitest unit tests

## Run locally

```bash
npm install
npm run dev
```

No environment variables are needed.

## Test and build

```bash
npm test
npm run build
npm run preview
```

## Deploy on Cloudflare Pages

1. Push this repo to GitHub.
2. In Cloudflare: **Workers & Pages → Create → Pages → Connect to Git** and
   pick the repo.
3. Build settings:
   - Framework preset: **Vite** (or None)
   - Build command: `npm run build`
   - Build output directory: `dist`
4. Deploy. No environment variables are required.

`public/_headers` ships security headers (CSP limited to Open-Meteo,
BigDataCloud and Google Fonts), immutable caching for hashed assets, and
no-cache rules for the service worker and manifest so updates land quickly.
Vercel works too with the same build command and output directory.

## Architecture notes

- `src/lib/api.ts` — typed Open-Meteo clients and pure response parsers
  (unit tested against fixtures); air quality failures never break the
  forecast.
- `src/lib/weatherCodes.ts` — full WMO weather-code table mapping each code
  to a label, icon and background scene, with day/night variants.
- `src/components/Background.tsx` — canvas particle scenes (rain, snow,
  stars) plus CSS sun/moon/clouds/fog/lightning; particle count scales with
  viewport area and animation pauses on hidden tabs.
- Times are rendered from Open-Meteo's local wall-clock strings for the
  searched place, so a forecast for another timezone never shifts.
- Unit conversion happens client-side from canonical metric data, so
  toggling °C/°F is instant and needs no refetch.

## Roadmap

- Final logo and refreshed app icons
- Precipitation radar map
- Weather alerts where the data source supports them
- Saved favourite cities with a swipeable deck

## License

MIT — see [LICENSE](LICENSE).
