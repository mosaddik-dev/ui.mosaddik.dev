/* Docs site only. Builds code panels, token tables and the demos. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const cssVar = (name) => getComputedStyle(root).getPropertyValue(name).trim();

  /* ---------------------------------------------------------- code panels */
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function cleanHTML(preview) {
    const clone = preview.cloneNode(true);
    clone.querySelectorAll("[data-docs-skip], [data-m-generated]").forEach((n) => n.remove());
    let html = clone.innerHTML;
    // icon sprite references become a note to drop in the Lucide icon
    html = html.replace(/<svg[^>]*>\s*<use href="#i-([\w-]+)"><\/use>\s*<\/svg>/g, '<svg><!-- lucide: $1 --></svg>');
    html = html
      .replace(/ tabindex="-?\d+"/g, "")
      .replace(/ data-docs-[\w-]+(="[^"]*")?/g, "")
      .replace(/<(video|audio)([^>]*?) data-m-enhanced(="[^"]*")?/g, "<$1$2 controls")
      .replace(/ data-m-enhanced(="[^"]*")?/g, "")
      .replace(/(class="m-video[^"]*") role="group" aria-label="[^"]*"/g, "$1")
      .replace(/ class="(m-video|m-audio)[^"]*"/g, (m, c) => ` class="${c}"`)
      .replace(/ id="m-select-label-[^"]*"/g, "")
      // state ui.js adds at runtime: combobox wiring, slide and stack vars, reveal classes
      .replace(/<input[^>]*m-combobox[^>]*>/g, (tag) => tag.replace(/ (role|aria-autocomplete|aria-expanded|aria-controls|aria-activedescendant|autocomplete)="[^"]*"/g, ""))
      .replace(/ data-m-list="([^"]*)"/g, ' list="$1"')
      .replace(/ data-m-[\w-]+(="[^"]*")?/g, "")
      .replace(/ style="([^"]*)"/g, (m, css) => {
        const kept = css.split(";").map((d) => d.trim()).filter((d) => d && !/^--_[\w-]+\s*:/.test(d)).join("; ");
        return kept ? ` style="${kept}"` : "";
      })
      .replace(/ class="([^"]*)"/g, (m, c) => ` class="${c.split(/\s+/).filter((x) => !/^is-(revealed|drawn|done)$/.test(x)).join(" ")}"`)
      .replace(/=""/g, "");
    const lines = html.replace(/^\n+|\s+$/g, "").split("\n");
    const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length));
    return lines.map((l) => l.slice(indent)).join("\n");
  }

  function highlight(src) {
    return esc(src)
      .replace(/(&lt;!--.*?--&gt;)/g, '<span class="c">$1</span>')
      .replace(/(&lt;\/?)([\w-]+)/g, '$1<span class="t">$2</span>')
      .replace(/ ([\w-:@]+)=(&quot;.*?&quot;)/g, ' <span class="a">$1</span>=<span class="s">$2</span>');
  }

  $$(".d-spec").forEach((spec, i) => {
    const preview = $(".d-spec__preview", spec);
    if (!preview || spec.hasAttribute("data-nocode")) return;
    const code = cleanHTML(preview);
    const bar = document.createElement("div");
    bar.className = "d-spec__bar";
    bar.innerHTML = `
      <span class="d-spec__name">${esc(spec.dataset.name || "HTML")}</span>
      <button class="m-btn m-btn--ghost m-btn--sm" type="button" aria-expanded="false" aria-controls="code-${i}">Show code</button>
      <button class="m-btn m-btn--ghost m-btn--sm m-btn--icon" type="button" aria-label="Copy code" data-tip="Copy"><svg><use href="#i-copy"></use></svg></button>`;
    const pre = document.createElement("pre");
    pre.className = "d-code";
    pre.id = `code-${i}`;
    pre.hidden = true;
    pre.innerHTML = `<code>${highlight(code)}</code>`;
    spec.append(bar, pre);

    const [toggle, copyBtn] = $$("button", bar);
    toggle.addEventListener("click", () => {
      const open = pre.hidden;
      pre.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Hide code" : "Show code";
    });
    copyBtn.addEventListener("click", async () => {
      await navigator.clipboard.writeText(code);
      mui.toast("Code copied", { tone: "ok" });
    });
  });

  // static code blocks
  $$("pre.d-block > code").forEach((c) => { c.innerHTML = highlight(c.textContent.replace(/^\n+|\s+$/g, "")); });

  /* ---------------------------------------------------------- color swatches */
  const swatchGroups = {
    surfaces: [
      ["Page", "--m-bg", "Behind everything"],
      ["Surface", "--m-surface", "Cards, inputs, menus"],
      ["Sunken", "--m-sunken", "Wells, code, the stage"],
      ["Hover", "--m-hover", "Hover on neutral things"],
      ["Line", "--m-line", "Hairlines between things"],
      ["Line strong", "--m-line-strong", "Input borders"],
    ],
    text: [
      ["Ink", "--m-ink", "Text, primary buttons"],
      ["Ink 2", "--m-ink-2", "Secondary text"],
      ["Ink 3", "--m-ink-3", "Hints, meta, placeholders"],
    ],
    accent: [
      ["Signal", "--m-signal", "The one thing that matters"],
      ["Signal hover", "--m-signal-hover", "Hover and press"],
      ["Signal soft", "--m-signal-soft", "Selection, drag target"],
      ["Signal text", "--m-signal-text", "Accent used as text"],
    ],
    meaning: [
      ["Good", "--m-ok", "Saved, smaller, passed"],
      ["Warning", "--m-warn", "Will work, with a catch"],
      ["Bad", "--m-bad", "Failed, invalid, delete"],
      ["Info", "--m-info", "Neutral facts"],
    ],
  };
  function paintSwatches() {
    $$("[data-swatches]").forEach((grid) => {
      grid.innerHTML = swatchGroups[grid.dataset.swatches]
        .map(([name, v, use]) => `
          <div class="d-swatch">
            <div class="d-swatch__chip" style="background:var(${v})"></div>
            <div class="d-swatch__info">
              <span class="d-swatch__name">${name}</span>
              <span class="d-swatch__var">${v}</span>
              <span class="d-swatch__hex">${cssVar(v)}</span>
              <span class="d-swatch__use">${use}</span>
            </div>
          </div>`)
        .join("");
    });
  }
  paintSwatches();
  document.addEventListener("m:theme", paintSwatches);
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", paintSwatches);

  /* ---------------------------------------------------------- type scale */
  const scale = [
    ["5xl", "48", "Marketing headline", "-0.03em"],
    ["4xl", "38", "Tool page title", "-0.02em"],
    ["3xl", "30", "Page title", "-0.015em"],
    ["2xl", "24", "Section title", "-0.01em"],
    ["xl", "20", "Card title", "0"],
    ["lg", "17", "Lead text and dialog titles", "0"],
    ["md", "15", "Body text, buttons and fields", "0"],
    ["sm", "13", "Hints, labels and dense rows", "0"],
    ["xs", "12", "Table heads, tags and meta", "0"],
  ];
  const typeEl = $("[data-type-scale]");
  if (typeEl) {
    typeEl.innerHTML = scale
      .map(([k, px, use, ls]) => `
        <div class="d-type__row">
          <div class="d-type__meta"><b>--m-text-${k}</b><span>${px}px · ${+px >= 20 ? 500 : 400}</span></div>
          <div class="d-type__sample" style="font-size:var(--m-text-${k});letter-spacing:${ls};font-weight:${+px >= 20 ? 500 : 400};line-height:1.25">${use}</div>
        </div>`)
      .join("");
  }

  /* ---------------------------------------------------------- spacing */
  const spaceEl = $("[data-space]");
  if (spaceEl) {
    const steps = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24];
    spaceEl.innerHTML = steps
      .map((s) => `<div class="d-space__row"><b>--m-s-${s}</b><span>${s * 4}px</span><span class="d-space__bar" style="width:${s * 4}px"></span></div>`)
      .join("");
  }

  /* ---------------------------------------------------------- motion */
  const motion = $(".d-motion");
  $("[data-play-motion]")?.addEventListener("click", () => {
    const w = $(".d-motion__track", motion).clientWidth;
    motion.style.setProperty("--_w", `${w}px`);
    motion.classList.toggle("is-on");
  });

  /* ---------------------------------------------------------- demos */
  document.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target.closest("[data-demo]") : null;
    if (!t) return;
    const kind = t.dataset.demo;
    if (kind === "busy") {
      t.setAttribute("aria-busy", "true");
      setTimeout(() => { t.removeAttribute("aria-busy"); mui.toast("Changes saved", { tone: "ok" }); }, 1400);
    }
    if (kind === "toast") mui.toast("Link copied");
    if (kind === "ticker") { const tk = $("#demo-ticker"); tk.dataset.value = Math.round(800 + Math.random() * 9000); }
    if (kind === "ring") { const r = $("#demo-ring"); const v = Math.round(Math.random() * 100); r.style.setProperty("--m-value", v); r.setAttribute("aria-valuenow", v); r.textContent = `${v}%`; }
    if (kind === "reveal") {
      const g = t.closest(".d-spec__preview").querySelector("[data-reveal]");
      const kids = [...g.children];
      kids.forEach((k) => (k.style.transition = "none"));
      g.classList.remove("is-revealed");
      void g.offsetWidth;
      kids.forEach((k) => (k.style.transition = ""));
      requestAnimationFrame(() => g.classList.add("is-revealed"));
    }
    if (kind === "snackbar") mui.toast("Draft saved", { place: "center", action: { label: "Undo", onClick: () => {} } });
    if (kind === "backdrop") {
      const b = $("#demo-backdrop");
      b.hidden = false;
      setTimeout(() => { b.hidden = true; }, 1600);
    }
    if (kind === "toast-ok") mui.toast("photo-0412.jpg compressed to 182 KB", { tone: "ok" });
    if (kind === "toast-bad") mui.toast("Upload failed. The file is over 50 MB", { tone: "bad", action: { label: "Try again", onClick: () => {} } });
    if (kind === "toast-undo") mui.toast("3 files removed", { action: { label: "Undo", onClick: () => mui.toast("Files restored") } });
    if (kind === "progress") {
      const bar = $("#demo-progress");
      const label = $("#demo-progress-label");
      let v = 0;
      t.disabled = true;
      const step = () => {
        v = Math.min(100, v + 4 + Math.random() * 9);
        bar.value = v;
        label.textContent = `${Math.round(v)}%`;
        if (v < 100) setTimeout(step, 120);
        else t.disabled = false;
      };
      step();
    }
  });

  // dropzone demo: list chosen files
  $("#demo-drop-input")?.addEventListener("change", (e) => {
    const files = [...e.target.files];
    if (files.length) mui.toast(`${files.length} ${files.length === 1 ? "file" : "files"} added`, { tone: "ok" });
  });

  /* ---------------------------------------------------------- example: password tool */
  const x = {
    out: $("#x-pass"),
    len: $("#x-len"),
    lenOut: $("#x-len-out"),
    upper: $("#x-upper"),
    digits: $("#x-digits"),
    symbols: $("#x-symbols"),
    meter: $("#x-meter"),
    label: $("#x-strength-label"),
  };
  function generate() {
    if (!x.out) return;
    let set = "abcdefghijkmnopqrstuvwxyz";
    if (x.upper.checked) set += "ABCDEFGHJKLMNPQRSTUVWXYZ";
    if (x.digits.checked) set += "23456789";
    if (x.symbols.checked) set += "!#$%&*+-=?@^_~";
    const n = +x.len.value;
    const rand = crypto.getRandomValues(new Uint32Array(n));
    const pass = [...rand].map((r) => set[r % set.length]).join("");
    x.out.innerHTML = [...pass]
      .map((c) => (/[0-9]/.test(c) ? `<span class="n">${c}</span>` : /[a-zA-Z]/.test(c) ? c : `<span class="y">${esc(c)}</span>`))
      .join("");
    x.lenOut.textContent = n;
    const bits = n * Math.log2(set.length);
    const level = bits < 45 ? 1 : bits < 64 ? 2 : bits < 90 ? 3 : 4;
    x.meter.dataset.level = level;
    x.label.textContent = `${["Weak", "Fair", "Strong", "Very strong"][level - 1]} · ${Math.round(bits)} bits`;
  }
  if (x.out) {
    ["input", "change"].forEach((ev) => [x.len, x.upper, x.digits, x.symbols].forEach((el) => el.addEventListener(ev, generate)));
    $("#x-again").addEventListener("click", generate);
    document.addEventListener("keydown", (e) => {
      if (e.key.toLowerCase() !== "r" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, select, [contenteditable]")) return;
      generate();
    });
    generate();
  }

  /* ---------------------------------------------------------- nav: current section, mobile drawer */
  const links = $$(".d-nav a");
  const byId = new Map(links.filter((a) => a.getAttribute("href").startsWith("#")).map((a) => [a.getAttribute("href").slice(1), a]));
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => a.removeAttribute("aria-current"));
        byId.get(en.target.id)?.setAttribute("aria-current", "true");
      });
    },
    { rootMargin: "-10% 0px -80% 0px" },
  );
  $$(".d-section[id]").forEach((s) => io.observe(s));

  const shell = $(".d-shell");
  $("[data-nav-open]")?.addEventListener("click", () => shell.classList.add("is-nav-open"));
  links.forEach((a) => a.addEventListener("click", () => shell.classList.remove("is-nav-open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") shell.classList.remove("is-nav-open"); });
})();
