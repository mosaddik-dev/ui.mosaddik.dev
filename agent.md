# mosaddik ui: instructions for coding agents

You are building or restyling a web interface with **mosaddik ui**, the component kit behind every mosaddik.dev tool. It is plain CSS plus one optional script. There's no framework and no build step. Follow this file exactly. If anything here conflicts with your own habits, this file wins.

- Docs with live examples: https://mosaddik.dev/tools/ui/docs
- Release notes: https://mosaddik.dev/tools/ui/releases
- This file: https://mosaddik.dev/tools/ui/agent.md (current version: v1.4)
- Download: https://mosaddik.dev/tools/ui/download/mosaddik-ui.zip

## 1. Install

There are two ways in. **Use A (download) unless the user asks for the CDN.** A site with its own copy keeps working even if mosaddik.dev is down.

### A. Download a copy into the project (default)

From the project root, put the kit in the folder the site serves static files from. That's `public/` for Next.js, Vite, Astro and CRA, `static/` for SvelteKit and Hugo, or the web root for plain HTML.

```sh
curl -fsSL https://mosaddik.dev/tools/ui/download/mosaddik-ui.zip -o mosaddik-ui.zip
unzip -o mosaddik-ui.zip -d public && rm mosaddik-ui.zip    # creates public/mosaddik-ui/
```

Without `unzip` (Windows PowerShell): `Expand-Archive mosaddik-ui.zip -DestinationPath public -Force`.

Then put this in the `<head>` of every page, in this order:

```html
<script>document.documentElement.classList.add("m-js");try{const t=localStorage.getItem("m-theme");if(t)document.documentElement.dataset.theme=t}catch{}</script>
<link rel="stylesheet" href="/mosaddik-ui/mosaddik.css">
<script src="/mosaddik-ui/ui.js" defer></script>
```

- Commit the `mosaddik-ui/` folder. Never edit its files. Project styles go in the project's own CSS.
- To update later, download the zip again and replace the folder. `mosaddik-ui/VERSION` shows which version is in place, and https://mosaddik.dev/tools/ui/releases says what changed.
- To pin an exact release, use `https://mosaddik.dev/tools/ui/download/mosaddik-ui-1.4.1.zip`.

### B. Link the CDN

For quick prototypes and mosaddik.dev's own tools, which should get fixes the moment they ship:

```html
<script>document.documentElement.classList.add("m-js");try{const t=localStorage.getItem("m-theme");if(t)document.documentElement.dataset.theme=t}catch{}</script>
<link rel="stylesheet" href="https://mosaddik.dev/tools/ui/v1/mosaddik.css">
<script src="https://mosaddik.dev/tools/ui/v1/ui.js" defer></script>
```

`/v1/` only ever gets fixes, so it won't break the page.

### npm

For projects with a bundler (Vite, Next.js, Astro, SvelteKit):

```sh
npm install mosaddik-ui
```

```js
import "mosaddik-ui";        // all the CSS: fonts, tokens, base, components
import "mosaddik-ui/ui.js";  // behavior; import it in client code only
```

Keep the theme script from A in the page `<head>`. Without a bundler, the same files are on the npm CDNs: `https://cdn.jsdelivr.net/npm/mosaddik-ui@1/v1/mosaddik.css` and `https://cdn.jsdelivr.net/npm/mosaddik-ui@1/v1/ui.js`.

### Either way

- The first script applies a saved light or dark choice before the first paint. Keep it.
- `mosaddik.css` loads fonts, tokens, base styles and components. To host fonts yourself, link `tokens.css`, `base.css` and `components.css` instead, in that order, and set `--m-font`, `--m-font-bn` and `--m-font-mono`.
- `ui.js` is needed for menus, dialogs, tabs, toasts, copy buttons, the theme switch, the slider fill, the color picker and the select list in Firefox and Safari. Load it unless the page truly has none of those. It runs in the browser only, so never import it in server code.
- Never paste the kit's CSS into the project's own stylesheets, and never fork it.

**React, Next.js, Vue, Svelte and Astro:** put the same tags in the root HTML or layout head. In Next.js App Router that's `app/layout.tsx`: use `<link>` in `<head>` and `<Script src="/mosaddik-ui/ui.js" strategy="afterInteractive" />`. Use the classes with `className`. No wrapper components are needed. If you write small wrappers, they must output exactly the markup below.

## 2. How to work

1. **Use kit classes before writing CSS.** Every class starts with `m-`. Variants are `m-thing--variant`, parts are `m-thing__part`, and state uses real attributes (`disabled`, `aria-selected`, `aria-invalid`, `aria-busy`, `hidden`).
2. **Write project CSS only for layout** that the kit doesn't cover, like grids and page sections. Build it from tokens (`var(--m-…)`). Never use raw hex colors, pixel spacing or font sizes when a token exists.
3. **Don't override kit components** to change their look. If something seems missing, compose existing pieces. If that really doesn't work, write a small project class with tokens and say so in your summary.
4. **Light and dark come for free.** Every token has a dark value. Never hard-code colors that only work in one theme. Test both by toggling `data-theme` on `<html>`.
5. **Accessibility is part of the markup below.** Keep the labels, `aria-*` attributes and roles exactly as shown.

## 3. Design rules (must follow)

