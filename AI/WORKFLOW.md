# Workflow — Elements Lab (P-007)

## Quick start
```bash
git clone https://github.com/moaz-sabri/P-007.git P-007 && cd P-007
npm start        # npx serve, or: php -S localhost:8000 / python3 -m http.server 8000
```
Open http://localhost:8000. Don't double-click `index.html` — `fetch` and
ES modules are blocked under `file://`.

Testing sensors/install on a phone needs HTTPS: tunnel with
`cloudflared tunnel --url http://localhost:8000`, or deploy to any static
host.

## Validate data
```bash
npm run check     # validates data/*.json + sw.js cache list; also runs in CI
```

## Deployment (static only — no Docker, no server)
- **Before every deploy**: run `npm run check`, then bump `VERSION` in
  `sw.js` (e.g. v2 → v3) so clients actually pick up the update.
- **GitHub Pages**: Settings → Pages → branch `main` / root.
- **Netlify / Cloudflare Pages**: empty build command, publish directory `.`.
- **Nginx**: see the sample config in `docs/DEPLOYMENT.md` (now includes
  `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).
- **Post-deploy check**: DevTools → Application → Manifest (no errors, icons
  show) → Service Workers (status *activated*) → Lighthouse PWA/Installable
  → airplane-mode reload → phone install + sensors.

## What this pass changed (2026-12-04)
- Added a strict CSP `<meta>` tag to `index.html`
  (`default-src 'self'; style-src 'self'; img-src 'self' data:; object-src
  'none'; base-uri 'none'; form-action 'none'`) — no inline scripts or
  styles exist in the codebase, so no `'unsafe-inline'` exception was
  needed, which is stricter than sibling static projects P-005/P-006.
- Added `X-Content-Type-Options`, `X-Frame-Options`, and `Referrer-Policy`
  to the sample Nginx config block in `docs/DEPLOYMENT.md`.
- Added this `AI/` folder. No Docker-related changes were made or needed —
  this project has no Docker file at all, by design, and Foundation's
  Docker/service-naming standard has nothing to apply to here (see
  `AI/PROJECT.md`).

## Verify on your own machine
```bash
cd C:\Users\GySab\Desktop\P-007
npm start
```
Open http://localhost:8000, open DevTools, and confirm no CSP violations
in the console (there shouldn't be any — no inline script/style existed
before this change either).
