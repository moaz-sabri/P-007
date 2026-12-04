# Rules for AI-assisted work on Elements Lab (P-007)

1. **No build step, no bundler, no framework, no backend, no Docker.** This
   is deliberate — see `README.md`'s "بلا اعتماديات" (no dependencies). Do
   not propose webpack/esbuild, a Node API, or a Dockerfile unless the user
   explicitly asks for a phase-two architecture change.

2. **Don't open `index.html` directly from disk when testing** — `fetch`
   and ES modules are blocked under `file://`. Always serve it (`npm start`,
   `php -S`, `python3 -m http.server`, etc.).

3. **Device sensors and PWA install/offline require HTTPS** (or localhost).
   A tunnel (`cloudflared tunnel --url …`) or a real static host is needed
   to test motion features on a phone.

4. **Every new/changed scene is its own class under `js/scenes/`**,
   registered in `js/scenes/index.js` — follow the existing pattern
   (`Scene.js` as the base, see `docs/SCENES.md`).

5. **Data changes go in `data/*.json` only**, never hardcoded in JS. Run
   `npm run check` after any data edit — it validates the JSON files and
   the service worker's cache list, and CI re-runs it on every push.

6. **CSP (`<meta>` tag in `index.html`) has no `'unsafe-inline'` for style
   or script.** Keep it that way — don't add an inline `<script>` or
   `style="…"` attribute; use external CSS/JS and `element.style` (CSSOM)
   instead, which CSP always permits.

7. **Bump the Service Worker's `VERSION` in `sw.js` before every deploy**
   (per `docs/DEPLOYMENT.md`) — otherwise users on a cached build never see
   the update.

8. **Arabic-only is intentional for this prototype.** Don't add i18n
   scaffolding unless asked — it would be premature for a phase-one
   browser prototype.

9. **"Never declare success without running it."** `npm run check` must
   pass, and a manual click-through in a served browser (not `file://`) is
   the real verification for anything touching scenes, sensors, or the
   combine flow.

10. **No Foundation Docker/PHP artifacts belong in this repo.** If a future
    task asks to "apply Foundation structure" literally here, stop and
    clarify with the user first — this project has no server tier for any
    of that to attach to.
