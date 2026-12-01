# yallapps.github.io

Source of the YallApps website: https://yallapps.github.io

Static site (HTML, CSS, a little JavaScript), no build step. Fonts are self-hosted; no analytics, no cookies, no third-party request.

- `index.html` — home: the apps, what the studio is building next, principles, how downloads are secured
- `<app>/` — one page per app (`athkar360`, `nexnum`, `yalltv`, `powerbat360`, `devcorepilot`), its privacy policy and screenshots (`img/`)
- `<app>/latest.json`, `beta.json`, `android*/`, `yalltv/beta/` — **written by the release workflows; never edit by hand**
- `about/`, `security/` — studio pages (legal notice, website privacy, terms and support pages come once the publisher details are known)
- `assets/studio.css`, `assets/studio.js` — the design system and the only script; `assets/fonts/`, `assets/img/`

## Languages

English at the root, French under `fr/` (home, Athkar 360 and the studio pages), Arabic (RTL, `dir="rtl"`) under `ar/` (home and Athkar 360).
Each page lists its translations with `<link rel="alternate" hreflang>` and has a language switch in the header.
When you change an English page, update its `fr/` and `ar/` copies too. Use logical CSS properties
(`margin-inline-start`…) so layouts mirror in RTL.

## Design

Sober studio style: neutral light and dark themes that follow the system, real screenshots, one brand red used sparingly.

- **Each app** has an accent colour: `data-app="<id>"` on the app page's `<body>` and on its home tile; the colours are under
  "App accents" at the end of `assets/studio.css`.
- **Release state** comes from the public manifests: `<body data-release="/<id>">` makes `studio.js` read `latest.json`, then
  `beta.json`, and show the elements marked `data-when="live"`, `"beta"` or `"soon"`; `data-asset`, `data-sha`, `data-version`
  are filled in from the manifest. On the home page, `data-status="/<id>"` shows a status badge.
- `<mark class="todo">` marks information still to be provided: none may remain when publishing.

## Adding an app

1. Add an accent block `[data-app='<id>']` (light and dark) under "App accents" in `assets/studio.css`.
2. Copy `athkar360/` to `<id>/`: replace texts, screenshots (`img/`, 390×844 at 2x, WebP; light and dark variants when the app has both),
   icon and privacy policy.
3. On the three home pages, add a tile in "Our apps" (and remove the app from "In the works"). Add the pages to `sitemap.xml`
   and the app to the footers.
4. The app's release workflow writes `<id>/latest.json`, `beta.json` and the `android*/` download links.
