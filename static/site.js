// Turns the plain Markdown output into LaTeX-style numbered items, renders math,
// and wires up the sidebar. Everything here is progressive: without JS the page
// still shows every heading and paragraph, just with raw $…$ math.
(function () {
  "use strict";

  var LABELS = { def: "Definition", lem: "Lemma", thm: "Theorem", cor: "Corollary", ex: "Example" };

  // Macros shared by all content. Prefer these over raw \{ \} etc.: Markdown
  // would eat the backslash before punctuation (see README, "Writing math").
  var MACROS = {
    "\\N": "\\mathbb{N}",
    "\\Z": "\\mathbb{Z}",
    "\\Q": "\\mathbb{Q}",
    "\\R": "\\mathbb{R}",
    "\\C": "\\mathbb{C}",
    "\\set": "\\left\\lbrace #1 \\right\\rbrace",
    // proof step "S .=⇒ T" (script notation, Section 2.2.3)
    "\\pimp": "\\mathrel{\\dot{\\Longrightarrow}}",
    "\\piff": "\\mathrel{\\dot{\\Longleftrightarrow}}",
    "\\defiff": "\\mathrel{\\overset{\\text{def}}{\\Longleftrightarrow}}",
    "\\nmodels": "\\mathrel{\\not\\models}",
    "\\prm": "\\operatorname{prime}"
  };

  function wrapItems(root) {
    var heads = root.querySelectorAll("h3[id]");
    Array.prototype.forEach.call(heads, function (h) {
      var kind = h.id.split("-")[0];
      if (!LABELS[kind]) return;

      var box = document.createElement("section");
      box.className = "item item-" + kind;
      h.parentNode.insertBefore(box, h);
      var n = h.nextSibling;
      box.appendChild(h);
      while (n && !(n.nodeType === 1 && /^H[1-4]$/.test(n.tagName))) {
        var next = n.nextSibling;
        box.appendChild(n);
        n = next;
      }

      // Statements of lemmas/theorems/corollaries are set in italics (LaTeX
      // plain style) up to the first paragraph starting with Proof/Note/Remark.
      if (kind !== "def" && kind !== "ex") {
        var inStatement = true;
        Array.prototype.forEach.call(box.children, function (el) {
          if (el === h) return;
          if (/^(Proof|Note|Remark)\b/.test(el.textContent.trim())) inStatement = false;
          if (inStatement) el.classList.add("stmt");
        });
      }

      // "Definition 2.1 (Mathematical statement) · p. 7" → run-in label as in
      // the script: **Definition 2.1.** (Mathematical statement) A mathematical …
      var text = h.textContent.trim();
      var m = text.match(/^(\S+\s+[\d.]+)\s*(.*?)\s*(?:·\s*p\.\s*(\d+))?$/);
      if (m) {
        var head = document.createElement("span");
        var label = document.createElement("span");
        label.className = "label";
        label.textContent = m[1] + ". ";
        head.appendChild(label);
        if (m[2]) {
          var title = document.createElement("span");
          title.className = "title";
          title.textContent = m[2];
          head.appendChild(title);
        }
        var first = h.nextElementSibling;
        if (first && first.tagName === "P" && !/^\s*\$\$/.test(first.textContent)) {
          first.insertBefore(head, first.firstChild);
          first.classList.add("runin");
        } else {
          var p = document.createElement("p");
          p.className = "runin";
          p.appendChild(head);
          if (box.classList.contains("item") && h.nextElementSibling &&
              h.nextElementSibling.classList.contains("stmt")) p.classList.add("stmt");
          box.insertBefore(p, first);
        }
        if (m[3]) {
          var pg = document.createElement("span");
          pg.className = "pg";
          pg.textContent = "p. " + m[3];
          pg.title = "Page in the script";
          box.appendChild(pg);
        }
        // The box takes over the anchor so #def-2-1 still scrolls to the item.
        box.id = h.id;
        box.removeChild(h);
      }

      // "Proof: …" / "Proof idea: …" → italic label and an end-of-proof box
      Array.prototype.forEach.call(box.querySelectorAll(":scope > p"), function (para) {
        var t = para.firstChild;
        if (!t || t.nodeType !== 3) return;
        var pm = t.data.match(/^\s*(Proof(?: idea| by [a-z ]+)?)[:.]\s*/);
        if (!pm) return;
        t.data = t.data.slice(pm[0].length);
        t.data = t.data.charAt(0).toUpperCase() + t.data.slice(1);
        var lab = document.createElement("span");
        lab.className = "proof-label";
        lab.textContent = pm[1].charAt(0).toUpperCase() + pm[1].slice(1) + ". ";
        para.insertBefore(lab, t);
        para.classList.add("prf");
        para.classList.remove("stmt");
      });
    });
  }

  function setupSettings() {
    var root = document.documentElement;
    var media = window.matchMedia("(prefers-color-scheme: dark)");
    var apply = {
      theme: function (v) {
        root.dataset.theme = (v === "light" || v === "dark") ? v : (media.matches ? "dark" : "light");
      },
      font: function (v) {
        if (v) root.dataset.font = v; else delete root.dataset.font;
      }
    };
    Array.prototype.forEach.call(document.querySelectorAll("select[data-setting]"), function (sel) {
      var key = "ethpages." + sel.dataset.setting;
      var stored = storage(key);
      if (stored !== null) sel.value = stored;
      sel.addEventListener("change", function () {
        storage(key, sel.value);
        apply[sel.dataset.setting](sel.value);
      });
    });
    media.addEventListener("change", function () {
      apply.theme(storage("ethpages.theme") || "auto");
    });
  }

  function renderMath() {
    if (!window.renderMathInElement) return;
    ["content", "sidebar"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) window.renderMathInElement(el, MATH_OPTIONS);
    });
  }

  var MATH_OPTIONS = {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false }
      ],
      macros: MACROS,
      throwOnError: false
  };

  function storage(key, value) {
    try {
      if (value === undefined) return window.localStorage.getItem(key);
      window.localStorage.setItem(key, value);
    } catch (e) { return null; }
  }

  function setupFilters() {
    var boxes = document.querySelectorAll(".filters input[data-kind]");
    Array.prototype.forEach.call(boxes, function (cb) {
      var key = "ethpages.hide." + cb.dataset.kind;
      if (storage(key) === "1") cb.checked = false;
      var apply = function () {
        document.body.classList.toggle("hide-" + cb.dataset.kind, !cb.checked);
        storage(key, cb.checked ? "0" : "1");
      };
      cb.addEventListener("change", apply);
      apply();
    });
  }

  function markActive() {
    var id = decodeURIComponent(location.hash.slice(1));
    var links = document.querySelectorAll(".sidebar a[data-target]");
    var hit = null;
    Array.prototype.forEach.call(links, function (a) {
      var on = a.dataset.target === id && a.pathname === location.pathname;
      a.classList.toggle("active", on);
      if (on) hit = a;
    });
    if (hit) {
      var details = hit.closest("details");
      if (details) details.open = true;
      hit.scrollIntoView({ block: "nearest" });
      var target = document.getElementById(id);
      var item = target && target.closest(".item");
      if (item) {
        item.classList.remove("flash");
        void item.offsetWidth;
        item.classList.add("flash");
      }
    }
  }

  function setupDrawer() {
    var btn = document.querySelector(".nav-toggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelector(".sidebar").addEventListener("click", function (e) {
      if (e.target.closest("li a")) {
        document.body.classList.remove("nav-open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  function init() {
    var content = document.getElementById("content");
    if (content) wrapItems(content);
    renderMath();
    setupFilters();
    setupSettings();
    setupDrawer();
    markActive();
    window.addEventListener("hashchange", markActive);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