Do:
- One primary button per screen (`m-btn--primary`, ink colored).
- Use signal orange (`m-btn--signal`, `--m-signal`) only for the single most important thing, like Record. If two things on one screen are orange, one of them is wrong.
- Use sentence case on every label, with no period at the end.
- Name buttons by what they do: "Download PNG", not "Submit" or "OK".
- Use tabular numbers for sizes, times and counts (`m-mono`, `m-num`, or the table's `is-num`).
- Give every field a visible `<label>`. Hints say what people can't guess. Errors say what's wrong and how to fix it.
- Icons are Lucide (https://lucide.dev) inline SVG at 16px with stroke 1.75, colored with `currentColor`. Put them inside the element, before the text.

Don't:
- Gradients, glows, colored shadows, glassy blobs.
- Emoji as icons, or an icon on every heading.
- Uppercase labels with wide letter spacing.
- Exclamation marks in interface text.
- Badges like "New" or "Pro" that don't reflect real state.
- Fake status dots. `m-status` only shows real, current state.

## 4. Tokens

Read them with `var(--m-…)`. Override them on `:root` only to theme a whole app.

**Color** (each has a dark twin):

| Token | Use |
|---|---|
| `--m-bg` | Page background |
| `--m-surface` | Cards, inputs, menus |
| `--m-sunken` | Wells, code, stage, table head |
| `--m-hover` | Hover fill on neutral things |
| `--m-line` / `--m-line-strong` | Hairlines / input borders and dividers that matter |
| `--m-ink` / `--m-ink-2` / `--m-ink-3` | Primary text and primary buttons / secondary text / hints, placeholders, meta |
| `--m-on-ink` | Text on ink fills |
| `--m-signal`, `--m-signal-hover`, `--m-signal-soft`, `--m-signal-text`, `--m-on-signal` | The one accent (orange): fill, hover, soft background, accent as text, text on fill |
| `--m-ok`, `--m-warn`, `--m-bad`, `--m-info` (+ `-soft`) | State only: saved, warning, failed, neutral fact |

**Type:** `--m-font`, `--m-font-bn` (Bangla), `--m-font-mono`. Sizes: `--m-text-xs` 12, `-sm` 13, `-md` 15 (body), `-lg` 17, `-xl` 20, `-2xl` 24, `-3xl` 30, `-4xl` 38, `-5xl` 48. Weights: `--m-weight` 400, `--m-weight-medium` 500, `--m-weight-strong` 600 (rare). Leading: `--m-leading-tight`, `--m-leading-snug`, `--m-leading`.

**Space (4px grid):** `--m-s-1` 4, `-2` 8, `-3` 12, `-4` 16, `-5` 20, `-6` 24, `-8` 32, `-10` 40, `-12` 48, `-16` 64, `-20` 80, `-24` 96.

**Size:** `--m-control-sm` 28, `--m-control` 36, `--m-control-lg` 44, `--m-measure` 64ch, `--m-page` 1120px, `--m-page-narrow` 720px, `--m-page-wide` 1320px.

**Shape:** `--m-radius-sm` 5, `--m-radius` 8 (controls), `--m-radius-lg` 12 (cards), `--m-radius-xl` 16 (dialogs), `--m-radius-full`.

**Depth:** `--m-shadow-sm`, `--m-shadow-pop` (menus, popovers), `--m-shadow-dialog`, `--m-focus` (focus ring as a box-shadow), `--m-scrim`.

**Motion:** `--m-ease` (the only curve), `--m-fast` 140ms (hover, press), `--m-base` 200ms (menus), `--m-slow` 360ms (entrances). They drop to 0 under reduced motion. Animate only `opacity` and `transform`.

**Layers:** `--m-z-sticky` 10, `--m-z-popover` 40, `--m-z-dialog` 50, `--m-z-toast` 60.

**Charts:** `--m-chart-1` … `--m-chart-6`, the series colors in order (ink, orange, blue, green, amber, gray), with dark twins.

**Icons as masks:** `--m-icon-chevron`, `--m-icon-chevron-right`, `--m-icon-check`, `--m-icon-x`, `--m-icon-calendar`, `--m-icon-clock`, `--m-icon-search`, `--m-icon-sort`, `--m-icon-arrow-up`, `--m-icon-star`. Usage: `background: currentColor; mask: var(--m-icon-check) center / contain no-repeat;`

## 5. Page skeleton

Every tool page uses the same bar and footer:

```html
<body>
  <header class="m-bar">
    <a class="m-brand" href="https://mosaddik.dev">
      <svg class="m-brand__mark" viewBox="0 0 22 22" aria-hidden="true"><rect x="1" y="1" width="20" height="20" rx="5" style="fill:var(--m-ink)"/><path d="M7 6v10M11 10v6M15 6v10" style="stroke:var(--m-on-ink)" stroke-width="2" stroke-linecap="round"/></svg>
      mosaddik.dev<span class="m-brand__tool">compress</span>
    </a>
    <nav class="m-bar__nav" aria-label="Main">
      <a class="m-bar__link" href="https://mosaddik.dev/tools">All tools</a>
      <a class="m-bar__link" href="https://mosaddik.dev/about">About</a>
    </nav>
    <button class="m-btn m-btn--ghost m-btn--icon m-btn--sm" type="button" data-theme-toggle aria-label="Dark theme"><!-- lucide: moon --></button>
  </header>

  <main class="m-page">
    <!-- page content -->
  </main>

  <footer class="m-foot">
    <span>Free, no sign-up. Files stay on your device.</span>
    <a href="/privacy">Privacy</a>
    <span class="m-foot__end">mosaddik.dev</span>
  </footer>
</body>
```

**Layout helpers:** `m-container` or `m-page` (max 1120px, centered), `m-container--narrow` (720px), `m-container--wide` (1320px, homepages and galleries), `m-stack` (vertical flex, gap set with `style="--m-gap:var(--m-s-3)"`), `m-row` (wrapping horizontal flex), `m-row--between`, `m-spacer` (flex: 1), `m-prose` (readable text block), `m-divider` (an `<hr>`).

**Grid:** `<div class="m-grid" style="--m-cols:3">` makes equal columns (12 by default). A child with `class="m-span" style="--m-span:8"` covers 8 columns, and `m-span--full` covers the whole row. `m-grid--auto` with `--m-min:220px` fits as many columns as there's room for. On phones, every child of a non-auto grid takes the full width. Use `--m-gap` for spacing.

**Text helpers:** `m-muted` (ink-2), `m-meta` (small ink-3), `m-mono`, `m-sr` (screen-reader only), `m-num` (tabular numbers).

## 6. Components

`<!-- lucide: name -->` marks where to put that Lucide icon as an inline SVG.

### Button
```html
<button class="m-btn m-btn--primary" type="button">Download PNG</button>  <!-- once per screen -->
<button class="m-btn" type="button">Copy image</button>                     <!-- everything else -->
<button class="m-btn m-btn--signal" type="button">Start recording</button>  <!-- the one action a tool exists for -->
<button class="m-btn m-btn--ghost" type="button">Reset</button>             <!-- toolbars -->
<button class="m-btn m-btn--danger" type="button">Delete</button>
<button class="m-btn m-btn--icon" type="button" aria-label="Copy" data-tip="Copy"><!-- lucide: copy --></button>
```
- Sizes: `m-btn--sm`, `m-btn--lg`. Full width: `m-btn--block`. Use `<a class="m-btn">` for links.
- Loading: put `aria-busy="true"` on the button and wrap its label in a `<span>`. A spinner replaces the label and the width stays the same.
- Joined buttons: wrap them in `<div class="m-btn-group">`.
- Icon-only buttons always need an `aria-label`. Add `data-tip` for a tooltip.

### Call to action
```html
<a class="m-btn m-btn--primary m-btn--lg m-btn--arrow" href="/start">Get started<!-- lucide: arrow-right --></a>
```
Use one per screen, for the single next step. `m-btn--arrow` nudges the last icon right on hover.

### Keycap and tooltip
```html
Press <span class="m-kbd">Ctrl</span> <span class="m-kbd">V</span> to paste
<button class="m-btn" type="button">Search <span class="m-kbd">/</span></button>
<button class="m-btn m-btn--icon" type="button" aria-label="Download" data-tip="Download"><!-- lucide: download --></button>
```
`data-tip-pos="bottom"` flips the tooltip below. Tooltips are names only, never instructions.

### Menu (needs ui.js)
```html
<button class="m-btn" type="button" data-menu="file-menu" aria-haspopup="menu" aria-expanded="false"><!-- lucide: ellipsis -->Actions</button>
<div class="m-menu" id="file-menu" popover role="menu">
  <button class="m-menu__item" type="button" role="menuitem"><!-- lucide: pencil -->Rename<span class="m-kbd">F2</span></button>
  <button class="m-menu__item" type="button" role="menuitem"><!-- lucide: copy -->Duplicate</button>
  <div class="m-menu__sep" role="separator"></div>
  <button class="m-menu__item m-menu__item--danger" type="button" role="menuitem"><!-- lucide: trash-2 -->Delete</button>
</div>
```
Add `data-align="end"` on the menu to align it to the button's right edge.

### Text field
```html
<div class="m-field">
  <label class="m-label" for="url">Website <span class="m-label__optional">optional</span></label>
  <input class="m-input" id="url" type="url" placeholder="https://example.com" aria-describedby="url-hint">
  <span class="m-hint" id="url-hint">Shown under your name on the invoice</span>
</div>

<div class="m-field">
  <label class="m-label" for="width">Width</label>
  <input class="m-input" id="width" value="12000" aria-invalid="true" aria-describedby="width-err">
  <span class="m-error" id="width-err">Use a width up to 8000 px</span>
</div>
```
- Sizes: `m-input--sm`, `m-input--lg`. Code or URLs: `m-input--mono`. Use `readonly` and `disabled` as usual.
- Text area: `<textarea class="m-textarea">`.
- Native types get the kit's look automatically: `search` (clear button), `number` (no spinner arrows), `date` and `time` (kit icons), `file` (kit button), and autofill.
- Color: `<input class="m-input" type="color">` opens the kit's own picker (ui.js). For swatches, add `list="id"` pointing at a `<datalist>` of hex `<option value="#…">`. Add `data-native` to keep the platform dialog.

### Input with an icon, unit or button
```html
<div class="m-input-group">
  <span class="m-addon"><!-- lucide: search --></span>
  <input class="m-input" type="search" placeholder="Search tools" aria-label="Search tools">
</div>
<div class="m-input-group">
  <input class="m-input" id="max" inputmode="numeric" value="500" aria-label="Max size">
  <span class="m-addon">KB</span>
</div>
<div class="m-input-group">
  <input class="m-input m-input--mono" id="share" value="https://…" readonly aria-label="Share link">
  <button class="m-btn m-btn--sm" type="button" data-copy="#share"><span data-copy-label>Copy</span></button>
</div>
```

### Select
```html
<div class="m-field">
  <label class="m-label" for="format">Format</label>
  <select class="m-select" id="format">
    <option>WebP</option>
    <option selected>JPG</option>
    <option disabled>HEIC</option>
    <optgroup label="Lossless"><option>PNG</option></optgroup>
  </select>
</div>
```
- Always use a real `<select>`. Never build a fake dropdown with divs.
- The kit draws the open list: natively in Chrome and Edge, and through ui.js in Firefox and Safari. `.value`, `change` events, labels and forms work as usual, and options changed in code update the list.
- Sizes: `m-select--sm`, `m-select--lg`. Use `aria-invalid="true"` and `disabled` as usual.

### Checkbox, radio, switch
```html
<label class="m-choice"><input class="m-check" type="checkbox" checked><span>Keep metadata</span></label>

<fieldset class="m-stack" style="--m-gap:var(--m-s-3);border:0;padding:0;margin:0">
  <legend class="m-sr">Resize</legend>
  <label class="m-choice"><input class="m-radio" type="radio" name="size" checked>
    <span class="m-choice__text"><span>Keep size</span><span class="m-hint">4032 × 3024</span></span></label>
  <label class="m-choice"><input class="m-radio" type="radio" name="size"><span>Fit to 1920 wide</span></label>
</fieldset>

<label class="m-choice"><input class="m-switch" type="checkbox" role="switch" checked><span>Remove silences</span></label>
```
- Use a switch when the change applies at once. If it waits for Save, use a checkbox.
- To get a mixed state, set `el.indeterminate = true` in JS.

### Segmented control (2 to 5 options, one always on)
```html
<div class="m-segmented" role="radiogroup" aria-label="Output format">
  <input type="radio" name="fmt" id="fmt-png" checked><label for="fmt-png">PNG</label>
  <input type="radio" name="fmt" id="fmt-jpg"><label for="fmt-jpg">JPG</label>
</div>
```

### Slider (always show the value)
```html
<div class="m-field">
  <div class="m-row m-row--between"><label class="m-label" for="q">Quality</label><output class="m-mono" for="q" id="q-out">82</output></div>
  <input class="m-range" id="q" type="range" min="10" max="100" value="82">
</div>
```
ui.js paints the filled part. Update the `<output>` yourself on `input`.

### Dropzone
```html
<label class="m-drop">
  <!-- lucide: upload -->
  <span class="m-drop__title">Drop images here or click to choose</span>
  <span class="m-hint">JPG, PNG or WebP, up to 50 MB each</span>
  <input type="file" accept="image/*" multiple>
</label>
```
ui.js adds `is-dragging` while a file is over it. Also handle paste (`Ctrl+V`) in your code.

### Card
```html
<div class="m-card">
  <div class="m-card__head"><span class="m-card__title">Export</span></div>
  <div class="m-card__body m-stack"> … </div>
  <div class="m-card__foot">
    <button class="m-btn" type="button">Cancel</button>
    <button class="m-btn m-btn--primary" type="button">Export</button>
  </div>
</div>
<a class="m-card m-card__body" href="/compress">…</a>  <!-- a whole card that is a link -->
```

### Stage (where a tool shows its result)
```html
<div class="m-stage">
  <img src="…" alt="Compressed result">
  <span class="m-stage__meta">512 × 512 · PNG · 4.1 KB</span>
</div>
```
`m-stage--plain` drops the checkerboard.

### File row
```html
<div class="m-file">
  <img class="m-file__thumb" src="…" alt="">
  <div class="m-file__body">
    <span class="m-file__name">photo-0412.jpg</span>
    <span class="m-file__meta">2.4 MB → 182 KB · <span class="is-good">−92%</span></span>
    <!-- while working: <progress class="m-progress" value="64" max="100" aria-label="Compressing photo-0412.jpg"></progress> -->
  </div>
  <button class="m-btn m-btn--sm" type="button"><!-- lucide: download -->Download</button>
  <button class="m-btn m-btn--ghost m-btn--sm m-btn--icon" type="button" aria-label="Remove"><!-- lucide: x --></button>
</div>
```

### Table
```html
<div class="m-table-wrap">
  <table class="m-table">
    <thead><tr><th>Item</th><th class="is-num">Amount</th></tr></thead>
    <tbody>
      <tr><td>Landing page design</td><td class="is-num">৳ 18,000</td></tr>
      <tr aria-selected="true"><td>Product photos</td><td class="is-num">৳ 10,800</td></tr>
    </tbody>
  </table>
</div>
```
`is-num` right-aligns numbers in mono. `is-muted` dims a cell.

### Tag and status
```html
<span class="m-tag">Draft</span>
<span class="m-tag m-tag--ok">Paid</span>   <!-- also --warn, --bad, --info, --outline -->
<span class="m-tag m-tag--outline">Bangla<button class="m-tag__x" type="button" aria-label="Remove Bangla"><!-- lucide: x --></button></span>
<span class="m-status m-status--live">Recording</span>  <!-- also --ok, --warn, --bad, or plain -->
```

### Tabs (needs ui.js)
```html
<div class="m-tabs" role="tablist" aria-label="Output">
  <button class="m-tab" role="tab" type="button" id="t-1" aria-controls="p-1" aria-selected="true">Preview</button>
  <button class="m-tab" role="tab" type="button" id="t-2" aria-controls="p-2" aria-selected="false">Files <span class="m-count">3</span></button>
</div>
<div class="m-tabpanel" role="tabpanel" id="p-1" aria-labelledby="t-1" tabindex="0">…</div>
<div class="m-tabpanel" role="tabpanel" id="p-2" aria-labelledby="t-2" tabindex="0" hidden>…</div>
```
Listen for the `m:tab` event on the tablist to react to changes.

### Accordion (FAQ, works without JS)
```html
<details class="m-details">
  <summary>Are my files uploaded anywhere?</summary>
  <div class="m-details__body">No. Everything runs in your browser.</div>
</details>
```

### Progress, meter, spinner, skeleton
```html
<progress class="m-progress" value="40" max="100" aria-label="Exporting MP4"></progress>  <!-- no value = travelling bar -->
<meter class="m-meter" value="7.6" min="0" max="10" low="7" high="9" optimum="0" aria-label="Storage used"></meter>
<span class="m-spinner"></span>   <!-- m-spinner--lg; add role="status" aria-label="Loading" when standalone -->
<span class="m-skeleton" style="width:60%"></span>
```

### Notice (stays until the situation changes)
```html
<div class="m-notice m-notice--warn" role="status">  <!-- --info, --ok, --warn, --bad (bad uses role="alert") -->
  <!-- lucide: triangle-alert -->
  <div class="m-notice__body">
    <span class="m-notice__title">Safari can't record system audio</span>
    <p>Your microphone will still be recorded.</p>
  </div>
</div>
```

### Toast (something just happened, needs ui.js)
```js
mui.toast("Link copied");
mui.toast("photo-0412.jpg compressed to 182 KB", { tone: "ok" });
mui.toast("Upload failed. The file is over 50 MB", { tone: "bad", action: { label: "Try again", onClick: retry } });
```
Options: `tone` ("ok", "bad" or "info"), `duration` in ms, `action`, `place` ("end" or "center" for a snackbar). Returns `{ close }`.

### Dialog (only for a decision that must come first, needs ui.js)
```html
<button class="m-btn m-btn--danger" type="button" data-dialog-open="del">Delete recording</button>
<dialog class="m-dialog" id="del" aria-labelledby="del-title">
  <div class="m-dialog__body">
    <h2 class="m-dialog__title" id="del-title">Delete this recording?</h2>
    <p>It will be removed from this browser. This can't be undone.</p>
  </div>
  <div class="m-dialog__foot">
    <button class="m-btn" type="button" data-dialog-close autofocus>Keep it</button>
    <button class="m-btn m-btn--primary" type="button" data-dialog-close value="delete">Delete recording</button>
  </div>
</dialog>
```
- Read the choice from `dialog.returnValue` in a `close` listener.
- `m-dialog--wide` makes it 640px. `data-static` stops a backdrop click from closing it.

### Empty state
```html
<div class="m-empty">
  <!-- lucide: inbox -->
  <span class="m-empty__title">No invoices yet</span>
  <p>Invoices you make are saved in this browser and listed here.</p>
  <button class="m-btn m-btn--primary" type="button"><!-- lucide: plus -->New invoice</button>
</div>
```

### Avatar
```html
<span class="m-avatar">MB</span>                                   <!-- initials -->
<span class="m-avatar m-avatar--lg"><img src="…" alt="Mosaddik Billah"></span>
<span class="m-avatar m-avatar--xl m-avatar--ink" data-status="online">MB</span>
<span class="m-avatar-group"><span class="m-avatar">MB</span><span class="m-avatar">MB</span><span class="m-avatar">+4</span></span>
```
- Sizes: `--sm` 24, default 32, `--lg` 40, `--xl` 56. Colors: default (neutral), `--signal`, `--ink`. Use `--square` for teams and apps.
- Use `data-status` with `online`, `busy` or `away`, and only for real presence.
- Never use photos of real people as placeholders. Use initials.

### Card with media
```html
<article class="m-card">
  <img class="m-card__media" src="…" alt="…">   <!-- 16:9; set --m-ratio for another shape -->
  <div class="m-card__body">…</div>
</article>
```

### Pagination
```html
<nav class="m-pagination" aria-label="Pages">
  <span class="m-pagination__info">41–60 of 312</span>   <!-- optional, pushes the rest right -->
  <a class="m-pagination__item" href="?page=2" aria-label="Previous page"><!-- lucide: chevron-left --></a>
  <a class="m-pagination__item" href="?page=1">1</a>
  <span class="m-pagination__gap">…</span>
  <a class="m-pagination__item" href="?page=3" aria-current="page">3</a>
  <a class="m-pagination__item" href="?page=4" aria-label="Next page"><!-- lucide: chevron-right --></a>
</nav>
```
Use `<button class="m-pagination__item">` when pages have no address. Disable with `disabled` or `aria-disabled="true"`.

### Image list
```html
<ul class="m-image-list" style="--m-min:160px">   <!-- --m-ratio for the tile shape, square by default -->
  <li class="m-image-list__item">
    <img src="…" alt="…">
    <div class="m-image-list__caption"><span>Dunes</span><span class="m-meta">1920 × 1600</span></div>
  </li>
</ul>
```
`m-image-list--masonry` keeps each image's own height. `m-image-list--overlay` lays the caption over the image.

### Timeline
```html
<ol class="m-timeline">
  <li class="m-timeline__item" data-state="done"><span class="m-timeline__time">10:02</span><span class="m-timeline__title">Files uploaded</span><p class="m-timeline__body">12 images, 48 MB</p></li>
  <li class="m-timeline__item" data-state="current"><span class="m-timeline__time">10:04</span><span class="m-timeline__title">Packing the zip</span></li>
  <li class="m-timeline__item"><span class="m-timeline__time">Next</span><span class="m-timeline__title">Ready to download</span></li>
</ol>
```

### Video player (needs ui.js)
```html
<div class="m-video">
  <video src="clip.mp4" poster="thumbnail.jpg" controls aria-label="What the video shows"></video>
</div>
```
- **Keep `controls`.** It's what shows without ui.js; ui.js swaps in the kit's controls (play, seek, time, mute, full screen) and a big play button.
- `poster` is the thumbnail shown before play.
- The frame fills its width at 16:9. Set `style="--m-ratio:1"` (or `4 / 5`, `9 / 16`) for another shape, and add `m-video--cover` to crop and fill instead of showing bars.
- Keys: Space or K plays, arrows skip 5 seconds, M mutes, F goes full screen. Control it through the `<video>` element as usual.

### Audio player (needs ui.js)
```html
<div class="m-audio">
  <img class="m-audio__cover" src="cover.jpg" alt="">   <!-- optional -->
  <div class="m-audio__main">
    <div class="m-audio__head"><span class="m-audio__title">Episode 12</span><span class="m-audio__meta">mosaddik.dev · 24 min</span></div>
    <audio src="episode.m4a" controls preload="metadata"></audio>
  </div>
</div>
```
ui.js adds play, 10-second skips, time and a seek bar. Keep `controls` for the no-JS fallback.

### Skeleton shapes
`m-skeleton` (a text line, set the width), `m-skeleton--title`, `m-skeleton--circle` (size with `--m-size`), `m-skeleton--block` (height with `--m-size`). Put `aria-hidden="true"` on skeleton groups.

### Backdrop
```html
<div class="m-backdrop" hidden><span class="m-spinner m-spinner--lg"></span><span>Exporting MP4</span></div>
```
Remove `hidden` while work blocks the page. `m-backdrop--local` covers only its positioned parent (`position: relative`), like a card that's saving.

### Snackbar
`mui.toast("Draft saved", { place: "center" })` shows the toast at the bottom center. It takes the same options as a toast.

### Copy button (needs ui.js)
`data-copy="text to copy"`, or `data-copy="#element-id"` to copy a field's value or an element's text. An inner `<span data-copy-label>` briefly reads "Copied".

### Combobox (a text field with suggestions, needs ui.js)
```html
<label class="m-label" for="city">City</label>
<input class="m-input m-combobox" id="city" list="cities" placeholder="Start typing">
<datalist id="cities"><option value="Dhaka"><option value="Chattogram"><option value="Sylhet"></datalist>
```
Accepts any text; the datalist is the source of suggestions, so options added later just work. For a fixed set of choices use a select.

### Tags input (needs ui.js)
```html
<span class="m-label" id="kw-label">Keywords</span>
<div class="m-tags-input" data-max="10">
  <input class="m-tags-input__field" placeholder="Add a keyword" aria-labelledby="kw-label">
  <input type="hidden" name="keywords" value="invoice,bangla">
</div>
```
Enter or comma adds, Backspace in the empty field removes the last. The hidden input holds the list comma-separated and fires `change`; the wrapper fires `m:tags` (detail is the array).

### Number stepper (needs ui.js)
```html
<span class="m-label" id="qty-label">Copies</span>
<div class="m-number">  <!-- m-number--sm for a small one; --m-width sets the field width -->
  <button class="m-number__btn" type="button" data-step="-1" aria-label="Fewer"><!-- lucide: minus --></button>
  <input class="m-number__input" type="number" value="1" min="1" max="99" step="1" aria-labelledby="qty-label">
  <button class="m-number__btn" type="button" data-step="1" aria-label="More"><!-- lucide: plus --></button>
</div>
```
min, max and step come from the input; buttons turn off at the limits and repeat while held.

### One-time code (needs ui.js for the boxes)
```html
<label class="m-label" for="code">Code from your email</label>
<div class="m-otp" data-split="3">
  <input class="m-otp__field" id="code" maxlength="6" inputmode="numeric" autocomplete="one-time-code">
</div>
```
One real input, so paste and SMS autofill work. The wrapper fires `m:complete` (detail is the code) when full. Put `aria-invalid="true"` on the input for a wrong code.

### Rating
```html
<fieldset class="m-rating">  <!-- m-rating--sm, m-rating--lg -->
  <legend class="m-sr">Rate this tool</legend>
  <input type="radio" name="rate" id="r5" value="5"><label for="r5" aria-label="5 stars"></label>
  <input type="radio" name="rate" id="r4" value="4"><label for="r4" aria-label="4 stars"></label>
  <input type="radio" name="rate" id="r3" value="3"><label for="r3" aria-label="3 stars"></label>
  <input type="radio" name="rate" id="r2" value="2"><label for="r2" aria-label="2 stars"></label>
  <input type="radio" name="rate" id="r1" value="1"><label for="r1" aria-label="1 star"></label>
</fieldset>
<span class="m-stars" style="--m-value:4.5" role="img" aria-label="4.5 out of 5"></span>  <!-- display only; m-stars--lg -->
```
Radios go from 5 down to 1, in that order.

### App shell (dashboards, needs ui.js for the toggle)
```html
<div class="m-shell">
  <aside class="m-sidebar" aria-label="Main">
    <div class="m-sidebar__head"><a class="m-brand" href="/"><!-- mark --><span class="m-sidebar__text">Store</span></a></div>
    <nav class="m-sidebar__nav">
      <a class="m-sidebar__link" href="/" aria-current="page"><!-- lucide: house --><span class="m-sidebar__text">Overview</span></a>
      <a class="m-sidebar__link" href="/orders"><!-- lucide: shopping-bag --><span class="m-sidebar__text">Orders</span><span class="m-count">12</span></a>
      <div class="m-sidebar__label">Insights</div>
      <a class="m-sidebar__link" href="/reports"><!-- lucide: chart-column --><span class="m-sidebar__text">Reports</span></a>
    </nav>
    <div class="m-sidebar__foot"><span class="m-avatar">MB</span><span class="m-sidebar__text">Mosaddik Billah</span></div>
  </aside>
  <div class="m-shell__main">
    <header class="m-topbar">
      <button class="m-btn m-btn--ghost m-btn--icon m-btn--sm" type="button" data-sidebar-toggle aria-label="Toggle sidebar"><!-- lucide: panel-left --></button>
      <nav class="m-breadcrumbs" aria-label="Breadcrumb">…</nav>
      <div class="m-topbar__end">…</div>
    </header>
    <main class="m-shell__content">
      <div class="m-shell__head"><h1 class="m-shell__title">Overview</h1><button class="m-btn m-btn--primary" type="button">New order</button></div>
      …
    </main>
  </div>
</div>
```
- Wrap every label in `m-sidebar__text` so the sidebar can fold to icons. The toggle folds it on wide screens (remembered) and opens it as a drawer at 900px and below.
- Use the app shell instead of `m-bar` for dashboards and admin screens. A full example: https://mosaddik.dev/tools/ui/examples/dashboard

### Stat card
```html
<div class="m-grid m-grid--fit" style="--m-min:220px">
  <div class="m-stat">
    <span class="m-stat__label">Revenue</span>
    <span class="m-stat__value" data-count-to="482300" data-prefix="৳ ">৳ 482,300</span>
    <span class="m-stat__foot"><span class="m-stat__delta m-stat__delta--up">12.4%</span>vs last month</span>
    <div class="m-chart" data-type="spark" data-values="22,28,25,31,36,41" data-label="Revenue, last 6 weeks"></div>
  </div>
</div>
```
Deltas: `--up` (green), `--down` (red), `--flat`; add `--invert` when down is good. `m-grid--fit` stretches a short row to the full width.

### Charts (needs ui.js)
```html
<div class="m-chart" data-type="bar" data-label="Orders by weekday" data-labels="Sat,Sun,Mon" data-values="168,182,201"></div>
<div class="m-chart" data-type="line" data-label="Visitors" data-labels="Jul,Aug,Sep"
  data-series='[{"name":"This year","values":[42,48,51]},{"name":"Last year","values":[31,34,39]}]'></div>
<div class="m-chart" data-type="donut" data-label="Orders by source" data-center-label="orders" data-labels="Search,Direct" data-values="512,254"></div>
```
- Types: `bar`, `line`, `area`, `spark` (tiny, no axes), `donut`. Values must be 0 or more.
- Always set `data-label` (screen readers get a hidden table). `data-prefix`/`data-suffix` format numbers; `data-color` colors a single series; a series in `data-series` may carry `"color"`.
- Height: `--m-height` (240px; spark 40px; donut 200px). Colors come from `--m-chart-1`…`--m-chart-6`, which follow the theme. Change data attributes and the chart redraws.
- Never pull in a chart library for these.

### Table: sort, select, bulk actions
```html
<div class="m-bulkbar" data-bulk-for="orders" hidden>
  <span class="m-bulkbar__count"><span data-bulk-count>0</span> selected</span>
  <button class="m-btn m-btn--sm" type="button">Mark shipped</button>
</div>
<div class="m-table-wrap m-table-wrap--sticky" style="--m-height:420px">
  <table class="m-table" id="orders" data-sortable>
    <thead><tr>
      <th class="is-check"><input class="m-check" type="checkbox" data-select-all aria-label="Select all"></th>
      <th aria-sort="ascending"><button class="m-table__sort" type="button">Customer</button></th>
      <th class="is-num"><button class="m-table__sort" type="button">Total</button></th>
      <th class="is-actions"><span class="m-sr">Actions</span></th>
    </tr></thead>
    <tbody>
      <tr>
        <td class="is-check"><input class="m-check" type="checkbox" data-select-row aria-label="Select order 4821"></td>
        <td>Mosaddik Billah</td>
        <td class="is-num" data-value="3450">৳ 3,450</td>
        <td class="is-actions"><button class="m-btn m-btn--ghost m-btn--icon m-btn--sm" type="button" data-menu="row-menu" aria-label="Actions for order 4821"><!-- lucide: ellipsis --></button></td>
      </tr>
      <tr class="m-table__empty" hidden><td colspan="4">No orders match these filters.</td></tr>
    </tbody>
  </table>
</div>
```
- `data-sortable` sorts rows in the page (by `data-value` when present). Without it ui.js only sets `aria-sort` and fires `m:sort` (detail `{ column, direction }`) so the app sorts on the server.
- Selection fires `m:select` (detail `{ count, rows }`). Loading rows: cells holding `m-skeleton`.

### Filter bar
```html
<div class="m-filterbar">
  <input class="m-input m-input--sm m-filterbar__search" type="search" placeholder="Search orders" aria-label="Search orders">
  <div class="m-row" style="--m-gap:var(--m-s-2)" data-single>
    <button class="m-chip" type="button" aria-pressed="false" data-value="paid">Paid</button>
    <button class="m-chip" type="button" aria-pressed="false" data-value="pending">Pending</button>
  </div>
  <span class="m-chip m-chip--removable">Dhaka only<button class="m-chip__x" type="button" data-chip-remove aria-label="Remove Dhaka only"><!-- lucide: x --></button></span>
  <button class="m-btn m-btn--ghost m-btn--sm" type="button" data-filter-clear>Clear all</button>
</div>
```
Events: `m:filter` (detail `{ pressed, value }`), `m:chip-remove`, `m:filter-clear`. `data-single` keeps one chip on at a time.

### Breadcrumbs
```html
<nav class="m-breadcrumbs" aria-label="Breadcrumb">
  <ol><li><a href="/">Store</a></li><li><a href="/orders">Orders</a></li><li><span aria-current="page">#4821</span></li></ol>
</nav>
```

### Drawer (a dialog from an edge, needs ui.js to open)
```html
<button class="m-btn" type="button" data-dialog-open="order">View order</button>
<dialog class="m-drawer" id="order" aria-labelledby="order-title">  <!-- m-drawer--left, m-drawer--bottom; --m-width -->
  <div class="m-drawer__head">
    <h2 class="m-drawer__title" id="order-title">Order #4821</h2>
    <button class="m-btn m-btn--ghost m-btn--icon m-btn--sm" type="button" data-dialog-close aria-label="Close"><!-- lucide: x --></button>
  </div>
  <div class="m-drawer__body">…</div>
  <div class="m-drawer__foot"><button class="m-btn" type="button" data-dialog-close>Close</button></div>
</dialog>
```
Use for details and forms that need room. A decision that must come first is still a dialog.

### Popover (no JS needed to open)
```html
<button class="m-btn" type="button" popovertarget="tip-lossless">What is lossless?</button>
<div class="m-popover" id="tip-lossless" popover>
  <span class="m-popover__title">Lossless</span>
  <p>The file gets smaller without changing a pixel.</p>
</div>
```
For a list of actions use a menu instead.

### Stepper
```html
<ol class="m-stepper">  <!-- m-stepper--vertical -->
  <li class="m-step" data-state="done"><span class="m-step__dot"></span><span class="m-step__body"><span class="m-step__label">Upload</span></span></li>
  <li class="m-step" data-state="current" aria-current="step"><span class="m-step__dot"></span><span class="m-step__body"><span class="m-step__label">Settings</span><span class="m-step__hint">Size and format</span></span></li>
  <li class="m-step"><span class="m-step__dot"></span><span class="m-step__body"><span class="m-step__label">Download</span></span></li>
</ol>
```

### Command palette (⌘K, needs ui.js)
```html
<dialog class="m-command" id="cmd" data-hotkey="k" aria-label="Search">
  <div class="m-command__search">
    <input class="m-command__input" placeholder="Search pages and actions" role="combobox" aria-expanded="true" aria-controls="cmd-list" aria-label="Search">
  </div>
  <div class="m-command__list" id="cmd-list" role="listbox">
    <div class="m-command__group">Pages</div>
    <a class="m-command__item" href="/orders" data-keywords="sales">Orders</a>
    <button class="m-command__item" type="button" data-theme-toggle data-keywords="dark light">Switch theme</button>
    <div class="m-command__empty" hidden>Nothing matches.</div>
  </div>
</dialog>
```
Opens on ⌘K / Ctrl K, from any `data-dialog-open="cmd"` button, or `mui.command("cmd")`. Items are real links or buttons; picking one fires `m:command` and closes it (`data-keep-open` keeps it).

### Progress ring
```html
<div class="m-ring" style="--m-value:64" role="progressbar" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" aria-label="Upload">64%</div>
```
`m-ring--sm` (no text), `--lg`, `--signal`, `--ok`, `--busy` (spins, unknown amount). Changing `--m-value` animates.

### Motion helpers (need ui.js, all respect reduced motion)
- Count-up: `<span data-count-to="1284" data-prefix="৳ " data-decimals="0">1,284</span>`. Write the final value inside.
- Ticker: `<span class="m-ticker" data-value="214">214</span>`. Set `el.dataset.value = 230` and the digits roll.
- Reveal: `data-reveal` fades one element in on scroll; `data-reveal="stagger"` does its children in turn. Needs the `m-js` class from the head snippet. Use on marketing pages and dashboards' first view, not on tool controls.
- Tabs slide their indicator, accordions open smoothly, toasts stack, and skeletons shimmer on their own.

## 7. ui.js reference

- Works through data attributes and handles elements added later.
- `window.mui.toast(message, options)`
- `window.mui.setTheme("light" | "dark" | "system")` and `window.mui.getTheme()`
- `window.mui.init(scope)`: re-runs setup (tabs, slider fill, selects, media players, charts, comboboxes, tags inputs, code boxes, count-ups, tickers, reveals) for markup injected inside `scope`. Most of these are picked up on their own when added to the page.
- `window.mui.command(idOrElement)`: opens a command palette.
- Events (all bubble): `m:theme` on `document`, `m:tab` on a tablist, `m:sort` and `m:select` on a table, `m:filter`, `m:chip-remove`, `m:filter-clear` in a filter bar, `m:command` on a command palette, `m:tags` on a tags input, `m:complete` on a code input.

## 8. Before you finish

Check each of these:
- [ ] The kit is in `mosaddik-ui/` (or linked from the CDN) with the three head tags, and none of its CSS is pasted into project styles.
- [ ] No raw hex colors, pixel spacing or font sizes where a token exists.
- [ ] One primary button per screen. Orange only on the one key action.
- [ ] Every field has a visible label. Every icon-only button has an `aria-label`.
- [ ] Sentence case, buttons named by action, no exclamation marks, no emoji icons.
- [ ] Looks right in light and dark (toggle `data-theme="dark"` on `<html>`).
- [ ] Keyboard works: Tab reaches every control, focus rings show, and Escape closes menus and dialogs.
- [ ] Charts are kit charts with a `data-label`, not a chart library. Dashboards use the app shell and stat cards.
