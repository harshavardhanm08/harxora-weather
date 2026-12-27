# Architecture

Harxora Weather is a single-page React app with no backend. Everything runs
in the browser and talks directly to keyless public APIs.

## Data flow

1. On load, the app renders the last cached forecast from localStorage
   instantly, then refetches fresh data for that place (Visakhapatnam on
   first visit).
2. Search queries hit the Open-Meteo geocoding API (debounced 280 ms,
   previous request aborted). Selecting a place fetches forecast + air
   quality in parallel paths; air quality is best-effort.
3. Responses are parsed by pure functions in `src/lib/api.ts` into typed
   app models. Canonical units are metric; display conversion is client-side.
4. The WMO weather code + `is_day` flag select the condition label, SVG icon
   and animated background scene.

## PWA strategy

vite-plugin-pwa (Workbox) precaches the app shell and runtime-caches
Open-Meteo responses NetworkFirst with a 6-second timeout, so repeat visits
open instantly and degrade to saved data offline. The last forecast is also
kept in localStorage with a timestamp, which powers the "saved data" banner.

## Design

Designed in Figma first (desktop 1440×900 and mobile 390×844 frames), then
built to match: deep navy `#050810`, cyan `#22d3ee` → violet `#8b5cf6`,
glassmorphism cards, Inter + Space Grotesk.
