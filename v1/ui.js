/* mosaddik ui — behavior v1
   Optional. The CSS works without it; this adds the parts CSS cannot do.
   Load with <script src=".../v1/ui.js" defer></script>.
   Everything is wired by data attributes and works for elements added later.
   API on window.mui: toast(), setTheme(), getTheme(), init(), command(). */
(() => {
  "use strict";
  if (window.mui) return;

  const doc = document;
  const root = doc.documentElement;
  root.classList.add("m-js");
  const THEME_KEY = "m-theme";
  const icons = {
    ok: '<path d="M20 6 9 17l-5-5"/>',
    bad: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4.5M12 16h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    play: '<path d="M6 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L7.5 3.64A1 1 0 0 0 6 4.5Z"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    volume: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
    muted: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>',
    expand: '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>',
    shrink: '<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>',
    back: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    forward: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
    pipette: '<path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/>',
  };
  const svg = (name) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;

  /* ---------------------------------------------------------- theme
     data-theme on <html>: "light", "dark" or absent (follow the OS).
     Put this in <head> to avoid a flash before ui.js loads:
     <script>try{const t=localStorage.getItem("m-theme");if(t)document.documentElement.dataset.theme=t}catch{}</script> */
  function getTheme() {
    const set = root.dataset.theme;
    if (set) return set;
    return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function setTheme(theme) {
    if (theme === "system") {
      delete root.dataset.theme;
      try { localStorage.removeItem(THEME_KEY); } catch {}
    } else {
      root.dataset.theme = theme;
      try { localStorage.setItem(THEME_KEY, theme); } catch {}
    }
    doc.querySelectorAll("[data-theme-toggle]").forEach((b) => b.setAttribute("aria-pressed", String(getTheme() === "dark")));
    doc.dispatchEvent(new CustomEvent("m:theme", { detail: getTheme() }));
  }
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) root.dataset.theme = saved;
  } catch {}

  /* ---------------------------------------------------------- toast
     mui.toast("Copied")  ·  mui.toast("Upload failed", { tone: "bad", action: { label: "Retry", onClick } }) */
  // place: "end" (bottom right, the default) or "center" (bottom center, a snackbar)
  const toasters = {};
  function toast(message, opts = {}) {
    const { tone, duration = tone === "bad" ? 6000 : 3200, action, place = "end" } = opts;
    let toaster = toasters[place];
    if (!toaster) {
      toaster = toasters[place] = doc.createElement("div");
      toaster.className = "m-toaster" + (place === "center" ? " m-toaster--center" : "");
      toaster.setAttribute("role", "status");
      toaster.setAttribute("aria-live", "polite");
      doc.body.appendChild(toaster);
    }
    const el = doc.createElement("div");
    el.className = "m-toast" + (tone ? ` m-toast--${tone}` : "");
    el.innerHTML = (tone && icons[tone] ? svg(tone) : "") + '<span class="m-toast__text"></span>';
    el.querySelector(".m-toast__text").textContent = message;
    if (action) {
      const b = doc.createElement("button");
      b.className = "m-btn m-btn--sm";
      b.type = "button";
      b.textContent = action.label;
      b.addEventListener("click", () => { action.onClick?.(); close(); });
      el.appendChild(b);
    }
    const x = doc.createElement("button");
    x.className = "m-btn m-btn--sm m-btn--icon";
    x.type = "button";
    x.setAttribute("aria-label", "Dismiss");
    x.innerHTML = svg("x");
    x.addEventListener("click", () => close());
    el.appendChild(x);
    toaster.appendChild(el);
    restack(toaster);

    let timer = setTimeout(close, duration);
    el.addEventListener("mouseenter", () => clearTimeout(timer));
    el.addEventListener("mouseleave", () => { timer = setTimeout(close, 1600); });
    function close() {
      clearTimeout(timer);
      if (el.classList.contains("is-leaving")) return;
      el.classList.add("is-leaving");
      restack(toaster);
      const done = () => { el.remove(); restack(toaster); };
      el.addEventListener("animationend", done, { once: true });
      setTimeout(done, 400);
    }
    return { close };
  }

  /* ---------------------------------------------------------- tabs
     <div class="m-tabs" role="tablist"><button class="m-tab" role="tab" aria-controls="p1" aria-selected="true">…
     <div class="m-tabpanel" role="tabpanel" id="p1">… */
  function selectTab(tab, focus) {
    const list = tab.closest('[role="tablist"]');
    list.querySelectorAll('[role="tab"]').forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = doc.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
    slideTabs(list);
    list.dispatchEvent(new CustomEvent("m:tab", { bubbles: true, detail: tab }));
  }
  function initTabs(scope = doc) {
    scope.querySelectorAll('[role="tablist"]').forEach((list) => {
      const tabs = [...list.querySelectorAll('[role="tab"]')];
      const current = tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0];
      if (current) selectTab(current, false);
      if (tabRO && list.classList.contains("m-tabs")) tabs.forEach((t) => tabRO.observe(t));
    });
  }

  /* ---------------------------------------------------------- menus
     <button data-menu="m1">…</button>  <div class="m-menu" id="m1" popover>…</div> */
  function placeMenu(menu, anchor) {
    const r = anchor.getBoundingClientRect();
    const m = menu.getBoundingClientRect();
    const gap = 6;
    let top = r.bottom + gap;
    if (top + m.height > innerHeight - 8) top = Math.max(8, r.top - gap - m.height);
    let left = menu.dataset.align === "end" ? r.right - m.width : r.left;
    left = Math.min(Math.max(8, left), innerWidth - m.width - 8);
    menu.style.top = `${top}px`;
    menu.style.left = `${left}px`;
  }

  /* ---------------------------------------------------------- copy
     <button data-copy="text">  or  data-copy="#input-id" to copy a field's value */
  async function copy(btn) {
    const src = btn.dataset.copy;
    let text = src;
    if (src && src.startsWith("#")) {
      const el = doc.querySelector(src);
      text = el ? ("value" in el ? el.value : el.textContent) : "";
    }
    try {
      await navigator.clipboard.writeText(text);
      const label = btn.querySelector("[data-copy-label]");
      const before = label ? label.textContent : null;
      btn.setAttribute("data-copied", "");
      if (label) label.textContent = "Copied";
      if (btn.dataset.tip) { btn.dataset.tipBefore = btn.dataset.tip; btn.dataset.tip = "Copied"; }
      setTimeout(() => {
        btn.removeAttribute("data-copied");
        if (label) label.textContent = before;
        if (btn.dataset.tipBefore) { btn.dataset.tip = btn.dataset.tipBefore; delete btn.dataset.tipBefore; }
      }, 1400);
    } catch {
      toast("Couldn't copy. Select the text and press Ctrl+C", { tone: "bad" });
    }
  }

  /* ---------------------------------------------------------- range fill */
  function paintRange(r) {
    const min = +r.min || 0, max = +r.max || 100;
    r.style.setProperty("--_p", `${((r.value - min) / (max - min)) * 100}%`);
  }

  /* ---------------------------------------------------------- select
     Chrome and Edge draw <select class="m-select"> with the kit's list in CSS
     (appearance: base-select). Elsewhere this builds the same list: a combobox
     button and a listbox popover next to the select, which stays in the page
     (hidden) so forms, labels, .value and change events keep working.
     If you change a select's options in code, the list follows on its own. */
  const nativeSelect = !!(window.CSS && CSS.supports("appearance", "base-select"));
  const selects = new WeakMap(); // select, button, listbox and option -> state
  let uid = 0;

  function enhanceSelect(sel) {
    if (nativeSelect || selects.has(sel) || sel.multiple || sel.size > 1) return;
    const n = ++uid;
    const btn = doc.createElement("button");
    btn.type = "button";
    btn.className = `${sel.className} m-select__button`;
    btn.setAttribute("data-m-generated", "");
    btn.setAttribute("role", "combobox");
    btn.setAttribute("aria-haspopup", "listbox");
    btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = '<span class="m-select__value"></span><span class="m-select__chevron" aria-hidden="true"></span>';

    const list = doc.createElement("div");
    list.className = "m-listbox" + (sel.classList.contains("m-select--sm") ? " m-listbox--sm" : "");
    list.id = `m-listbox-${n}`;
    list.setAttribute("data-m-generated", "");
    list.setAttribute("role", "listbox");
    list.setAttribute("popover", "manual");
    btn.setAttribute("aria-controls", list.id);

    // the button takes the select's labels; a click on a label lands on the button
    const labels = [...(sel.labels || [])];
    labels.forEach((l, i) => { if (!l.id) l.id = `m-select-label-${n}-${i}`; });
    if (labels.length) {
      btn.setAttribute("aria-labelledby", labels.map((l) => l.id).join(" "));
      list.setAttribute("aria-labelledby", labels.map((l) => l.id).join(" "));
    } else if (sel.getAttribute("aria-label")) {
      btn.setAttribute("aria-label", sel.getAttribute("aria-label"));
      list.setAttribute("aria-label", sel.getAttribute("aria-label"));
    }

    sel.setAttribute("data-m-enhanced", "");
    sel.tabIndex = -1;
    sel.after(btn, list);

    const s = { sel, btn, list, opts: [], active: -1, typed: "", typedTimer: 0 };
    [sel, btn, list].forEach((el) => selects.set(el, s));
    renderSelect(s);
    new MutationObserver(() => renderSelect(s)).observe(sel, {
      childList: true, subtree: true, characterData: true, attributes: true,
      attributeFilter: ["disabled", "selected", "label", "aria-invalid", "aria-describedby"],
    });
  }

  function renderSelect(s) {
    const { sel, list } = s;
    list.textContent = "";
    s.opts = [];
    const addOption = (opt, parent) => {
      const o = doc.createElement("div");
      o.className = "m-option";
      o.id = `${list.id}-${s.opts.length}`;
      o.setAttribute("role", "option");
      o.textContent = opt.label || opt.textContent;
      if (opt.disabled || opt.parentElement.disabled) o.setAttribute("aria-disabled", "true");
      selects.set(o, s);
      s.opts.push(o);
      parent.appendChild(o);
    };
    [...sel.children].forEach((child) => {
      if (child.tagName === "OPTION") addOption(child, list);
      if (child.tagName === "OPTGROUP") {
        const g = doc.createElement("div");
        g.className = "m-optgroup";
        g.setAttribute("role", "group");
        const head = doc.createElement("div");
        head.className = "m-optgroup__label";
        head.id = `${list.id}-g${list.children.length}`;
        head.textContent = child.label;
        g.setAttribute("aria-labelledby", head.id);
        g.appendChild(head);
        [...child.children].forEach((o) => o.tagName === "OPTION" && addOption(o, g));
        list.appendChild(g);
      }
    });
    syncSelect(s);
  }

  function syncSelect(s) {
    const { sel, btn } = s;
    const opt = sel.selectedOptions[0];
    btn.querySelector(".m-select__value").textContent = opt ? opt.label || opt.textContent : "";
    s.opts.forEach((o, i) => o.setAttribute("aria-selected", String(i === sel.selectedIndex)));
    btn.disabled = sel.disabled;
    ["aria-invalid", "aria-describedby", "title"].forEach((a) =>
      sel.hasAttribute(a) ? btn.setAttribute(a, sel.getAttribute(a)) : btn.removeAttribute(a));
    if (sel.disabled) closeSelect(s);
  }

  const isOpen = (s) => s.list.matches(":popover-open");
  const enabled = (s, i) => s.opts[i] && s.opts[i].getAttribute("aria-disabled") !== "true";

  function setActive(s, i) {
    s.opts[s.active]?.classList.remove("is-active");
    s.active = i;
    const o = s.opts[i];
    if (!o) return s.btn.removeAttribute("aria-activedescendant");
    o.classList.add("is-active");
    s.btn.setAttribute("aria-activedescendant", o.id);
    o.scrollIntoView({ block: "nearest" });
  }

  function step(s, from, dir) {
    for (let i = from + dir; i >= 0 && i < s.opts.length; i += dir) if (enabled(s, i)) return i;
    return from;
  }

  function openSelect(s) {
    if (s.btn.disabled || isOpen(s)) return;
    s.list.style.minWidth = `${s.btn.offsetWidth}px`;
    s.list.showPopover();
    s.btn.setAttribute("aria-expanded", "true");
    placeMenu(s.list, s.btn);
    const cur = s.sel.selectedIndex;
    setActive(s, enabled(s, cur) ? cur : step(s, -1, 1));
  }

  function closeSelect(s) {
    if (!isOpen(s)) return;
    s.list.hidePopover();
    s.btn.setAttribute("aria-expanded", "false");
    setActive(s, -1);
  }

  function pickOption(s, i, { close = true } = {}) {
    if (!enabled(s, i)) return;
    if (s.sel.selectedIndex !== i) {
      s.sel.selectedIndex = i;
      s.sel.dispatchEvent(new Event("input", { bubbles: true }));
      s.sel.dispatchEvent(new Event("change", { bubbles: true }));
    }
    syncSelect(s);
    if (close) { closeSelect(s); s.btn.focus(); }
  }

  // type to jump: "p" goes to PNG, "pn" stays on it, "p" again moves to the next P
  function typeahead(s, key) {
    clearTimeout(s.typedTimer);
    s.typedTimer = setTimeout(() => { s.typed = ""; }, 600);
    const same = s.typed.length === 1 && s.typed === key;
    s.typed = same ? key : s.typed + key;
    const start = isOpen(s) ? s.active : s.sel.selectedIndex;
    const count = s.opts.length;
    for (let k = 1; k <= count; k++) {
      const i = (start + (same || s.typed.length === 1 ? k : k - 1) + count) % count;
      if (enabled(s, i) && s.opts[i].textContent.trim().toLowerCase().startsWith(s.typed)) {
        return isOpen(s) ? setActive(s, i) : pickOption(s, i, { close: false });
      }
    }
  }

  function selectKeydown(e, s) {
    const open = isOpen(s);
    const k = e.key;
    if (k === "ArrowDown" || k === "ArrowUp") {
      e.preventDefault();
      if (!open || e.altKey) return open ? closeSelect(s) : openSelect(s);
      return setActive(s, step(s, s.active, k === "ArrowDown" ? 1 : -1));
    }
    if ((k === "Home" || k === "End") && open) {
      e.preventDefault();
      return setActive(s, k === "Home" ? step(s, -1, 1) : step(s, s.opts.length, -1));
    }
    if (k === "PageDown" || k === "PageUp") {
      if (!open) return;
      e.preventDefault();
      let i = s.active;
      for (let n = 0; n < 8; n++) i = step(s, i, k === "PageDown" ? 1 : -1);
      return setActive(s, i);
    }
    if (k === "Enter" || (k === " " && !s.typed)) {
      e.preventDefault();
      return open ? pickOption(s, s.active) : openSelect(s);
    }
    if (k === "Escape" && open) { e.preventDefault(); e.stopPropagation(); return closeSelect(s); }
    if (k === "Tab" && open) return closeSelect(s);
    if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); typeahead(s, k.toLowerCase()); }
  }

  // anything outside the open list closes it, like the platform's own
  doc.addEventListener("pointerdown", (e) => {
    const t = e.target instanceof Element ? e.target : null;
    doc.querySelectorAll(".m-listbox:popover-open").forEach((list) => {
      const s = selects.get(list);
      if (s && t && !list.contains(t) && !s.btn.contains(t)) closeSelect(s);
    });
  }, true);
  const closeAllSelects = (e) => {
    doc.querySelectorAll(".m-listbox:popover-open").forEach((list) => {
      if (e && e.target instanceof Node && list.contains(e.target)) return;
      const s = selects.get(list);
      if (s) closeSelect(s);
    });
  };
  addEventListener("resize", () => closeAllSelects(), { passive: true });
  doc.addEventListener("scroll", closeAllSelects, { capture: true, passive: true });
  // a label click focuses the hidden select: hand focus to its button
  doc.addEventListener("focusin", (e) => {
    const s = selects.get(e.target);
    if (s && e.target === s.sel) s.btn.focus();
  });
  // values changed in code, or a form reset
  doc.addEventListener("change", (e) => { const s = selects.get(e.target); if (s && e.target === s.sel) syncSelect(s); });
  doc.addEventListener("reset", (e) => {
    if (!(e.target instanceof HTMLFormElement)) return;
    setTimeout(() => e.target.querySelectorAll("select[data-m-enhanced]").forEach((sel) => syncSelect(selects.get(sel))));
  });
  doc.addEventListener("pointermove", (e) => {
    const o = e.target instanceof Element ? e.target.closest(".m-option") : null;
    const s = o && selects.get(o);
    if (s && enabled(s, s.opts.indexOf(o))) setActive(s, s.opts.indexOf(o));
  });

  /* ---------------------------------------------------------- color picker
     <input class="m-input" type="color"> opens the kit's picker instead of the
     platform's: a saturation and brightness area, a hue slider, a hex field, an
     eyedropper where the browser has one, and swatches from the input's <datalist>.
     The input keeps its value and fires input while you drag and change when the
     picker closes, like the native one. Add data-native to keep the platform's. */
  const hexRe = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
  function hexToRgb(hex) {
    let h = hex.replace("#", "");
    if (h.length === 3) h = [...h].map((c) => c + c).join("");
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const rgbToHex = (rgb) => "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  function rgbToHsv([r, g, b]) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    let h = 0;
    if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [(h * 60 + 360) % 360, max ? d / max : 0, max];
  }
  function hsvToRgb(h, s, v) {
    const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
    return [f(5) * 255, f(3) * 255, f(1) * 255];
  }

  let cp = null; // the one picker, moved next to whichever input opened it
  function buildPicker() {
    const el = doc.createElement("div");
    el.className = "m-colorpicker";
    el.setAttribute("popover", "manual");
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Choose a color");
    el.setAttribute("data-m-generated", "");
    el.innerHTML = `
      <div class="m-colorpicker__area"><div class="m-colorpicker__thumb" role="slider" tabindex="0" aria-label="Saturation and brightness" aria-valuemin="0" aria-valuemax="100"></div></div>
      <input class="m-colorpicker__hue" type="range" min="0" max="359" step="1" aria-label="Hue">
      <div class="m-colorpicker__row">
        <span class="m-colorpicker__swatch" aria-hidden="true"></span>
        <input class="m-input m-input--sm m-input--mono m-colorpicker__hex" aria-label="Hex color" maxlength="7" spellcheck="false" autocomplete="off">
        ${"EyeDropper" in window ? `<button class="m-btn m-btn--sm m-btn--icon m-btn--ghost m-colorpicker__drop" type="button" aria-label="Pick a color from the screen">${svg("pipette")}</button>` : ""}
      </div>
      <div class="m-colorpicker__presets" role="group" aria-label="Swatches"></div>`;
    const $ = (sel) => el.querySelector(sel);
    cp = { el, area: $(".m-colorpicker__area"), thumb: $(".m-colorpicker__thumb"), hue: $(".m-colorpicker__hue"),
      hex: $(".m-colorpicker__hex"), swatch: $(".m-colorpicker__swatch"), presets: $(".m-colorpicker__presets"),
      input: null, start: "", h: 0, s: 0, v: 0 };

    const fromPointer = (e) => {
      const r = cp.area.getBoundingClientRect();
      cp.s = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      cp.v = 1 - Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      paintPicker(); applyPicker();
    };
    cp.area.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      cp.area.setPointerCapture(e.pointerId);
      cp.thumb.focus();
      fromPointer(e);
      const move = (ev) => fromPointer(ev);
      cp.area.addEventListener("pointermove", move);
      cp.area.addEventListener("pointerup", () => cp.area.removeEventListener("pointermove", move), { once: true });
    });
    cp.thumb.addEventListener("keydown", (e) => {
      const d = (e.shiftKey ? 10 : 1) / 100;
      const keys = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] };
      if (!keys[e.key]) return;
      e.preventDefault();
      cp.s = Math.min(1, Math.max(0, cp.s + keys[e.key][0]));
      cp.v = Math.min(1, Math.max(0, cp.v + keys[e.key][1]));
      paintPicker(); applyPicker();
    });
    cp.hue.addEventListener("input", () => { cp.h = +cp.hue.value; paintPicker(); applyPicker(); });
    cp.hex.addEventListener("input", () => {
      if (hexRe.test(cp.hex.value.trim())) { setPickerHex(cp.hex.value.trim(), { keepText: true }); applyPicker(); }
    });
    cp.hex.addEventListener("blur", () => { cp.hex.value = currentHex(); });
    cp.hex.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); closePicker(true); } });
    cp.presets.addEventListener("click", (e) => {
      const b = e.target instanceof Element ? e.target.closest("[data-color]") : null;
      if (b) { setPickerHex(b.dataset.color); applyPicker(); }
    });
    $(".m-colorpicker__drop")?.addEventListener("click", async () => {
      try {
        const { sRGBHex } = await new window.EyeDropper().open();
        setPickerHex(sRGBHex.startsWith("#") ? sRGBHex : rgbToHex(sRGBHex.match(/\d+/g).slice(0, 3).map(Number)));
        applyPicker();
      } catch {}
    });
  }

  const currentHex = () => rgbToHex(hsvToRgb(cp.h, cp.s, cp.v));
  function setPickerHex(hex, { keepText = false } = {}) {
    const [h, s, v] = rgbToHsv(hexToRgb(hex));
    if (s > 0 && v > 0) cp.h = h; // greys and black keep the hue you had
    cp.s = s; cp.v = v;
    paintPicker(keepText);
  }
  function paintPicker(keepText) {
    const hex = currentHex();
    cp.area.style.setProperty("--_hue", `hsl(${cp.h} 100% 50%)`);
    cp.el.style.setProperty("--_color", hex);
    cp.thumb.style.left = `${cp.s * 100}%`;
    cp.thumb.style.top = `${(1 - cp.v) * 100}%`;
    cp.thumb.setAttribute("aria-valuenow", String(Math.round(cp.s * 100)));
    cp.thumb.setAttribute("aria-valuetext", `${hex}, saturation ${Math.round(cp.s * 100)}%, brightness ${Math.round(cp.v * 100)}%`);
    cp.hue.value = String(Math.round(cp.h));
    if (!keepText && doc.activeElement !== cp.hex) cp.hex.value = hex;
    cp.presets.querySelectorAll("[data-color]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.color === hex)));
  }
  function applyPicker() {
    const hex = currentHex();
    if (cp.input && cp.input.value !== hex) {
      cp.input.value = hex;
      cp.input.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }

  function openPicker(input) {
    if (!cp) buildPicker();
    if (cp.input === input && cp.el.matches(":popover-open")) return closePicker(true);
    closePicker(false);
    cp.input = input;
    cp.start = input.value;
    input.after(cp.el); // beside its input, so it works inside a modal dialog too
    const colors = [...(input.list?.options || [])].map((o) => o.value.toLowerCase()).filter((c) => hexRe.test(c));
    cp.presets.innerHTML = colors
      .map((c) => `<button type="button" class="m-colorpicker__preset" data-color="${c}" style="--_c:${c}" aria-label="${c}"></button>`)
      .join("");
    cp.presets.hidden = !colors.length;
    setPickerHex(hexRe.test(input.value) ? input.value : "#000000");
    cp.el.showPopover();
    input.setAttribute("aria-expanded", "true");
    placeMenu(cp.el, input);
    cp.thumb.focus({ preventScroll: true });
  }
  function closePicker(returnFocus) {
    if (!cp || !cp.input || !cp.el.matches(":popover-open")) return;
    const input = cp.input;
    cp.el.hidePopover();
    input.setAttribute("aria-expanded", "false");
    if (input.value !== cp.start) input.dispatchEvent(new Event("change", { bubbles: true }));
    if (returnFocus) input.focus();
    cp.input = null;
  }
  const isKitColor = (t) => t instanceof HTMLInputElement && t.type === "color" && t.classList.contains("m-input") && !t.hasAttribute("data-native") && !t.disabled;

  doc.addEventListener("click", (e) => {
    if (isKitColor(e.target)) { e.preventDefault(); openPicker(e.target); }
  });
  doc.addEventListener("keydown", (e) => {
    if (isKitColor(e.target) && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openPicker(e.target); }
    if (e.key === "Escape" && cp?.el.matches(":popover-open") && cp.el.contains(e.target)) { e.preventDefault(); closePicker(true); }
  });
  doc.addEventListener("pointerdown", (e) => {
    if (!cp?.input || !cp.el.matches(":popover-open")) return;
    const t = e.target;
    if (t instanceof Node && !cp.el.contains(t) && t !== cp.input) closePicker(false);
  }, true);
  addEventListener("resize", () => closePicker(false), { passive: true });
  // on scroll the picker follows its input, and closes once the input leaves the screen
  doc.addEventListener("scroll", (e) => {
    if (!cp?.input || (e.target instanceof Node && cp.el.contains(e.target))) return;
    const r = cp.input.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) closePicker(false);
    else placeMenu(cp.el, cp.input);
  }, { capture: true, passive: true });

  /* ---------------------------------------------------------- media players
     <div class="m-video"><video src="…" controls></video></div>
     <div class="m-audio"> … <audio src="…" controls></audio> … </div>
     Keep the controls attribute: without ui.js the platform's controls show.
     With it, the kit's controls replace them. The media element stays the source
     of truth, so play(), pause(), currentTime and its events work as usual. */
  const fmtTime = (t) => {
    if (!isFinite(t)) return "0:00";
    t = Math.floor(t);
    const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), sec = String(t % 60).padStart(2, "0");
    return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
  };
  const playerBtn = (cls, label, icon) =>
    `<button class="m-player__btn ${cls}" type="button" aria-label="${label}" data-m-generated>${svg(icon)}</button>`;

  function enhancePlayer(wrap) {
    const media = wrap.querySelector(":scope > video, :scope video, :scope audio");
    if (!media || media.hasAttribute("data-m-enhanced")) return;
    const isVideo = media.tagName === "VIDEO";
    media.removeAttribute("controls");
    media.setAttribute("data-m-enhanced", "");
    if (isVideo) media.playsInline = true;
    if (!media.preload || media.preload === "auto") media.preload = "metadata";

    const seekHTML = '<input class="m-range m-player__seek" type="range" min="0" max="1000" step="1" value="0" aria-label="Seek" data-m-generated>';
    let bar;
    if (isVideo) {
      if (!wrap.hasAttribute("tabindex")) wrap.tabIndex = 0;
      wrap.setAttribute("role", "group");
      if (!wrap.hasAttribute("aria-label")) wrap.setAttribute("aria-label", media.getAttribute("aria-label") || media.title || "Video player");
      wrap.insertAdjacentHTML("beforeend",
        `<button class="m-video__big" type="button" aria-label="Play" data-m-generated>${svg("play")}</button>` +
        `<div class="m-video__bar" data-m-generated>${playerBtn("m-player__play", "Play", "play")}` +
        `<span class="m-player__time m-player__current">0:00</span>${seekHTML}<span class="m-player__time m-player__total">0:00</span>` +
        `${playerBtn("m-player__mute", "Mute", "volume")}${playerBtn("m-player__full", "Full screen", "expand")}</div>`);
      bar = wrap.querySelector(".m-video__bar");
    } else {
      media.insertAdjacentHTML("afterend",
        `<div class="m-audio__row" data-m-generated>${playerBtn("m-player__skip m-player__back", "Back 10 seconds", "back")}` +
        `${playerBtn("m-player__play", "Play", "play")}${playerBtn("m-player__skip m-player__fwd", "Forward 10 seconds", "forward")}` +
        `<span class="m-player__time m-player__current">0:00</span>${seekHTML}<span class="m-player__time m-player__total">0:00</span></div>`);
      bar = media.nextElementSibling;
    }
    const q = (sel) => wrap.querySelector(sel);
    const plays = [...wrap.querySelectorAll(".m-player__play, .m-video__big")];
    const seek = q(".m-player__seek"), cur = q(".m-player__current"), total = q(".m-player__total");
    const mute = q(".m-player__mute"), full = q(".m-player__full");
    let seeking = false, raf = 0, idleTimer = 0;

    const toggle = () => (media.paused || media.ended ? media.play().catch(() => {}) : media.pause());
    const skip = (d) => { media.currentTime = Math.min(Math.max(0, media.currentTime + d), media.duration || 0); };
    function paintTime() {
      const d = media.duration;
      cur.textContent = fmtTime(media.currentTime);
      if (!seeking && isFinite(d) && d > 0) {
        seek.value = String(Math.round((media.currentTime / d) * 1000));
        paintRange(seek);
      }
      seek.setAttribute("aria-valuetext", `${fmtTime(media.currentTime)} of ${fmtTime(d)}`);
    }
    function loop() { paintTime(); raf = requestAnimationFrame(loop); }
    function paintState() {
      const playing = !media.paused && !media.ended;
      wrap.classList.toggle("is-playing", playing);
      plays.forEach((b) => {
        b.setAttribute("aria-label", playing ? "Pause" : "Play");
        if (!b.classList.contains("m-video__big")) b.innerHTML = svg(playing ? "pause" : "play");
      });
      cancelAnimationFrame(raf);
      if (playing) loop(); else paintTime();
    }
    function paintMute() {
      if (!mute) return;
      const off = media.muted || media.volume === 0;
      mute.innerHTML = svg(off ? "muted" : "volume");
      mute.setAttribute("aria-label", off ? "Unmute" : "Mute");
    }
    function wake() {
      wrap.classList.remove("is-idle");
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => { if (!wrap.contains(doc.activeElement) || doc.activeElement === wrap) wrap.classList.add("is-idle"); }, 2200);
    }

    plays.forEach((b) => b.addEventListener("click", toggle));
    media.addEventListener("play", paintState);
    media.addEventListener("pause", paintState);
    media.addEventListener("ended", paintState);
    media.addEventListener("loadedmetadata", () => { total.textContent = fmtTime(media.duration); paintTime(); });
    media.addEventListener("durationchange", () => { total.textContent = fmtTime(media.duration); });
    media.addEventListener("timeupdate", () => { if (media.paused) paintTime(); });
    media.addEventListener("volumechange", paintMute);
    seek.addEventListener("input", () => {
      seeking = true;
      paintRange(seek);
      if (isFinite(media.duration)) media.currentTime = (seek.value / 1000) * media.duration;
      cur.textContent = fmtTime(media.currentTime);
    });
    seek.addEventListener("change", () => { seeking = false; });
    q(".m-player__back")?.addEventListener("click", () => skip(-10));
    q(".m-player__fwd")?.addEventListener("click", () => skip(10));
    mute?.addEventListener("click", () => { media.muted = !media.muted; });

    if (isVideo) {
      media.addEventListener("click", toggle);
      const isFull = () => doc.fullscreenElement === wrap;
      const goFull = () => {
        if (isFull()) return doc.exitFullscreen();
        if (wrap.requestFullscreen) return wrap.requestFullscreen().catch(() => {});
        media.webkitEnterFullscreen?.(); // iPhone
      };
      full.addEventListener("click", goFull);
      media.addEventListener("dblclick", goFull);
      doc.addEventListener("fullscreenchange", () => {
        full.innerHTML = svg(isFull() ? "shrink" : "expand");
        full.setAttribute("aria-label", isFull() ? "Exit full screen" : "Full screen");
      });
      ["pointermove", "pointerdown", "focusin"].forEach((ev) => wrap.addEventListener(ev, wake));
      wrap.addEventListener("pointerleave", () => { if (!media.paused) wrap.classList.add("is-idle"); });
    }

    // keys: Space or K plays, arrows skip 5 seconds, M mutes, F goes full screen
    wrap.addEventListener("keydown", (e) => {
      if (e.target === seek && (e.key.startsWith("Arrow") || e.key === "Home" || e.key === "End")) return;
      if (e.target instanceof HTMLButtonElement && (e.key === " " || e.key === "Enter")) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const acts = { " ": toggle, k: toggle, arrowleft: () => skip(-5), arrowright: () => skip(5), m: () => { media.muted = !media.muted; } };
      if (isVideo) acts.f = () => full.click();
      if (acts[k]) { e.preventDefault(); acts[k](); if (isVideo) wake(); }
    });

    paintState();
    paintMute();
    if (media.readyState >= 1) total.textContent = fmtTime(media.duration);
  }

  /* ---------------------------------------------------------- shared helpers (v1.4) */
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const hasIO = "IntersectionObserver" in window;
  const hasRO = "ResizeObserver" in window;
  let genId = 0;
  const newId = (p) => `m-${p}-${++genId}`;
  // data-prefix, data-suffix and data-decimals shape a number for count-up and ticker
  function fmtNum(n, el) {
    const d = +(el.dataset.decimals || 0);
    const s = Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
    return (el.dataset.prefix || "") + s + (el.dataset.suffix || "");
  }
  function fire(el, name, detail) { el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail })); }
  function emitValue(input) {
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  /* ---------------------------------------------------------- app shell
     [data-sidebar-toggle] collapses the sidebar to icons on wide screens (remembered),
     and opens it as a drawer on screens 900px and narrower. */
  const SIDEBAR_KEY = "m-sidebar";
  const shells = new WeakSet();
  const narrow = () => matchMedia("(max-width: 900px)").matches;
  function initShell(shell) {
    if (shells.has(shell)) return;
    shells.add(shell);
    const scrim = doc.createElement("div");
    scrim.className = "m-shell__scrim";
    scrim.setAttribute("data-m-generated", "");
    scrim.addEventListener("click", () => openShell(shell, false));
    shell.appendChild(scrim);
    let saved = null;
    try { saved = localStorage.getItem(SIDEBAR_KEY); } catch {}
    if (saved === "collapsed" && !shell.hasAttribute("data-collapsed")) {
      shell.style.transition = "none";
      shell.setAttribute("data-collapsed", "");
      requestAnimationFrame(() => requestAnimationFrame(() => (shell.style.transition = "")));
    }
    paintShell(shell);
    spyNav();
  }
  function paintShell(shell) {
    const collapsed = shell.hasAttribute("data-collapsed") && !narrow();
    shell.querySelectorAll(".m-sidebar__link").forEach((a) => {
      const text = a.querySelector(".m-sidebar__text")?.textContent.trim();
      if (collapsed && text) { a.setAttribute("aria-label", text); a.title = text; }
      else if (a.title && a.title === a.getAttribute("aria-label")) { a.removeAttribute("aria-label"); a.removeAttribute("title"); }
    });
    const open = narrow() ? shell.classList.contains("is-open") : !shell.hasAttribute("data-collapsed");
    shell.querySelectorAll("[data-sidebar-toggle]").forEach((b) => b.setAttribute("aria-expanded", String(open)));
  }
  function openShell(shell, open) {
    shell.classList.toggle("is-open", open);
    if (open) shell.querySelector(".m-sidebar a, .m-sidebar button")?.focus();
    paintShell(shell);
  }
  function toggleShell(shell) {
    if (narrow()) return openShell(shell, !shell.classList.contains("is-open"));
    const collapse = !shell.hasAttribute("data-collapsed");
    shell.toggleAttribute("data-collapsed", collapse);
    try { localStorage.setItem(SIDEBAR_KEY, collapse ? "collapsed" : "open"); } catch {}
    paintShell(shell);
  }
  function markNav(link) {
    const bar = link.closest(".m-sidebar");
    bar?.querySelectorAll('.m-sidebar__link[aria-current="page"]').forEach((a) => a !== link && a.removeAttribute("aria-current"));
    link.setAttribute("aria-current", "page");
  }
  // links to sections of the same page (href="#orders", or "#" for the top) light up as you scroll
  let spyFrame = 0;
  function spyNav() {
    spyFrame = 0;
    doc.querySelectorAll(".m-sidebar").forEach((bar) => {
      const links = [...bar.querySelectorAll('.m-sidebar__link[href^="#"]')].map((a) => {
        const h = a.getAttribute("href");
        return { a, top: h === "#" || h === "#top", el: h.length > 1 ? doc.getElementById(decodeURIComponent(h.slice(1))) : null };
      }).filter((x) => x.top || (x.el && x.el.getClientRects().length));
      if (links.length < 2) return;
      const atEnd = innerHeight + scrollY >= doc.documentElement.scrollHeight - 2;
      let cur = links.find((x) => x.top) || null;
      links.forEach((x) => { if (x.el && (atEnd || x.el.getBoundingClientRect().top <= innerHeight * 0.3)) cur = x; });
      if (cur && cur.a.getAttribute("aria-current") !== "page") markNav(cur.a);
    });
  }
  addEventListener("scroll", () => { if (!spyFrame) spyFrame = requestAnimationFrame(spyNav); }, { passive: true });
  addEventListener("hashchange", spyNav);
  addEventListener("resize", () => doc.querySelectorAll(".m-shell").forEach((s) => { if (!narrow()) s.classList.remove("is-open"); paintShell(s); }), { passive: true });

  /* ---------------------------------------------------------- charts
     <div class="m-chart" data-type="bar|line|area|spark|donut" data-labels="a,b,c" data-values="1,2,3"></div>
     Several series: data-series='[{"name":"Paid","values":[1,2,3]},{"name":"Free","values":[3,2,1]}]'.
     data-prefix / data-suffix format values, data-label names the chart for screen readers. */
  const charts = new WeakMap();
  const chartRO = hasRO ? new ResizeObserver((es) => es.forEach((e) => drawChart(e.target.closest(".m-chart")))) : null;
  const chartMO = new MutationObserver((rs) => rs.forEach((r) => { const st = charts.get(r.target); if (st) { st.key = ""; drawChart(r.target); } }));
  const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
  function chartData(el) {
    const nums = (v) => (Array.isArray(v) ? v : String(v || "").split(",")).map((x) => parseFloat(x) || 0);
    let series = [];
    if (el.dataset.series) { try { series = JSON.parse(el.dataset.series); } catch {} }
    else series = [{ name: el.dataset.label || "", values: el.dataset.values, color: el.dataset.color }];
    series = series.map((s, i) => ({ name: s.name || "", values: nums(s.values), color: s.color || `var(--m-chart-${(i % 6) + 1})` }));
    const n = Math.max(0, ...series.map((s) => s.values.length));
    const labels = el.dataset.labels ? el.dataset.labels.split(",").map((s) => s.trim()) : Array.from({ length: n }, (_, i) => String(i + 1));
    return { type: el.dataset.type || "bar", series, labels, n };
  }
  function chartFmt(el, v) {
    return (el.dataset.prefix || "") + Number(v).toLocaleString("en-US", { maximumFractionDigits: 2 }) + (el.dataset.suffix || "");
  }
  function niceTicks(max) {
    if (!(max > 0)) return [0, 1];
    const raw = max / 4, mag = 10 ** Math.floor(Math.log10(raw)), f = raw / mag;
    const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag;
    const out = [];
    for (let v = 0; v < max + step * 0.999; v += step) out.push(+v.toPrecision(12));
    return out;
  }
  function setupChart(el) {
    const st = { key: "" };
    el.textContent = "";
    st.plot = doc.createElement("div");
    st.plot.className = "m-chart__plot";
    st.tip = doc.createElement("div");
    st.tip.className = "m-chart__tip";
    st.tip.setAttribute("aria-hidden", "true");
    st.legend = doc.createElement("ul");
    st.legend.className = "m-chart__legend";
    st.table = doc.createElement("table");
    st.table.className = "m-sr";
    [st.plot, st.legend, st.table].forEach((n) => n.setAttribute("data-m-generated", ""));
    el.append(st.plot, st.legend, st.table);
    st.plot.addEventListener("pointermove", (e) => chartHover(el, st, e));
    st.plot.addEventListener("pointerleave", () => chartHover(el, st, null));
    charts.set(el, st);
    chartRO?.observe(st.plot);
    chartMO.observe(el, { attributes: true, attributeFilter: ["data-values", "data-series", "data-labels", "data-type", "data-prefix", "data-suffix", "data-color"] });
    return st;
  }
  function drawChart(el) {
    if (!el) return;
    const st = charts.get(el) || setupChart(el);
    const w = st.plot.clientWidth, h = st.plot.clientHeight;
    const d = chartData(el);
    const key = `${w}x${h}|${el.dataset.type}|${el.dataset.values}|${el.dataset.series}|${el.dataset.labels}|${el.dataset.prefix}|${el.dataset.suffix}`;
    if (!w || !h || key === st.key) return;
    const first = !st.key;
    st.key = key;
    st.d = d;
    let svgInner = "";
    const sw = (c) => `style="--_c:${esc(c)}"`;

    if (d.type === "donut") {
      const vals = d.series[0]?.values || [];
      const total = vals.reduce((a, b) => a + b, 0) || 1;
      const size = Math.min(w, h), thick = Math.max(10, size * 0.13), r = size / 2 - thick / 2;
      const gap = vals.filter((v) => v > 0).length > 1 ? 0.8 : 0;
      let cum = 0;
      vals.forEach((v, i) => {
        const pct = (v / total) * 100;
        const color = d.series.length > 1 ? d.series[i]?.color : `var(--m-chart-${(i % 6) + 1})`;
        svgInner += `<circle class="m-chart__slice" data-i="${i}" style="--_c:${esc(color)};--_n:${i}" cx="${w / 2}" cy="${h / 2}" r="${r}" stroke-width="${thick}" pathLength="100" stroke-dasharray="${Math.max(0, pct - gap)} ${100 - Math.max(0, pct - gap)}" stroke-dashoffset="${-cum}" transform="rotate(-90 ${w / 2} ${h / 2})"/>`;
        cum += pct;
      });
      st.geom = { type: "donut", total };
      if (!st.center) {
        st.center = doc.createElement("div");
        st.center.className = "m-chart__center";
        st.plot.appendChild(st.center);
      }
      st.center.innerHTML = `<b>${esc(el.dataset.center ?? chartFmt(el, vals.reduce((a, b) => a + b, 0)))}</b>${esc(el.dataset.centerLabel || "Total")}`;
    } else {
      const spark = d.type === "spark";
      const all = d.series.flatMap((s) => s.values);
      const ticks = niceTicks(Math.max(0, ...all));
      const top = ticks[ticks.length - 1] || 1;
      const tickText = ticks.map((t) => (el.dataset.prefix || "") + compact.format(t) + (el.dataset.suffix || ""));
      const padL = spark ? 2 : Math.max(...tickText.map((t) => t.length)) * 7 + 12;
      const padR = spark ? 2 : 6, padT = spark ? 3 : 8, padB = spark ? 3 : 24;
      const iw = w - padL - padR, ih = h - padT - padB;
      const y = (v) => padT + (1 - v / top) * ih;
      const bars = d.type === "bar";
      const band = iw / Math.max(1, d.n);
      const x = (i) => (bars ? padL + band * (i + 0.5) : padL + (d.n > 1 ? (i * iw) / (d.n - 1) : iw / 2));
      if (!spark) {
        ticks.forEach((t, i) => {
          svgInner += `<line class="m-chart__grid" x1="${padL}" x2="${w - padR}" y1="${Math.round(y(t)) + 0.5}" y2="${Math.round(y(t)) + 0.5}"/>`;
          svgInner += `<text class="m-chart__axis" x="${padL - 10}" y="${y(t) + 4}" text-anchor="end">${esc(tickText[i])}</text>`;
        });
        const every = Math.ceil(d.n / Math.max(1, Math.floor(iw / 64)));
        d.labels.forEach((l, i) => {
          if (i % every) return;
          const anchor = bars || d.n < 2 ? "middle" : i === 0 ? "start" : i === d.n - 1 ? "end" : "middle";
          svgInner += `<text class="m-chart__axis" x="${x(i)}" y="${h - 6}" text-anchor="${anchor}">${esc(l)}</text>`;
        });
      }
      if (bars) {
        const ns = d.series.length, groupW = Math.min(band * 0.68, ns * 44), bw = groupW / ns;
        d.series.forEach((s, si) => s.values.forEach((v, i) => {
          const bx = x(i) - groupW / 2 + si * bw + (ns > 1 ? 1 : 0), by = y(v), bh = Math.max(0, y(0) - by);
          const rad = Math.min(4, bw / 3, bh);
          svgInner += `<rect class="m-chart__bar" data-i="${i}" style="--_c:${esc(s.color)};--_n:${i}" x="${bx}" y="${by}" width="${Math.max(1, bw - (ns > 1 ? 2 : 0))}" height="${bh}" rx="${rad}"/>`;
        }));
      } else {
        d.series.forEach((s) => {
          const pts = s.values.map((v, i) => `${x(i).toFixed(2)},${y(v).toFixed(2)}`);
          if (!pts.length) return;
          const line = "M" + pts.join("L");
          if (d.type === "area" || spark) svgInner += `<path class="m-chart__area" ${sw(s.color)} d="${line}L${x(s.values.length - 1)},${y(0)}L${x(0)},${y(0)}Z"/>`;
          svgInner += `<path class="m-chart__line" ${sw(s.color)} d="${line}" pathLength="1"/>`;
        });
        svgInner += `<line class="m-chart__guide" x1="0" x2="0" y1="${padT}" y2="${y(0)}"/>`;
        d.series.forEach((s, si) => (svgInner += `<circle class="m-chart__dot" data-s="${si}" ${sw(s.color)} r="4" cx="0" cy="0"/>`));
      }
      st.geom = { type: d.type, x, y, padL, band, iw, bars };
    }

    let svgEl = st.plot.querySelector("svg");
    if (!svgEl) {
      svgEl = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
      svgEl.setAttribute("aria-hidden", "true");
      st.plot.prepend(svgEl);
    }
    svgEl.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svgEl.innerHTML = svgInner;
    if (!st.plot.contains(st.tip)) st.plot.appendChild(st.tip);
    if (!first) el.classList.add("is-drawn");

    // legend: several series, or the slices of a donut
    const keys = d.type === "donut" ? d.labels.map((l, i) => ({ name: l, color: `var(--m-chart-${(i % 6) + 1})`, v: d.series[0]?.values[i] })) : d.series.length > 1 ? d.series : [];
    st.legend.hidden = !keys.length || el.dataset.legend === "false";
    st.legend.innerHTML = keys.map((k) => `<li class="m-chart__key"><span class="m-chart__swatch" ${sw(k.color)}></span>${esc(k.name)}${k.v !== undefined ? ` <span class="m-count">${esc(chartFmt(el, k.v))}</span>` : ""}</li>`).join("");

    // the same numbers as a table, for screen readers
    const cols = d.type === "donut" ? ["Value"] : d.series.map((s) => s.name || "Value");
    st.table.innerHTML = `<caption>${esc(el.dataset.label || "Chart")}</caption><tr><th scope="col">Label</th>${cols.map((c) => `<th scope="col">${esc(c)}</th>`).join("")}</tr>` +
      d.labels.map((l, i) => `<tr><th scope="row">${esc(l)}</th>${(d.type === "donut" ? [d.series[0]] : d.series).map((s) => `<td>${esc(chartFmt(el, s?.values[i] ?? 0))}</td>`).join("")}</tr>`).join("");
  }
  function chartHover(el, st, e) {
    const g = st.geom, d = st.d;
    if (!g || !d) return;
    const svgEl = st.plot.querySelector("svg");
    const clear = () => {
      el.classList.remove("is-hover");
      svgEl?.querySelectorAll(".is-dim").forEach((n) => n.classList.remove("is-dim"));
    };
    if (!e) return clear();
    const r = st.plot.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    let i, tipX, tipY, rows;
    if (g.type === "donut") {
      const slice = e.target.closest?.(".m-chart__slice");
      if (!slice) return clear();
      i = +slice.dataset.i;
      const v = d.series[0].values[i];
      rows = [{ name: d.labels[i], color: `var(--m-chart-${(i % 6) + 1})`, v: `${chartFmt(el, v)} · ${Math.round((v / g.total) * 100)}%` }];
      tipX = px; tipY = py;
      svgEl.querySelectorAll(".m-chart__slice").forEach((n) => n.classList.toggle("is-dim", n !== slice));
      st.tip.innerHTML = rows.map((rw) => `<span class="m-chart__tip-row"><span class="m-chart__swatch" style="--_c:${esc(rw.color)}"></span>${esc(rw.name)}<b>${esc(rw.v)}</b></span>`).join("");
    } else {
      if (d.n < 1) return clear();
      i = g.bars ? Math.floor((px - g.padL) / g.band) : Math.round(((px - g.padL) / Math.max(1, g.iw)) * (d.n - 1));
      i = Math.max(0, Math.min(d.n - 1, i));
      const xi = g.x(i);
      tipX = xi;
      tipY = Math.min(...d.series.map((s) => g.y(s.values[i] ?? 0)));
      if (g.bars) svgEl.querySelectorAll(".m-chart__bar").forEach((n) => n.classList.toggle("is-dim", +n.dataset.i !== i));
      else {
        const guide = svgEl.querySelector(".m-chart__guide");
        guide?.setAttribute("x1", xi);
        guide?.setAttribute("x2", xi);
        svgEl.querySelectorAll(".m-chart__dot").forEach((dot) => {
          dot.setAttribute("cx", xi);
          dot.setAttribute("cy", g.y(d.series[+dot.dataset.s].values[i] ?? 0));
        });
      }
      const head = d.type === "spark" && !el.dataset.labels ? "" : `<span class="m-chart__tip-head">${esc(d.labels[i] ?? "")}</span>`;
      st.tip.innerHTML = head + d.series.map((s) => `<span class="m-chart__tip-row">${d.series.length > 1 ? `<span class="m-chart__swatch" style="--_c:${esc(s.color)}"></span>${esc(s.name)}` : ""}<b>${esc(chartFmt(el, s.values[i] ?? 0))}</b></span>`).join("");
    }
    el.classList.add("is-hover");
    const tw = st.tip.offsetWidth;
    st.tip.style.left = `${Math.min(Math.max(tw / 2 - 4, tipX), r.width - tw / 2 + 4)}px`;
    st.tip.style.top = `${tipY}px`;
  }

  /* ---------------------------------------------------------- tables: sort and select
     <th aria-sort><button class="m-table__sort">Name</button></th> sorts rows when the table has data-sortable
     (cells may carry data-value), and always fires m:sort so an app can sort on the server.
     <input class="m-check" type="checkbox" data-select-all> in the head and data-select-row in each row;
     a .m-bulkbar with data-bulk-for="tableId" shows while rows are picked, [data-bulk-count] holds the number. */
  function sortTable(btn) {
    const th = btn.closest("th"), table = th?.closest("table");
    if (!table) return;
    const col = [...th.parentElement.children].indexOf(th);
    const dir = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
    th.parentElement.querySelectorAll("th[aria-sort]").forEach((h) => h !== th && h.removeAttribute("aria-sort"));
    th.setAttribute("aria-sort", dir);
    if (table.hasAttribute("data-sortable")) {
      const body = table.tBodies[0];
      const val = (row) => {
        const c = row.cells[col];
        const raw = (c?.dataset.value ?? c?.textContent ?? "").trim();
        const n = Number(raw.replace(/[,\s$€£৳%]/g, ""));
        return raw !== "" && !isNaN(n) ? n : raw;
      };
      const rows = [...body.rows].filter((r) => !r.classList.contains("m-table__empty"));
      rows.sort((a, b) => {
        const va = val(a), vb = val(b);
        const c = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb), undefined, { numeric: true, sensitivity: "base" });
        return dir === "ascending" ? c : -c;
      });
      body.append(...rows);
    }
    fire(table, "m:sort", { column: col, direction: dir, th });
  }
  function paintSelection(table) {
    const rows = [...table.querySelectorAll("[data-select-row]")];
    const picked = rows.filter((c) => c.checked);
    rows.forEach((c) => c.closest("tr")?.setAttribute("aria-selected", String(c.checked)));
    const all = table.querySelector("[data-select-all]");
    if (all) {
      all.checked = picked.length > 0 && picked.length === rows.length;
      all.indeterminate = picked.length > 0 && picked.length < rows.length;
    }
    if (table.id) {
      doc.querySelectorAll(`[data-bulk-for="${table.id}"]`).forEach((bar) => {
        bar.hidden = !picked.length;
        bar.querySelectorAll("[data-bulk-count]").forEach((n) => (n.textContent = picked.length));
      });
    }
    fire(table, "m:select", { count: picked.length, rows: picked.map((c) => c.closest("tr")) });
  }

  /* ---------------------------------------------------------- filter chips
     button.m-chip[aria-pressed] toggles (inside [data-single] only one stays on);
     .m-chip__x[data-chip-remove] removes its chip and fires m:chip-remove; [data-filter-clear] resets the bar. */
  function paintFilterbar(bar) {
    if (!bar) return;
    const active = bar.querySelector(".m-chip--removable, .m-chip[aria-pressed='true']");
    bar.querySelectorAll("[data-filter-clear]").forEach((b) => (b.hidden = !active));
  }

  /* ---------------------------------------------------------- command palette
     <dialog class="m-command" data-hotkey="k"> opens with ⌘K or Ctrl K, or any [data-dialog-open] button.
     Items are .m-command__item (links or buttons) with optional data-keywords; picking one fires m:command. */
  const cmdItems = (dlg) => [...dlg.querySelectorAll(".m-command__item")];
  function openCommand(dlg) {
    if (dlg.open) return;
    dlg.showModal();
    const input = dlg.querySelector(".m-command__input");
    if (input) { input.value = ""; input.focus(); }
    filterCommand(dlg);
  }
  function filterCommand(dlg) {
    const input = dlg.querySelector(".m-command__input");
    const words = (input?.value || "").toLowerCase().split(/\s+/).filter(Boolean);
    let first = null;
    cmdItems(dlg).forEach((it) => {
      if (!it.id) it.id = newId("cmd");
      it.setAttribute("role", "option");
      const hay = `${it.textContent} ${it.dataset.keywords || ""}`.toLowerCase();
      it.hidden = !words.every((w) => hay.includes(w));
      if (!it.hidden && !first) first = it;
    });
    dlg.querySelectorAll(".m-command__group").forEach((g) => {
      let n = g.nextElementSibling, any = false;
      while (n && !n.classList.contains("m-command__group")) { if (n.classList.contains("m-command__item") && !n.hidden) any = true; n = n.nextElementSibling; }
      g.hidden = !any;
    });
    const empty = dlg.querySelector(".m-command__empty");
    if (empty) empty.hidden = !!first;
    setCommandActive(dlg, first);
  }
  function setCommandActive(dlg, item) {
    cmdItems(dlg).forEach((it) => it.setAttribute("aria-selected", String(it === item)));
    const input = dlg.querySelector(".m-command__input");
    if (item) { input?.setAttribute("aria-activedescendant", item.id); item.scrollIntoView({ block: "nearest" }); }
    else input?.removeAttribute("aria-activedescendant");
  }
  function commandKeydown(e, dlg) {
    const visible = cmdItems(dlg).filter((it) => !it.hidden);
    const cur = visible.findIndex((it) => it.getAttribute("aria-selected") === "true");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (visible.length) setCommandActive(dlg, visible[(cur + (e.key === "ArrowDown" ? 1 : -1) + visible.length) % visible.length]);
    } else if (e.key === "Enter" && cur >= 0) {
      e.preventDefault();
      visible[cur].click();
    }
  }

  /* ---------------------------------------------------------- combobox
     <input class="m-input m-combobox" list="cities"> + <datalist id="cities">: type to filter, arrows and Enter to pick.
     The datalist stays the source, so adding options later just works. */
  const combos = new WeakMap();
  let openCombo = null;
  function enhanceCombo(input) {
    if (combos.has(input)) return;
    const dl = doc.getElementById(input.getAttribute("list") || input.dataset.mList || "");
    if (!dl) return;
    input.dataset.mList = dl.id;
    input.removeAttribute("list");
    const box = doc.createElement("div");
    box.className = "m-listbox";
    box.id = newId("combo");
    box.setAttribute("popover", "manual");
    box.setAttribute("role", "listbox");
    box.setAttribute("data-m-generated", "");
    input.after(box);
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-controls", box.id);
    input.setAttribute("autocomplete", "off");
    const c = { input, dl, box, opts: [], active: -1 };
    combos.set(input, c);
    combos.set(box, c);
    box.addEventListener("pointerdown", (e) => e.preventDefault());
    box.addEventListener("click", (e) => { const o = e.target.closest(".m-option"); if (o) pickCombo(c, o.dataset.value); });
    box.addEventListener("pointermove", (e) => { const o = e.target.closest(".m-option"); if (o) comboActive(c, c.opts.indexOf(o)); });
  }
  function renderCombo(c) {
    const q = c.input.value.trim().toLowerCase();
    const vals = [...c.dl.options].map((o) => o.value || o.textContent).filter((v) => v && (!q || v.toLowerCase().includes(q))).slice(0, 50);
    c.box.textContent = "";
    c.opts = vals.map((v) => {
      const o = doc.createElement("div");
      o.className = "m-option";
      o.id = newId("opt");
      o.setAttribute("role", "option");
      o.dataset.value = v;
      o.setAttribute("aria-selected", String(v === c.input.value));
      const k = q ? v.toLowerCase().indexOf(q) : -1;
      o.innerHTML = `<span>${k >= 0 ? `${esc(v.slice(0, k))}<mark>${esc(v.slice(k, k + q.length))}</mark>${esc(v.slice(k + q.length))}` : esc(v)}</span>`;
      c.box.appendChild(o);
      return o;
    });
    if (!vals.length) c.box.innerHTML = '<div class="m-listbox__empty">No matches</div>';
    c.active = -1;
    c.input.removeAttribute("aria-activedescendant");
  }
  function showCombo(c) {
    renderCombo(c);
    if (!c.box.matches(":popover-open")) {
      if (openCombo && openCombo !== c) hideCombo(openCombo);
      c.box.showPopover();
      openCombo = c;
      c.input.setAttribute("aria-expanded", "true");
    }
    c.box.style.minWidth = `${c.input.offsetWidth}px`;
    placeMenu(c.box, c.input);
  }
  function hideCombo(c) {
    if (c.box.matches(":popover-open")) c.box.hidePopover();
    c.input.setAttribute("aria-expanded", "false");
    c.input.removeAttribute("aria-activedescendant");
    if (openCombo === c) openCombo = null;
  }
  function comboActive(c, i) {
    c.opts.forEach((o, k) => o.classList.toggle("is-active", k === i));
    c.active = i;
    const o = c.opts[i];
    if (o) { c.input.setAttribute("aria-activedescendant", o.id); o.scrollIntoView({ block: "nearest" }); }
  }
  function pickCombo(c, v) {
    c.input.value = v;
    hideCombo(c);
    c.picking = true;
    emitValue(c.input);
    c.picking = false;
  }
  function comboKeydown(e, c) {
    const open = c.box.matches(":popover-open");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return showCombo(c);
      if (!c.opts.length) return;
      comboActive(c, (c.active + (e.key === "ArrowDown" ? 1 : -1) + c.opts.length + (c.active < 0 && e.key === "ArrowUp" ? 1 : 0)) % c.opts.length);
    } else if (e.key === "Enter" && open && c.active >= 0) {
      e.preventDefault();
      pickCombo(c, c.opts[c.active].dataset.value);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      hideCombo(c);
    } else if (e.key === "Tab") hideCombo(c);
  }

  /* ---------------------------------------------------------- tags input
     <div class="m-tags-input"><input class="m-tags-input__field" aria-label="Tags"><input type="hidden" name="tags" value="a,b"></div>
     Enter or comma adds, Backspace in an empty field removes the last one. The hidden input holds the list, comma separated. */
  const tagBoxes = new WeakSet();
  function tagValues(wrap) {
    return (wrap.querySelector('input[type="hidden"]')?.value || "").split(",").map((s) => s.trim()).filter(Boolean);
  }
  function paintTags(wrap) {
    wrap.querySelectorAll(".m-tag[data-m-generated]").forEach((t) => t.remove());
    const field = wrap.querySelector(".m-tags-input__field");
    tagValues(wrap).forEach((v) => {
      const t = doc.createElement("span");
      t.className = "m-tag";
      t.setAttribute("data-m-generated", "");
      t.innerHTML = `<span>${esc(v)}</span><button type="button" class="m-tag__x" aria-label="Remove ${esc(v)}">${svg("x")}</button>`;
      field.before(t);
    });
  }
  function setTags(wrap, vals) {
    const hidden = wrap.querySelector('input[type="hidden"]');
    if (hidden) { hidden.value = vals.join(","); hidden.dispatchEvent(new Event("change", { bubbles: true })); }
    paintTags(wrap);
    fire(wrap, "m:tags", vals);
  }
  function addTags(wrap, text) {
    const vals = tagValues(wrap);
    const max = +(wrap.dataset.max || Infinity);
    let added = false;
    text.split(/[,\n]/).map((s) => s.trim()).filter(Boolean).forEach((v) => {
      const dupe = vals.findIndex((x) => x.toLowerCase() === v.toLowerCase());
      if (dupe >= 0) {
        const t = wrap.querySelectorAll(".m-tag[data-m-generated]")[dupe];
        t?.classList.remove("is-dupe");
        void t?.offsetWidth;
        t?.classList.add("is-dupe");
      } else if (vals.length < max) { vals.push(v); added = true; }
    });
    if (added) setTags(wrap, vals);
  }
  function enhanceTags(wrap) {
    if (tagBoxes.has(wrap)) return;
    const field = wrap.querySelector(".m-tags-input__field");
    if (!field) return;
    tagBoxes.add(wrap);
    paintTags(wrap);
    wrap.addEventListener("click", (e) => { if (e.target === wrap) field.focus(); });
    field.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === ",") && field.value.trim()) {
        e.preventDefault();
        addTags(wrap, field.value);
        field.value = "";
      } else if (e.key === "Enter") e.preventDefault();
      else if (e.key === "Backspace" && !field.value) {
        const vals = tagValues(wrap);
        if (vals.length) { vals.pop(); setTags(wrap, vals); }
      }
    });
    field.addEventListener("paste", (e) => {
      const text = e.clipboardData?.getData("text") || "";
      if (/[,\n]/.test(text)) { e.preventDefault(); addTags(wrap, text); }
    });
    field.addEventListener("blur", () => { if (field.value.trim()) { addTags(wrap, field.value); field.value = ""; } });
  }

  /* ---------------------------------------------------------- number stepper
     <div class="m-number"><button class="m-number__btn" data-step="-1">…<input class="m-number__input" type="number" min max step>…data-step="1"
     Hold a button to keep stepping. min, max and step come from the input. */
  function paintNumber(wrap) {
    const input = wrap.querySelector(".m-number__input");
    if (!input) return;
    const v = parseFloat(input.value);
    wrap.querySelectorAll("[data-step]").forEach((b) => {
      const up = +b.dataset.step > 0;
      const lim = parseFloat(up ? input.max : input.min);
      b.disabled = input.disabled || (!isNaN(lim) && !isNaN(v) && (up ? v >= lim : v <= lim));
    });
  }
  function stepNumber(btn) {
    const wrap = btn.closest(".m-number");
    const input = wrap?.querySelector(".m-number__input");
    if (!input || btn.disabled) return false;
    const n = Math.abs(+btn.dataset.step || 1);
    try { +btn.dataset.step > 0 ? input.stepUp(n) : input.stepDown(n); } catch { return false; }
    emitValue(input);
    paintNumber(wrap);
    return !btn.disabled;
  }
  let holdTimer;
  doc.addEventListener("pointerdown", (e) => {
    const btn = e.target instanceof Element && e.target.closest(".m-number [data-step]");
    if (!btn || e.button !== 0) return;
    e.preventDefault();
    btn.closest(".m-number").querySelector(".m-number__input")?.focus({ preventScroll: true });
    if (!stepNumber(btn)) return;
    const stop = () => { clearTimeout(holdTimer); clearInterval(holdTimer); };
    holdTimer = setTimeout(() => { holdTimer = setInterval(() => { if (!stepNumber(btn)) stop(); }, 70); }, 420);
    ["pointerup", "pointercancel", "pointerleave"].forEach((t) => btn.addEventListener(t, stop, { once: true }));
  });

  /* ---------------------------------------------------------- one-time code
     One real input with maxlength; ui.js draws a box per character. data-split="3" adds a gap after every 3.
     Fires m:complete with the code when every box is filled. */
  const otps = new WeakSet();
  function enhanceOtp(wrap) {
    const field = wrap.querySelector(".m-otp__field");
    if (!field || otps.has(wrap)) return;
    otps.add(wrap);
    const n = field.maxLength > 0 ? field.maxLength : 6;
    const split = +(wrap.dataset.split || 0);
    const boxes = [];
    for (let i = 0; i < n; i++) {
      if (split && i && i % split === 0) {
        const g = doc.createElement("span");
        g.className = "m-otp__gap";
        g.setAttribute("data-m-generated", "");
        wrap.appendChild(g);
      }
      const b = doc.createElement("span");
      b.className = "m-otp__box";
      b.setAttribute("aria-hidden", "true");
      b.setAttribute("data-m-generated", "");
      wrap.appendChild(b);
      boxes.push(b);
    }
    wrap.setAttribute("data-m-enhanced", "");
    const numeric = (field.getAttribute("inputmode") || "numeric") === "numeric";
    let last = "";
    const paint = () => {
      let v = numeric ? field.value.replace(/\D/g, "") : field.value.replace(/\s/g, "");
      v = v.slice(0, n);
      if (v !== field.value) field.value = v;
      const focused = doc.activeElement === field;
      boxes.forEach((b, i) => {
        b.textContent = v[i] || "";
        b.classList.toggle("is-active", focused && i === Math.min(v.length, n - 1));
      });
      wrap.classList.toggle("is-done", v.length === n);
      if (v.length === n && v !== last) fire(wrap, "m:complete", v);
      last = v;
    };
    const toEnd = () => requestAnimationFrame(() => field.setSelectionRange?.(field.value.length, field.value.length));
    field.addEventListener("input", paint);
    field.addEventListener("focus", () => { paint(); toEnd(); });
    field.addEventListener("blur", paint);
    field.addEventListener("click", toEnd);
    field.addEventListener("keydown", (e) => { if (e.key.startsWith("Arrow") || e.key === "Home" || e.key === "End") e.preventDefault(); });
    paint();
  }

  /* ---------------------------------------------------------- tabs: sliding indicator */
  const tabRO = hasRO ? new ResizeObserver((es) => es.forEach((e) => slideTabs(e.target.closest(".m-tabs")))) : null;
  function slideTabs(list) {
    if (!list || !list.classList.contains("m-tabs")) return;
    const tab = list.querySelector('[role="tab"][aria-selected="true"]');
    if (!tab || !tab.offsetWidth) return;
    list.style.setProperty("--_x", `${tab.offsetLeft}px`);
    list.style.setProperty("--_w", `${tab.offsetWidth}px`);
    list.setAttribute("data-m-slide", "");
  }

  /* ---------------------------------------------------------- toasts: stack */
  function restack(toaster) {
    let y = 0;
    [...toaster.children].filter((t) => !t.classList.contains("is-leaving")).reverse().forEach((t, i) => {
      t.style.setProperty("--_i", i);
      t.style.setProperty("--_y", `${y}px`);
      t.toggleAttribute("data-m-behind", i > 2);
      y += t.offsetHeight + 8;
    });
  }

  /* ---------------------------------------------------------- count-up, ticker, reveal
     <span data-count-to="12840" data-prefix="$">12,840</span> counts up once it scrolls into view.
     <span class="m-ticker" data-value="1284"></span> rolls its digits whenever data-value changes.
     data-reveal fades an element in as it enters; data-reveal="stagger" does each child in turn. */
  const counting = new WeakMap();
  function countUp(el) {
    const to = parseFloat(el.dataset.countTo);
    if (isNaN(to)) return;
    cancelAnimationFrame(counting.get(el));
    if (reduced()) { el.textContent = fmtNum(to, el); return; }
    const from = parseFloat(el.dataset.countFrom || 0);
    const dur = +(el.dataset.duration || 1400), t0 = performance.now();
    const frame = (now) => {
      const t = Math.min(1, Math.max(0, (now - t0) / dur));
      el.textContent = fmtNum(t < 1 ? from + (to - from) * (1 - (1 - t) ** 4) : to, el);
      if (t < 1) counting.set(el, requestAnimationFrame(frame));
      else counting.delete(el);
    };
    counting.set(el, requestAnimationFrame(frame));
  }
  const countIO = hasIO ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { countIO.unobserve(e.target); countUp(e.target); } }), { threshold: 0.5 }) : null;
  const counted = new WeakSet();
  function initCount(el) {
    if (counted.has(el)) return;
    counted.add(el);
    if (!countIO || reduced()) return countUp(el);
    // start from the first value right away, so the final number never flashes before counting
    el.textContent = fmtNum(parseFloat(el.dataset.countFrom || 0), el);
    countIO.observe(el);
  }

  const tickers = new WeakMap();
  const tickerMO = new MutationObserver((rs) => rs.forEach((r) => renderTicker(r.target)));
  function renderTicker(el) {
    const v = parseFloat(el.dataset.value);
    if (isNaN(v)) return;
    const text = fmtNum(v, el);
    let st = tickers.get(el);
    if (!st) {
      el.textContent = "";
      st = { sr: doc.createElement("span"), vis: doc.createElement("span"), nodes: [] };
      st.sr.className = "m-sr";
      st.vis.setAttribute("aria-hidden", "true");
      st.vis.style.display = "contents";
      [st.sr, st.vis].forEach((n) => n.setAttribute("data-m-generated", ""));
      el.append(st.sr, st.vis);
      tickers.set(el, st);
      tickerMO.observe(el, { attributes: true, attributeFilter: ["data-value"] });
    }
    st.sr.textContent = text;
    const chars = [...text], next = [];
    for (let k = 1; k <= chars.length; k++) {
      const ch = chars[chars.length - k], old = st.nodes[st.nodes.length - k];
      const digit = /\d/.test(ch);
      if (digit && old?.digit) { old.reel.style.setProperty("--_d", ch); next.unshift(old); continue; }
      if (!digit && old && !old.digit && old.ch === ch) { next.unshift(old); continue; }
      const node = { ch, digit, el: doc.createElement("span") };
      if (digit) {
        node.el.className = "m-ticker__digit";
        node.el.innerHTML = `<span class="m-ticker__reel">${"0123456789".split("").map((d) => `<span>${d}</span>`).join("")}</span>`;
        node.reel = node.el.firstChild;
        node.reel.style.setProperty("--_d", reduced() ? ch : 0);
        if (!reduced()) requestAnimationFrame(() => requestAnimationFrame(() => node.reel.style.setProperty("--_d", ch)));
      } else node.el.textContent = ch;
      next.unshift(node);
    }
    st.nodes.forEach((n) => { if (!next.includes(n)) n.el.remove(); });
    next.forEach((n) => st.vis.appendChild(n.el));
    st.nodes = next;
  }

  const revealIO = hasIO ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { revealIO.unobserve(e.target); e.target.classList.add("is-revealed"); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }) : null;
  function initReveal(el) {
    if (el.dataset.reveal === "stagger") [...el.children].forEach((c, i) => c.style.setProperty("--_i", Math.min(i, 8)));
    revealIO && !reduced() ? revealIO.observe(el) : el.classList.add("is-revealed");
  }

  /* ---------------------------------------------------------- popovers: place next to their button */
  function placePopover(pop) {
    const btn = doc.querySelector(`[popovertarget="${CSS.escape(pop.id)}"]`);
    if (btn) placeMenu(pop, btn);
  }
  doc.addEventListener("toggle", (e) => {
    const pop = e.target;
    if (pop instanceof Element && pop.classList.contains("m-popover") && e.newState === "open") placePopover(pop);
  }, true);
  doc.addEventListener("scroll", (e) => {
    doc.querySelectorAll(".m-popover:popover-open").forEach(placePopover);
    if (openCombo && e.target !== openCombo.box) placeMenu(openCombo.box, openCombo.input);
  }, { capture: true, passive: true });
  addEventListener("resize", () => { if (openCombo) hideCombo(openCombo); }, { passive: true });

  /* ---------------------------------------------------------- events (delegated) */
  doc.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;

    // a command palette item: report it and close (it may also be a link or toggle below)
    const cmd = t.closest(".m-command__item");
    if (cmd) {
      const dlg = cmd.closest("dialog");
      if (dlg) { fire(dlg, "m:command", cmd); if (!cmd.hasAttribute("data-keep-open")) dlg.close(); }
    }

    const shellBtn = t.closest("[data-sidebar-toggle]");
    if (shellBtn) { const sh = shellBtn.closest(".m-shell") || doc.querySelector(".m-shell"); if (sh) return toggleShell(sh); }
    const navLink = t.closest(".m-sidebar a");
    if (navLink?.classList.contains("m-sidebar__link")) markNav(navLink);
    if (navLink && narrow() && navLink.closest(".m-shell")) openShell(navLink.closest(".m-shell"), false);

    const sortBtn = t.closest(".m-table__sort");
    if (sortBtn) return sortTable(sortBtn);

    const chipX = t.closest("[data-chip-remove]");
    if (chipX) {
      const chip = chipX.closest(".m-chip"), bar = chip?.closest(".m-filterbar");
      if (chip) { fire(chip, "m:chip-remove", chip.dataset.value ?? chip.textContent.trim()); chip.remove(); paintFilterbar(bar); }
      return;
    }
    const clearBtn = t.closest("[data-filter-clear]");
    if (clearBtn) {
      const bar = clearBtn.closest(".m-filterbar");
      if (!bar) return;
      bar.querySelectorAll(".m-chip--removable").forEach((c) => c.remove());
      bar.querySelectorAll(".m-chip[aria-pressed='true']").forEach((c) => c.setAttribute("aria-pressed", "false"));
      bar.querySelectorAll("input[type='search'], .m-filterbar__search").forEach((i) => { if (i.value) { i.value = ""; emitValue(i); } });
      fire(bar, "m:filter-clear");
      paintFilterbar(bar);
      return;
    }
    const chip = t.closest("button.m-chip[aria-pressed]");
    if (chip) {
      const on = chip.getAttribute("aria-pressed") !== "true";
      const group = chip.closest("[data-single]");
      if (group && on) group.querySelectorAll("button.m-chip[aria-pressed='true']").forEach((c) => c.setAttribute("aria-pressed", "false"));
      chip.setAttribute("aria-pressed", String(on));
      fire(chip, "m:filter", { pressed: on, value: chip.dataset.value ?? chip.textContent.trim() });
      paintFilterbar(chip.closest(".m-filterbar"));
      return;
    }

    const tagX = t.closest(".m-tags-input .m-tag__x");
    if (tagX) {
      const wrap = tagX.closest(".m-tags-input");
      const i = [...wrap.querySelectorAll(".m-tag[data-m-generated]")].indexOf(tagX.closest(".m-tag"));
      const vals = tagValues(wrap);
      vals.splice(i, 1);
      setTags(wrap, vals);
      wrap.querySelector(".m-tags-input__field")?.focus();
      return;
    }

    // keyboard presses of a number stepper button (pointer presses step on pointerdown)
    const stepBtn = t.closest(".m-number [data-step]");
    if (stepBtn) { if (e.detail === 0) stepNumber(stepBtn); return; }

    const comboInput = t.closest(".m-combobox");
    if (comboInput && combos.has(comboInput)) { const c = combos.get(comboInput); if (!c.box.matches(":popover-open")) showCombo(c); }

    const selBtn = t.closest(".m-select__button");
    if (selBtn && selects.has(selBtn)) {
      const s = selects.get(selBtn);
      return isOpen(s) ? closeSelect(s) : openSelect(s);
    }
    const option = t.closest(".m-option");
    if (option && selects.has(option)) {
      const s = selects.get(option);
      return pickOption(s, s.opts.indexOf(option));
    }

    const tab = t.closest('[role="tab"]');
    if (tab && tab.closest('[role="tablist"]')) return selectTab(tab, false);

    const themeBtn = t.closest("[data-theme-toggle]");
    if (themeBtn) return setTheme(getTheme() === "dark" ? "light" : "dark");

    const copyBtn = t.closest("[data-copy]");
    if (copyBtn) return copy(copyBtn);

    const opener = t.closest("[data-dialog-open]");
    if (opener) {
      const dlg = doc.getElementById(opener.dataset.dialogOpen);
      return dlg?.classList.contains("m-command") ? openCommand(dlg) : dlg?.showModal();
    }

    const closer = t.closest("[data-dialog-close]");
    if (closer) return closer.closest("dialog")?.close(closer.value || "");

    const menuBtn = t.closest("[data-menu]");
    if (menuBtn) {
      const menu = doc.getElementById(menuBtn.dataset.menu);
      if (!menu) return;
      if (menu.matches(":popover-open")) return menu.hidePopover();
      menu.showPopover();
      menuBtn.setAttribute("aria-expanded", "true");
      placeMenu(menu, menuBtn);
      menu.querySelector(".m-menu__item")?.focus();
      return;
    }
    if (t.closest(".m-menu__item")) t.closest(".m-menu")?.hidePopover?.();

    // click on the dialog's own backdrop closes it
    if (t.matches("dialog:is(.m-dialog, .m-drawer, .m-command)[open]") && !t.hasAttribute("data-static")) {
      const r = t.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) t.close();
    }
  });

  doc.addEventListener("toggle", (e) => {
    const menu = e.target;
    if (!(menu instanceof Element) || !menu.classList.contains("m-menu")) return;
    if (e.newState === "closed") doc.querySelector(`[data-menu="${menu.id}"]`)?.setAttribute("aria-expanded", "false");
  }, true);

  doc.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.length === 1) {
      const dlg = [...doc.querySelectorAll("dialog.m-command[data-hotkey]")].find((d) => d.dataset.hotkey.toLowerCase() === e.key.toLowerCase());
      if (dlg) { e.preventDefault(); return dlg.open ? dlg.close() : openCommand(dlg); }
    }
    if (e.key === "Escape") {
      const sh = doc.querySelector(".m-shell.is-open");
      if (sh) { openShell(sh, false); sh.querySelector("[data-sidebar-toggle]")?.focus(); }
    }
  });

  doc.addEventListener("keydown", (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;

    if (t.matches(".m-select__button") && selects.has(t)) return selectKeydown(e, selects.get(t));
    if (t.matches(".m-command__input")) return commandKeydown(e, t.closest("dialog"));
    if (combos.has(t)) return comboKeydown(e, combos.get(t));

    // arrow keys move between tabs
    if (t.matches('[role="tab"]')) {
      const tabs = [...t.closest('[role="tablist"]').querySelectorAll('[role="tab"]:not(:disabled)')];
      const i = tabs.indexOf(t);
      const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (next !== undefined) {
        e.preventDefault();
        selectTab(tabs[(next + tabs.length) % tabs.length], true);
      }
    }

    // arrow keys move inside a menu
    if (t.closest(".m-menu") && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      const items = [...t.closest(".m-menu").querySelectorAll(".m-menu__item:not(:disabled)")];
      const i = items.indexOf(t.closest(".m-menu__item"));
      items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
    }
  });

  doc.addEventListener("input", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLInputElement)) return;
    if (t.classList.contains("m-range")) paintRange(t);
    if (t.classList.contains("m-command__input")) filterCommand(t.closest("dialog"));
    if (t.classList.contains("m-number__input")) paintNumber(t.closest(".m-number"));
    const c = combos.get(t);
    if (c && !c.picking) showCombo(c);
  });
  doc.addEventListener("change", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLInputElement)) return;
    const table = t.closest("table");
    if (table && t.hasAttribute("data-select-all")) {
      table.querySelectorAll("[data-select-row]").forEach((c) => (c.checked = t.checked));
      paintSelection(table);
    } else if (table && t.hasAttribute("data-select-row")) paintSelection(table);
  });
  doc.addEventListener("focusout", (e) => { const c = combos.get(e.target); if (c) hideCombo(c); });
  doc.addEventListener("pointerdown", (e) => {
    const sh = doc.querySelector(".m-shell.is-open");
    if (sh && e.target instanceof Element && !e.target.closest(".m-sidebar, [data-sidebar-toggle]") && narrow()) openShell(sh, false);
  });

  // dropzones show a drag state
  let dragDepth = 0;
  const zoneOf = (e) => (e.target instanceof Element ? e.target.closest(".m-drop") : null);
  doc.addEventListener("dragenter", (e) => { const z = zoneOf(e); if (z) { dragDepth++; z.classList.add("is-dragging"); } });
  doc.addEventListener("dragleave", (e) => { const z = zoneOf(e); if (z && --dragDepth <= 0) { dragDepth = 0; z.classList.remove("is-dragging"); } });
  doc.addEventListener("drop", (e) => { const z = zoneOf(e); dragDepth = 0; if (z) z.classList.remove("is-dragging"); });

  // what init sets up, and what gets set up when added to the page later
  const parts = [
    [".m-shell", initShell],
    [".m-chart", (el) => drawChart(el)],
    ["input.m-combobox", enhanceCombo],
    [".m-tags-input", enhanceTags],
    [".m-number", paintNumber],
    [".m-otp", enhanceOtp],
    ["[data-count-to]", initCount],
    [".m-ticker", renderTicker],
    ["[data-reveal]", initReveal],
    ["table", (tb) => { if (tb.querySelector("[data-select-row]")) paintSelection(tb); }],
    [".m-filterbar", paintFilterbar],
  ];
  function init(scope = doc) {
    initTabs(scope);
    scope.querySelectorAll("select.m-select").forEach(enhanceSelect);
    scope.querySelectorAll(".m-video, .m-audio").forEach(enhancePlayer);
    parts.forEach(([sel, fn]) => scope.querySelectorAll(sel).forEach(fn));
    root.classList.add("m-ready");
    scope.querySelectorAll(".m-range").forEach(paintRange);
    scope.querySelectorAll("[data-theme-toggle]").forEach((b) => b.setAttribute("aria-pressed", String(getTheme() === "dark")));
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", () => init());
  else init();

  // selects and players added to the page later get set up too
  const lateSel = nativeSelect ? ".m-video, .m-audio" : "select.m-select, .m-video, .m-audio";
  const lateParts = parts.filter(([sel]) => sel !== "table" && sel !== ".m-filterbar");
  new MutationObserver((records) => {
    records.forEach((r) => r.addedNodes.forEach((node) => {
      if (!(node instanceof Element) || node.hasAttribute("data-m-generated")) return;
      const found = node.matches(lateSel) ? [node] : [...node.querySelectorAll(lateSel)];
      found.forEach((el) => (el.tagName === "SELECT" ? enhanceSelect(el) : enhancePlayer(el)));
      lateParts.forEach(([sel, fn]) => (node.matches(sel) ? [node] : [...node.querySelectorAll(sel)]).forEach(fn));
      if (node.matches("[role='tablist']") || node.querySelector("[role='tablist']")) initTabs(node.parentElement || doc);
    }));
  }).observe(doc.documentElement, { childList: true, subtree: true });
  doc.fonts?.ready.then(() => doc.querySelectorAll(".m-tabs[role='tablist']").forEach(slideTabs));

  window.mui = { toast, setTheme, getTheme, init, command: (el) => openCommand(typeof el === "string" ? doc.getElementById(el) : el || doc.querySelector("dialog.m-command")) };
})();
