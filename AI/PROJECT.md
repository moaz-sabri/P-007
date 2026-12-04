# مختبر العناصر (Elements Lab) — Project Profile (Foundation ID: P-007)

## What this is
A mobile-first interactive periodic table PWA: tilt/shake the phone to feel
states of matter, combine elements to see the resulting compound. Pure
vanilla JS (ES modules) + CSS, **no build step, no bundler, no framework,
no backend, no Docker** — by explicit design (`README.md`: "بلا بناء ولا
backend"). This is the "phase one browser-only prototype" of the
elements-lab idea.

Foundation's standard docs assume a PHP/MySQL stack with Docker in both
dev and production. None of that applies here: there is nothing to
containerize, no server-side code, no database. The project is served by
pointing any static file server (or static host) at the repo root.

## Stack
- `index.html` at repo root (not under `src/` — there's no build step to
  make that distinction meaningful)
- `js/` — vanilla ES modules: `main.js` (composition), `explore.js`,
  `table.js`, `card.js`, `combine.js`, `state.js` (physical state/heat),
  `sensors.js` (device motion/tilt/shake), `pwa.js` (install/update),
  `scenes/` (one class per visual scene — Balloon, Gases, Glass, Solids,
  Vessels, etc.)
- `data/` — JSON only: `elements.json`, `reactions.json`, `visuals.json`,
  `everyday.json`
- `css/style.css`, `manifest.webmanifest`, `sw.js` for PWA/offline
- `scripts/check-data.mjs` — validates the JSON data files and the
  service-worker cache list; run via `npm run check`, also in CI
  (`.github/workflows/check.yml`)

## Foundation alignment status
| Area | Status |
|---|---|
| Docker (dev or prod) | ⛔ not applicable — there is no Docker file anywhere in this repo, and none should be added. The project runs via `npx serve`, `php -S`, `python3 -m http.server`, or any static host; Foundation's Docker naming/port standards have nothing to attach to |
| Security headers / CSP | ✅ fixed by this pass — added a strict CSP `<meta>` tag to `index.html` (no inline scripts/styles exist, so no `'unsafe-inline'` was needed, stricter than P-005/P-006's CSP), and added `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` to the sample Nginx config in `docs/DEPLOYMENT.md` |
| Layered separation | ✅ already reasonable for the project's size: `js/` modules by responsibility (data access via `data/*.json` + fetch, domain-ish logic in `state.js`/`combine.js`, UI in `explore.js`/`table.js`/`card.js`, one class per visual scene in `scenes/`) |
| i18n | N/A — the app is Arabic-only by design (not a gap; no English version was ever planned for this prototype) |
| Testing discipline | ✅ `npm run check` validates data integrity + SW cache list, runs in CI on every push |
| `AI/` documentation | ✅ added by this pass |
| PHP-specific items (Composer, Eloquent, SQL migrations, Slim DI, Docker naming) | ⛔ not applicable — no backend, no server process of any kind |

## Where things live
`docs/ARCHITECTURE.md` for structure, `docs/DATA.md` for the JSON schemas,
`docs/SCENES.md` for adding a new visual scene, `docs/DEPLOYMENT.md` for
hosting (GitHub Pages / Netlify / Cloudflare Pages / Nginx).
