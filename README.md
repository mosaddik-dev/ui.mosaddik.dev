# mosaddik ui

The shared component library for every mosaddik.dev tool. Plain CSS and one small optional script. No framework, no build step.

The homepage is `index.html` and the docs are `docs.html` (served at `/docs`). Open it with any static server:

```sh
python3 -m http.server 4417   # then open http://localhost:4417
```

## Use it in a project

```html
<link rel="stylesheet" href="https://ui.mosaddik.dev/v1/mosaddik.css">
<script src="https://ui.mosaddik.dev/v1/ui.js" defer></script>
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

## Rules for changing it

- Anything under `/v1/` only gets fixes. A change that could break a live tool goes in `/v2/`.
- New values go in `tokens.css` first. Components never use raw hex or pixel values that a token covers.
- Every component ships with hover, pressed, focus and disabled states, and the docs show them.
- Icons are Lucide at 16px, stroke 1.75.
- A change to classes, tokens or ui.js also updates `agent.md`, so agents build with what's really there.
- Every release gets an entry in `releases.html` and a version bump in `index.html` (`.d-version`).

## Build the downloads

Run `python3 scripts/build.py` before every deploy. It reads the version from `package.json` and writes `download/mosaddik-ui-<version>.zip` (that release) and `download/mosaddik-ui.zip` (always the newest). Bump the version in `package.json`, `index.html` (`.d-version`), `agent.md` and the download links in `index.html` together.

## npm (later)

`package.json` is ready to publish as `mosaddik-ui`. Before the first `npm publish`: check the name is free, add a license, and remove `"private": true`. After that, the kit is also on jsDelivr and unpkg (for example `https://cdn.jsdelivr.net/npm/mosaddik-ui@1/v1/mosaddik.css`), a second CDN that doesn't depend on this Vercel project. Update the npm part of `agent.md` when it ships.

## Deploy

Its own repo and Vercel project, like the other subdomains. `vercel.json` serves `/v1/` with CORS open so any subdomain can load it.
