// Turns the plain Markdown output into LaTeX-style numbered items, renders math,
// and adds the study tools: search, cross-references with hover previews,
// "used by" links, marks, statements-only mode, keyboard navigation.
// Everything is progressive: without JS every heading and paragraph is still
// there, just with raw $…$ math.
(function () {
  "use strict";

  var LABELS = { def: "Definition", lem: "Lemma", thm: "Theorem", cor: "Corollary", ex: "Example" };
  var SHORT = { def: "Def.", lem: "Lemma", thm: "Thm.", cor: "Cor.", ex: "Ex." };

  // Words in running text that refer to an item, mapped to its kind.
  var REF_WORDS = {
    definition: "def", definitions: "def", "def.": "def",
    lemma: "lem", lemmas: "lem", "lem.": "lem",
    theorem: "thm", theorems: "thm", "thm.": "thm",
    corollary: "cor", corollaries: "cor", "cor.": "cor",
    example: "ex", examples: "ex", "ex.": "ex"
  };
  var REF_RE = /\b(Definitions?|Def\.|Lemmas?|Lem\.|Theorems?|Thm\.|Corollar(?:y|ies)|Cor\.|Examples?|Ex\.)\s+(\d+\.\d+)/g;

  var REF_TEST = new RegExp(REF_RE.source);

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

  var MATH_OPTIONS = {
    delimiters: [
      { left: "$$", right: "$$", display: true },
      { left: "$", right: "$", display: false }
    ],
    macros: MACROS,
    throwOnError: false
  };

  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  function storage(key, value) {
    try {
      if (value === undefined) return window.localStorage.getItem(key);
      if (value === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, value);
    } catch (e) { return null; }
    return null;
  }

  function renderMath(el) {
    if (el && window.renderMathInElement) window.renderMathInElement(el, MATH_OPTIONS);
  }

  // Course key of a URL path: "/dm/ch2/" → "dm". Item ids repeat across courses.
  function courseOf(path) { return (path.split("/")[1] || ""); }
  function keyOf(path, id) { return path + "#" + id; }

  /* ------------------------------------------------------------------ */
  /* Items: group heading + body, run-in label, proofs                    */
  /* ------------------------------------------------------------------ */

  function wrapItems(root) {
    // Remarks between items (h4 + text) become .note blocks.
    each(root.querySelectorAll("h4"), function (h) {
      var box = document.createElement("section");
      box.className = "note";
      h.parentNode.insertBefore(box, h);
      var n = h.nextSibling;
      box.appendChild(h);
      while (n && !(n.nodeType === 1 && /^H[1-4]$/.test(n.tagName))) {
        var next = n.nextSibling;
        box.appendChild(n);
        n = next;
      }
    });

    each(root.querySelectorAll("h3[id]"), function (h) {
      var kind = h.id.split("-")[0];
      if (!LABELS[kind]) return;

      var box = document.createElement("section");
      box.className = "item item-" + kind;
      box.dataset.kind = kind;
      h.parentNode.insertBefore(box, h);
      var n = h.nextSibling;
      box.appendChild(h);
      while (n && !(n.nodeType === 1 && /^H[1-4]$/.test(n.tagName) && !n.closest(".item"))) {
        if (n.nodeType === 1 && n.classList.contains("note")) break;
        var next = n.nextSibling;
        box.appendChild(n);
        n = next;
      }

      // Statement = everything before the first paragraph starting with
      // Proof/Note/Remark. Lemma/theorem statements are italic (as in the script);
      // the rest is hidden in "statements only" mode.
      var inStatement = true;
      each(box.children, function (el) {
        if (el === h) return;
        if (/^(Proof|Note|Remark)\b/.test(el.textContent.trim())) inStatement = false;
        if (inStatement) {
          if (kind !== "def" && kind !== "ex") el.classList.add("stmt");
        } else {
          el.classList.add("extra");
        }
      });

      // "Definition 2.1 (Mathematical statement) · p. 7" → run-in label as in
      // the script: **Definition 2.1.** (Mathematical statement) A mathematical …
      var text = h.textContent.trim();
      var m = text.match(/^(\S+\s+([\d.]+))\s*(.*?)\s*(?:·\s*p\.\s*(\d+))?$/);
      if (!m) return;
      box.dataset.num = m[2];
      box.dataset.name = m[3].replace(/^\((.*)\)$/, "$1");
      var head = document.createElement("span");
      var label = document.createElement("span");
      label.className = "label";
      label.textContent = m[1] + ". ";
      head.appendChild(label);
      if (m[3]) {
        var title = document.createElement("span");
        title.className = "title";
        title.textContent = m[3];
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
        if (first && first.classList.contains("stmt")) p.classList.add("stmt");
        box.insertBefore(p, first);
      }

      var tools = document.createElement("span");
      tools.className = "item-tools";
      var mark = document.createElement("button");
      mark.type = "button";
      mark.className = "mark-btn";
      tools.appendChild(mark);
      if (m[4]) {
        var pg = document.createElement("span");
        pg.className = "pg";
        pg.textContent = "p. " + m[4];
        pg.title = "Page in the script";
        tools.appendChild(pg);
      }
      box.appendChild(tools);

      // The box takes over the anchor so #def-2-1 still scrolls to the item.
      box.id = h.id;
      box.removeChild(h);

      // "Proof: …" / "Proof idea: …" → italic label and an end-of-proof box
      each(box.querySelectorAll(":scope > p"), function (para) {
        var t = para.firstChild;
        if (!t || t.nodeType !== 3) return;
        var pm = t.data.match(/^\s*(Proof(?: idea| by [a-z ]+)?)[:.]\s*/);
        if (!pm) return;
        t.data = t.data.slice(pm[0].length);
        t.data = t.data.charAt(0).toUpperCase() + t.data.slice(1);
        var lab = document.createElement("span");
        lab.className = "proof-label";
        lab.textContent = pm[1] + ". ";
        para.insertBefore(lab, t);
        para.classList.add("prf");
        para.classList.remove("stmt");
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Item index (/items/): one entry per item of every course             */
  /* ------------------------------------------------------------------ */

  var index = null;          // array of entries
  var byRef = {};            // "dm|def|2.6" → entry
  var byKey = {};            // "/dm/ch2/#def-2-6" → entry
  var indexPromise = null;

  function stripTags(html) {
    var d = document.createElement("div");
    d.innerHTML = html;
    return d.textContent;
  }

  function parseEntry(raw) {
    // chunk = 'def-2-6">Definition 2.6 (Equivalence) · p. 19</h3>\n<p>…'
    var c = raw.chunk;
    var id = c.slice(0, c.indexOf('"'));
    var headEnd = c.indexOf("</h3>");
    var heading = stripTags(c.slice(c.indexOf(">") + 1, headEnd)).trim();
    var body = c.slice(headEnd + 5);
    var cut = body.search(/<h[1-4][ >]/);
    if (cut >= 0) body = body.slice(0, cut);
    var m = heading.match(/^(\S+)\s+([\d.]+)\s*(.*?)\s*(?:·\s*p\.\s*(\d+))?$/) || [];
    var kind = id.split("-")[0];
    var url = new URL(raw.url, location.href);
    var text = stripTags(body).replace(/\s+/g, " ").trim();
    var terms = [];
    if (kind === "def") {
      var tm, emRe = /<em>([^<]{2,60})<\/em>/g;
      while ((tm = emRe.exec(body))) {
        if (!/^\s*\$|^\(Informal/.test(tm[1])) terms.push(tm[1].trim());
      }
    }
    var german = [];
    var gm, gRe = /German:\s*([^)]+)\)/g;
    while ((gm = gRe.exec(text))) {
      gm[1].split(/,\s*/).forEach(function (g) { german.push(g.trim()); });
    }
    return {
      id: id,
      kind: kind,
      num: m[2] || "",
      name: (m[3] || "").replace(/^\((.*)\)$/, "$1"),
      page: m[4] || "",
      heading: heading,
      html: body,
      text: text,
      terms: terms,
      german: german,
      course: courseOf(url.pathname),
      courseName: raw.course,
      chapter: raw.chapter,
      chapterTitle: raw.chapterTitle,
      path: url.pathname,
      href: url.pathname + "#" + id,
      key: keyOf(url.pathname, id)
    };
  }

  function loadIndex() {
    if (indexPromise) return indexPromise;
    var src = document.body.dataset.items;
    indexPromise = fetch(src)
      .then(function (r) { return r.json(); })
      .then(function (raw) {
        index = raw.map(parseEntry);
        index.forEach(function (e) {
          byRef[e.course + "|" + e.kind + "|" + e.num] = e;
          byKey[e.key] = e;
        });
        // "used by": which items mention this one
        index.forEach(function (e) {
          e.usedBy = [];
        });
        index.forEach(function (e) {
          refsIn(e.text, e.course).forEach(function (t) {
            if (t !== e && t.usedBy.indexOf(e) < 0) t.usedBy.push(e);
          });
        });
        return index;
      })
      .catch(function () { index = []; return index; });
    return indexPromise;
  }

  function resolveRef(word, num, course) {
    var kind = REF_WORDS[word.toLowerCase()];
    var e = byRef[course + "|" + kind + "|" + num];
    // Lemmas, theorems and corollaries share one counter: "Lemma 2.10" may be a theorem.
    if (!e && (kind === "lem" || kind === "thm" || kind === "cor")) {
      e = byRef[course + "|lem|" + num] || byRef[course + "|thm|" + num] || byRef[course + "|cor|" + num];
    }
    return e || null;
  }

  function refsIn(text, course) {
    var out = [], m;
    REF_RE.lastIndex = 0;
    while ((m = REF_RE.exec(text))) {
      var e = resolveRef(m[1], m[2], course);
      if (e && out.indexOf(e) < 0) out.push(e);
    }
    return out;
  }

  function shortLabel(e) { return (SHORT[e.kind] || e.kind) + " " + e.num; }

  /* ------------------------------------------------------------------ */
  /* Cross-references and "used by"                                       */
  /* ------------------------------------------------------------------ */

  function linkRefs(root, course) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!REF_TEST.test(n.data)) return NodeFilter.FILTER_REJECT;
        if (p.closest("a, .katex, .label, code, .item-tools, .usedby")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var text = node.data, frag = document.createDocumentFragment(), last = 0, m;
      REF_RE.lastIndex = 0;
      while ((m = REF_RE.exec(text))) {
        var e = resolveRef(m[1], m[2], course);
        if (!e) continue;
        frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var a = document.createElement("a");
        a.className = "xref";
        a.href = e.href;
        a.dataset.key = e.key;
        a.textContent = m[0];
        frag.appendChild(a);
        last = m.index + m[0].length;
      }
      if (last === 0) return;
      frag.appendChild(document.createTextNode(text.slice(last)));
      node.parentNode.replaceChild(frag, node);
    });
    REF_RE.lastIndex = 0;
  }

  function addUsedBy(root) {
    each(root.querySelectorAll(".item[id]"), function (box) {
      var e = byKey[keyOf(location.pathname, box.id)];
      if (!e || !e.usedBy.length) return;
      var p = document.createElement("p");
      p.className = "usedby";
      p.appendChild(document.createTextNode("Used by "));
      e.usedBy.forEach(function (u, i) {
        if (i) p.appendChild(document.createTextNode(", "));
        var a = document.createElement("a");
        a.className = "xref";
        a.href = u.href;
        a.dataset.key = u.key;
        a.textContent = shortLabel(u);
        p.appendChild(a);
      });
      box.insertBefore(p, box.querySelector(".item-tools"));
    });
  }

  /* ------------------------------------------------------------------ */
  /* Hover previews                                                       */
  /* ------------------------------------------------------------------ */

  var previewCache = {};

  function previewNode(key) {
    if (previewCache[key]) return previewCache[key].cloneNode(true);
    var e = byKey[key];
    var node = null;
    var here = key.split("#");
    if (here[0] === location.pathname) {
      var live = document.getElementById(here[1]);
      if (live) node = live.cloneNode(true);
    }
    if (!node && e) {
      var tmp = document.createElement("div");
      tmp.innerHTML = '<h3 id="' + e.id + '">' + e.heading.replace(/</g, "&lt;") + "</h3>" + e.html;
      wrapItems(tmp);
      renderMath(tmp);
      linkRefs(tmp, e.course);
      node = tmp.firstElementChild;
    }
    if (!node) return null;
    node.removeAttribute("id");
    each(node.querySelectorAll(".mark-btn, .usedby"), function (x) { x.remove(); });
    node.classList.remove("flash");
    previewCache[key] = node.cloneNode(true);
    return node;
  }

  function setupPreviews() {
    var pop = document.querySelector(".popover");
    if (!pop || window.matchMedia("(hover: none)").matches) return;
    var timer = null, hideTimer = null, current = null;

    function keyFor(a) {
      if (a.dataset.key) return a.dataset.key;
      if (a.dataset.target) return keyOf(a.pathname, a.dataset.target);
      return null;
    }

    function show(a) {
      var key = keyFor(a);
      if (!key) return;
      loadIndex().then(function () {
        if (current !== a) return;
        var node = previewNode(key);
        if (!node) return;
        pop.innerHTML = "";
        var e = byKey[key];
        if (e && e.path !== location.pathname) {
          var where = document.createElement("div");
          where.className = "pop-where";
          where.textContent = "Chapter " + e.chapter + " · " + e.chapterTitle;
          pop.appendChild(where);
        }
        pop.appendChild(node);
        pop.hidden = false;
        var r = a.getBoundingClientRect();
        var inSidebar = !!a.closest(".sidebar");
        var w = Math.min(560, window.innerWidth - 24);
        pop.style.width = w + "px";
        var left = inSidebar ? r.right + 12 : Math.min(Math.max(12, r.left - 40), window.innerWidth - w - 12);
        var top = inSidebar ? Math.max(12, r.top - 20) : r.bottom + 8;
        pop.style.left = left + "px";
        pop.style.top = top + "px";
        var ph = pop.offsetHeight;
        if (top + ph > window.innerHeight - 12) {
          top = inSidebar ? Math.max(12, window.innerHeight - ph - 12) : Math.max(12, r.top - ph - 8);
          pop.style.top = top + "px";
        }
      });
    }

    function hide() { pop.hidden = true; current = null; }

    document.addEventListener("mouseover", function (ev) {
      var a = ev.target.closest && ev.target.closest("a.xref, .sidebar li a[data-target]");
      if (a) {
        clearTimeout(hideTimer);
        if (a === current) return;
        current = a;
        clearTimeout(timer);
        timer = setTimeout(function () { show(a); }, a.closest(".sidebar") ? 350 : 200);
      } else if (ev.target.closest && ev.target.closest(".popover")) {
        clearTimeout(hideTimer);
      }
    });
    document.addEventListener("mouseout", function (ev) {
      var from = ev.target.closest && ev.target.closest("a.xref, .sidebar li a[data-target], .popover");
      if (!from) return;
      var to = ev.relatedTarget;
      if (to && to.closest && (to.closest(".popover") || to === current || (current && current.contains(to)))) return;
      clearTimeout(timer);
      hideTimer = setTimeout(hide, 150);
    });
    window.addEventListener("scroll", hide, { passive: true });
    document.addEventListener("click", hide);
  }

  /* ------------------------------------------------------------------ */
  /* Search                                                               */
  /* ------------------------------------------------------------------ */

  var KIND_WORDS = /^(def(?:inition)?s?\.?|lem(?:ma)?s?\.?|thm\.?|theorems?|cor(?:ollary)?\.?|ex(?:ample)?s?\.?)\s*/i;

  function normalize(s) {
    return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }

  function search(q) {
    q = q.trim();
    if (!q || !index) return [];
    var course = courseOf(location.pathname);
    var kindFilter = null, numQ = null;
    var km = q.match(KIND_WORDS);
    var rest = q;
    if (km) {
      kindFilter = REF_WORDS[km[1].toLowerCase()] || REF_WORDS[km[1].toLowerCase().replace(/s$/, "")] ||
        ({ def: "def", lem: "lem", thm: "thm", cor: "cor", ex: "ex", "def.": "def", "lem.": "lem", "ex.": "ex" })[km[1].toLowerCase()];
      rest = q.slice(km[0].length);
    }
    if (/^\d+(\.\d*)?$/.test(rest)) numQ = rest;
    var tokens = normalize(rest).split(/\s+/).filter(Boolean);

    var scored = [];
    index.forEach(function (e, i) {
      if (kindFilter && e.kind !== kindFilter &&
          !(kindFilter !== "def" && kindFilter !== "ex" && e.kind !== "def" && e.kind !== "ex")) return;
      var s = 0;
      if (numQ !== null) {
        if (e.num === numQ) s = 1000;
        else if (e.num.indexOf(numQ) === 0) s = 500 - e.num.length;
        else return;
      } else if (tokens.length) {
        var name = normalize(e.name), terms = normalize(e.terms.join(" | ")),
            german = normalize(e.german.join(" | ")), text = normalize(e.text);
        var all = name + " " + terms + " " + german + " " + text;
        for (var t = 0; t < tokens.length; t++) if (all.indexOf(tokens[t]) < 0) return;
        var phrase = tokens.join(" ");
        if (terms.indexOf(phrase) >= 0) s += 80;
        if (german.indexOf(phrase) >= 0) s += 70;
        if (name.indexOf(phrase) === 0) s += 70; else if (name.indexOf(phrase) >= 0) s += 50;
        if (e.kind === "def") s += 8;
        if (e.kind === "lem" || e.kind === "thm" || e.kind === "cor") s += 5;
        s += 10;
      } else if (kindFilter) {
        s = 1;
      }
      if (e.course === course) s += 3;
      scored.push({ e: e, s: s, i: i });
    });
    scored.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
    return scored.slice(0, 20).map(function (x) { return x.e; });
  }

  function snippet(e, q) {
    var text = e.text, nq = normalize(q.replace(KIND_WORDS, "")).split(/\s+/)[0] || "";
    var at = nq ? normalize(text).indexOf(nq) : -1;
    if (at < 0 || /^\d/.test(nq)) return text.length > 140 ? text.slice(0, 140) + "…" : text;
    var start = Math.max(0, at - 50);
    // don't cut through $…$ math: move start to a position with an even number of $ before it
    while (start > 0 && (text.slice(0, start).split("$").length - 1) % 2) start--;
    var end = Math.min(text.length, at + 110);
    while (end < text.length && (text.slice(0, end).split("$").length - 1) % 2) end++;
    return (start ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
  }

  function setupSearch() {
    var modal = document.querySelector(".search-modal");
    if (!modal) return;
    var input = modal.querySelector(".search-input");
    var list = modal.querySelector(".search-results");
    var sel = 0, results = [];

    function open() {
      modal.hidden = false;
      input.value = "";
      list.innerHTML = "";
      input.focus();
      loadIndex().then(update);
    }
    function close() { modal.hidden = true; }
    function go(e) {
      close();
      if (e.path === location.pathname) {
        history.pushState(null, "", "#" + e.id);
        markActive();
        var el = document.getElementById(e.id);
        if (el) el.scrollIntoView({ block: "start" });
      } else {
        location.href = e.href;
      }
    }
    function paint() {
      each(list.children, function (li, i) { li.classList.toggle("sel", i === sel); });
      var cur = list.children[sel];
      if (cur) cur.scrollIntoView({ block: "nearest" });
    }
    function update() {
      results = search(input.value);
      sel = 0;
      list.innerHTML = "";
      results.forEach(function (e, i) {
        var li = document.createElement("li");
        li.className = "k-" + e.kind;
        var head = document.createElement("div");
        head.className = "res-head";
        var lab = document.createElement("span");
        lab.className = "kind";
        lab.textContent = (LABELS[e.kind] || e.kind) + " " + e.num;
        head.appendChild(lab);
        if (e.name) {
          var nm = document.createElement("span");
          nm.className = "name";
          nm.textContent = " " + e.name;
          head.appendChild(nm);
        }
        var where = document.createElement("span");
        where.className = "where";
        where.textContent = e.courseName + " · Ch. " + e.chapter + (e.page ? " · p. " + e.page : "");
        head.appendChild(where);
        li.appendChild(head);
        var sn = document.createElement("div");
        sn.className = "res-snip";
        sn.textContent = snippet(e, input.value);
        li.appendChild(sn);
        li.addEventListener("mousedown", function (ev) { ev.preventDefault(); go(e); });
        li.addEventListener("mousemove", function () { if (sel !== i) { sel = i; paint(); } });
        list.appendChild(li);
      });
      if (!results.length && input.value.trim()) {
        var none = document.createElement("li");
        none.className = "none";
        none.textContent = "Nothing found.";
        list.appendChild(none);
      }
      renderMath(list);
      paint();
    }

    input.addEventListener("input", update);
    input.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowDown") { sel = Math.min(sel + 1, results.length - 1); paint(); ev.preventDefault(); }
      else if (ev.key === "ArrowUp") { sel = Math.max(sel - 1, 0); paint(); ev.preventDefault(); }
      else if (ev.key === "Enter" && results[sel]) { go(results[sel]); ev.preventDefault(); }
      else if (ev.key === "Escape") { close(); ev.preventDefault(); }
    });
    modal.addEventListener("mousedown", function (ev) { if (ev.target === modal) close(); });
    each(document.querySelectorAll(".search-open"), function (b) { b.addEventListener("click", open); });

    document.addEventListener("keydown", function (ev) {
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k") { ev.preventDefault(); open(); }
    });
    return open;
  }

  /* ------------------------------------------------------------------ */
  /* Sidebar: active item, scroll-spy, filter                             */
  /* ------------------------------------------------------------------ */

  function setActive(id, scrollSidebar) {
    var hit = null;
    each(document.querySelectorAll(".sidebar a[data-target]"), function (a) {
      var on = a.dataset.target === id && a.pathname === location.pathname;
      a.classList.toggle("active", on);
      if (on) hit = a;
    });
    if (hit && scrollSidebar) {
      var details = hit.closest("details");
      if (details) details.open = true;
      var sb = document.querySelector(".sidebar");
      var r = hit.getBoundingClientRect(), sr = sb.getBoundingClientRect();
      if (r.top < sr.top + 60 || r.bottom > sr.bottom - 20) {
        sb.scrollTop += r.top - sr.top - sr.height / 3;
      }
    }
    return hit;
  }

  function markActive() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    setActive(id, true);
    var item = document.getElementById(id);
    if (item && item.classList.contains("item")) {
      item.classList.remove("flash");
      void item.offsetWidth;
      item.classList.add("flash");
    }
  }

  var currentItem = null;

  function setupScrollSpy() {
    var items = document.querySelectorAll("#content .item[id]");
    if (!items.length || !("IntersectionObserver" in window)) return;
    var visible = new Set();
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) visible.add(en.target); else visible.delete(en.target);
      });
      var top = null;
      visible.forEach(function (el) {
        if (!top || el.getBoundingClientRect().top < top.getBoundingClientRect().top) top = el;
      });
      if (top && top !== currentItem) {
        currentItem = top;
        setActive(top.id, true);
      }
    }, { rootMargin: "-8% 0px -60% 0px" });
    each(items, function (el) { obs.observe(el); });
  }

  function setupSidebarFilter() {
    var input = document.querySelector(".side-filter");
    if (!input) return;
    var saved = null;
    input.addEventListener("input", function () {
      var q = normalize(input.value.trim());
      var details = document.querySelectorAll(".sidebar details.chapter");
      if (q && !saved) saved = Array.prototype.map.call(details, function (d) { return d.open; });
      each(details, function (d, i) {
        if (q) d.open = true; else if (saved) d.open = saved[i];
      });
      if (!q) saved = null;
      each(document.querySelectorAll(".sidebar .chapter li"), function (li) {
        var a = li.querySelector("a");
        var hay = normalize(li.textContent);
        var e = byKey[keyOf(a.pathname, a.dataset.target)];
        if (e) hay += " " + normalize(e.terms.join(" ") + " " + e.german.join(" "));
        li.classList.toggle("filtered-out", !!q && hay.indexOf(q) < 0);
      });
      each(document.querySelectorAll(".sidebar .chapter ul"), function (ul) {
        var any = ul.querySelector("li:not(.filtered-out)");
        ul.classList.toggle("filtered-out", !any);
        var sec = ul.previousElementSibling;
        if (sec && sec.classList.contains("sec")) sec.classList.toggle("filtered-out", !any);
      });
    });
    loadIndex();
  }

  /* ------------------------------------------------------------------ */
  /* Marks: understood (✓) / shaky (?), stored per browser                */
  /* ------------------------------------------------------------------ */

  var MARK_CYCLE = { "": "ok", ok: "shaky", shaky: "" };
  var MARK_TEXT = { "": "○", ok: "✓", shaky: "?" };
  var MARK_TITLE = {
    "": "Not marked. Click: understood",
    ok: "Understood. Click: shaky",
    shaky: "Shaky. Click: clear"
  };

  function loadMarks() {
    try { return JSON.parse(storage("ethpages.marks") || "{}") || {}; } catch (e) { return {}; }
  }

  function setMark(key, value) {
    var marks = loadMarks();
    if (value) marks[key] = value; else delete marks[key];
    storage("ethpages.marks", JSON.stringify(marks));
    applyMarks();
  }

  function applyMarks() {
    var marks = loadMarks();
    each(document.querySelectorAll("#content .item[id]"), function (box) {
      var v = marks[keyOf(location.pathname, box.id)] || "";
      box.classList.toggle("mark-ok", v === "ok");
      box.classList.toggle("mark-shaky", v === "shaky");
      var b = box.querySelector(".mark-btn");
      if (b) { b.textContent = MARK_TEXT[v]; b.title = MARK_TITLE[v]; }
    });
    each(document.querySelectorAll(".sidebar li a[data-target]"), function (a) {
      var v = marks[keyOf(a.pathname, a.dataset.target)] || "";
      var li = a.parentNode;
      li.classList.toggle("mark-ok", v === "ok");
      li.classList.toggle("mark-shaky", v === "shaky");
    });
  }

  function cycleMark(box) {
    var key = keyOf(location.pathname, box.id);
    setMark(key, MARK_CYCLE[loadMarks()[key] || ""]);
  }

  function setupMarks() {
    document.addEventListener("click", function (ev) {
      var b = ev.target.closest && ev.target.closest(".mark-btn");
      if (!b) return;
      var box = b.closest(".item[id]");
      if (box) cycleMark(box);
    });
    applyMarks();
    window.addEventListener("storage", function (ev) { if (ev.key === "ethpages.marks") applyMarks(); });
  }

  /* ------------------------------------------------------------------ */
  /* Filters, modes, settings                                             */
  /* ------------------------------------------------------------------ */

  function setupFilters() {
    each(document.querySelectorAll(".filters input[data-kind], .filters input[data-mode]"), function (cb) {
      var name = cb.dataset.kind ? "hide-" + cb.dataset.kind : cb.dataset.mode;
      var inverted = !!cb.dataset.kind; // kind boxes are "show", class is "hide"
      var key = "ethpages." + name;
      var stored = storage(key);
      if (stored !== null) cb.checked = inverted ? stored !== "1" : stored === "1";
      var apply = function () {
        var on = inverted ? !cb.checked : cb.checked;
        document.body.classList.toggle(name, on);
        storage(key, on ? "1" : "0");
      };
      cb.addEventListener("change", apply);
      apply();
    });
  }

  function toggleMode(mode) {
    var cb = document.querySelector('.filters input[data-mode="' + mode + '"]');
    if (!cb) return;
    cb.checked = !cb.checked;
    cb.dispatchEvent(new Event("change"));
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
    each(document.querySelectorAll("select[data-setting]"), function (sel) {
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

  /* ------------------------------------------------------------------ */
  /* Keyboard                                                             */
  /* ------------------------------------------------------------------ */

  function visibleItems() {
    return Array.prototype.filter.call(document.querySelectorAll("#content .item[id]"), function (el) {
      return el.offsetParent !== null;
    });
  }

  function toast(msg) {
    var t = document.querySelector(".toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove("on"); }, 1400);
  }

  function setupKeys(openSearch) {
    document.addEventListener("keydown", function (ev) {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      var tag = (ev.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "select" || tag === "textarea" || ev.target.isContentEditable) {
        if (ev.key === "Escape") ev.target.blur();
        return;
      }
      var items = visibleItems();
      var cur = currentItem && items.indexOf(currentItem) >= 0 ? items.indexOf(currentItem) : -1;
      switch (ev.key) {
        case "/":
          ev.preventDefault();
          if (openSearch) openSearch();
          break;
        case "j":
        case "k": {
          if (!items.length) return;
          var next = ev.key === "j" ? Math.min(cur + 1, items.length - 1) : Math.max(cur - 1, 0);
          currentItem = items[next];
          currentItem.scrollIntoView({ block: "start" });
          setActive(currentItem.id, true);
          break;
        }
        case "m":
          if (currentItem) cycleMark(currentItem);
          break;
        case "s":
          toggleMode("stmt-only");
          if (currentItem) currentItem.scrollIntoView({ block: "start" });
          break;
        case "y":
          if (currentItem && navigator.clipboard) {
            var url = location.origin + location.pathname + "#" + currentItem.id;
            navigator.clipboard.writeText(url).then(function () { toast("Link copied"); });
          }
          break;
        case "p":
          window.print();
          break;
        case "Escape": {
          var pop = document.querySelector(".popover");
          if (pop) pop.hidden = true;
          break;
        }
        default:
          return;
      }
    });
  }

  function setupDrawer() {
    var btn = document.querySelector(".nav-toggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelector(".sidebar").addEventListener("click", function (e) {
      if (e.target.closest("li a, .aux-links a")) {
        document.body.classList.remove("nav-open");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* Term index page                                                      */
  /* ------------------------------------------------------------------ */

  function buildTermIndex() {
    var host = document.getElementById("term-index");
    if (!host) return;
    var course = host.dataset.coursePath;
    loadIndex().then(function () {
      var rows = [];
      index.forEach(function (e) {
        if (e.course !== course) return;
        e.terms.forEach(function (t) { rows.push({ term: t, e: e }); });
        if (e.name && e.kind !== "def" && e.kind !== "ex") rows.push({ term: e.name, e: e });
        e.german.forEach(function (g) { rows.push({ term: g, e: e, de: true }); });
      });
      var groups = {};
      rows.forEach(function (r) {
        var k = normalize(r.term) + (r.de ? " (de)" : "");
        (groups[k] = groups[k] || { term: r.term, de: r.de, items: [] });
        if (groups[k].items.indexOf(r.e) < 0) groups[k].items.push(r.e);
      });
      var keys = Object.keys(groups).sort(function (a, b) { return a.localeCompare(b, "de"); });
      host.innerHTML = "";
      var letter = "", dl = null;
      keys.forEach(function (k) {
        var g = groups[k];
        var L = normalize(g.term).charAt(0).toUpperCase();
        if (L !== letter) {
          letter = L;
          var h = document.createElement("h2");
          h.textContent = L;
          host.appendChild(h);
          dl = document.createElement("ul");
          dl.className = "terms";
          host.appendChild(dl);
        }
        var li = document.createElement("li");
        var t = document.createElement("span");
        t.className = "term";
        t.textContent = g.term;
        li.appendChild(t);
        if (g.de) {
          var de = document.createElement("span");
          de.className = "de";
          de.textContent = " (de)";
          li.appendChild(de);
        }
        li.appendChild(document.createTextNode(" — "));
        g.items.forEach(function (e, i) {
          if (i) li.appendChild(document.createTextNode(", "));
          var a = document.createElement("a");
          a.className = "xref";
          a.href = e.href;
          a.dataset.key = e.key;
          a.textContent = shortLabel(e);
          li.appendChild(a);
        });
        dl.appendChild(li);
      });
      renderMath(host);
    });
  }

  /* ------------------------------------------------------------------ */

  function init() {
    var content = document.getElementById("content");
    if (content) wrapItems(content);
    renderMath(content);
    renderMath(document.getElementById("sidebar"));
    setupFilters();
    setupSettings();
    setupMarks();
    setupDrawer();
    var openSearch = setupSearch();
    setupKeys(openSearch);
    setupSidebarFilter();
    setupPreviews();
    setupScrollSpy();
    buildTermIndex();
    markActive();
    window.addEventListener("hashchange", markActive);

    loadIndex().then(function () {
      if (!content) return;
      var course = courseOf(location.pathname);
      linkRefs(content, course);
      addUsedBy(content);
      applyMarks();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
