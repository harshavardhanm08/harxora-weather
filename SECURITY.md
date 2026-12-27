# Security

Harxora Weather is a static frontend with no backend, no accounts and no
API keys. A few notes on how it stays safe:

- **No secrets.** Open-Meteo and BigDataCloud are keyless; nothing sensitive
  ships in the bundle.
- **Content Security Policy.** `public/_headers` restricts scripts to the
  app itself and network calls to Open-Meteo, BigDataCloud and Google Fonts.
  No inline scripts are used.
- **No HTML injection.** API data is rendered through React text nodes only;
  there is no `dangerouslySetInnerHTML` anywhere.
- **Location privacy.** Geolocation is requested only when the user taps
  "my location", coordinates are sent only to the weather and
  reverse-geocoding endpoints, and nothing is stored server-side. Recent
  searches, units and the last forecast live in the browser's localStorage.
- **Input handling.** Search input is trimmed and length-capped, requests
  are debounced and aborted when superseded, and malformed API rows are
  dropped during parsing.
- **Dependencies** are pinned to exact versions and audited in CI.

Found an issue? Please open a GitHub issue on this repository.
