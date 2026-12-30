# mosaddik ui

The shared component library for every mosaddik.dev tool. Plain CSS and one small optional script. No framework, no build step.

The homepage is `index.html` and the docs are `docs.html` (served at `/docs`). Open it with any static server:

```sh
python3 -m http.server 4417   # then open http://localhost:4417
```

## Use it in a project

```html
<link rel="stylesheet" href="https://mosaddik.dev/tools/ui/v1/mosaddik.css">
<script src="https://mosaddik.dev/tools/ui/v1/ui.js" defer></script>
```

Works the same in React: use the classes with `className`.

## Files

| File | What it is |
|---|---|
| `v1/tokens.css` | Every color, size, space, radius, shadow and duration, light and dark |
| `v1/base.css` | Reset and plain-element type, all in `:where()` so app CSS wins |
| `v1/components.css` | The components, all prefixed `m-` |
| `v1/fonts.css` | Schibsted Grotesk, Anek Bangla and Fragment Mono from Google Fonts |
| `v1/mosaddik.css` | Imports the four files above |
| `v1/ui.js` | Theme, toasts, tabs, menus, dialogs, drawers, copy buttons, selects, players, charts, tables, command palette, inputs and motion |
| `examples/` | Full pages built only from the kit, like `examples/dashboard.html` |
| `site/` | Styles, scripts and demo media for the homepage and docs only, not part of the library |
| `agent.md` | Instructions for coding agents, served at `/agent.md`. The docs' Copy prompt button points agents here |
| `llms.txt` | Short pointer to `agent.md` for agents that look for it |
| `releases.html` | Release notes, served at `/releases`. Add each release at the top |
| `sitemap.xml`, `robots.txt` | For search engines. Add new pages to the sitemap and update `lastmod` when a page changes |

## Rules for changing it

- Anything under `/v1/` only gets fixes. A change that could break a live tool goes in `/v2/`.
- New values go in `tokens.css` first. Components never use raw hex or pixel values that a token covers.
- Every component ships with hover, pressed, focus and disabled states, and the docs show them.
- Icons are Lucide at 16px, stroke 1.75.
- A change to classes, tokens or ui.js also updates `agent.md`, so agents build with what's really there.
- Every release gets an entry in `releases.html` and a version bump in `index.html` (`.d-version`).

## Build the downloads

Run `python3 scripts/build.py` before every deploy. It reads the version from `package.json` and writes `download/mosaddik-ui-<version>.zip` (that release) and `download/mosaddik-ui.zip` (always the newest). Bump the version in `package.json`, `index.html` (`.d-version`), `agent.md` and the download links in `index.html` together.

## npm

Published as [`mosaddik-ui`](https://www.npmjs.com/package/mosaddik-ui) under the MIT license:

```sh
npm install mosaddik-ui
```

```js
import "mosaddik-ui";        // all the CSS
import "mosaddik-ui/ui.js";  // optional behavior, client code only
```

It's also on jsDelivr and unpkg, for example `https://cdn.jsdelivr.net/npm/mosaddik-ui@1/v1/mosaddik.css`.

To release: bump the version as described above, commit, then push a matching tag:

```sh
git tag v1.4.2 && git push origin main v1.4.2
```

`.github/workflows/publish.yml` publishes it to npm through trusted publishing, so no token or one-time code is needed. The tag must match `package.json`, or the workflow stops.

## Deploy

Its own repo and Vercel project, like the other subdomains. `vercel.json` serves `/v1/` with CORS open so any subdomain can load it.
