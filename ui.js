"use strict";
/* Panely, dialogy, fokus a oznámení. */
const $ = s => document.querySelector(s);
const ACC = { Dobby: "Dobby", Mařeček: "Mařečka", Lednička: "Ledničku", Kuky: "Kukyho", Bábinka: "Bábinku" };

function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const k in attrs || {}) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === "on") for (const n in v) e.addEventListener(n, v[n]);
    else if (k === "html") e.innerHTML = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat(9)) if (c != null && c !== false) e.append(c.nodeType ? c : String(c));
  return e;
}
function btn(label, fn, o = {}) {
  return h("button", {
    type: "button", class: "btn " + (o.cls || ""), "data-k": o.k || (typeof label === "string" ? label : null),
    "aria-pressed": o.on == null ? null : String(o.on), "aria-label": o.aria, disabled: o.off, on: { click: e => {
      const on = e.currentTarget.getAttribute("aria-pressed");
      if (o.snd !== false) SND.ui(o.snd || (on == null ? "press" : on === "true" ? "off" : "on"));
      fn(e);
    } }
  }, label);
}

const layers = [];
const topLayer = () => layers[layers.length - 1];
function setInert() {
  $("#game").inert = layers.length > 0;
  layers.forEach((l, i) => { l.el.inert = i < layers.length - 1; });
}
const focusables = el => [...el.querySelectorAll("button:not(:disabled),[tabindex='0']")];
function pushLayer(el, o) {
  const a = document.activeElement;
  const l = { el, ret: a && a !== document.body ? a : null, ...o };
  stopWalk();
  layers.push(l);
  $("#layers").append(el);
  setInert();
  return l;
}
function popLayer(l) {
  const i = layers.indexOf(l);
  if (i < 0) return;
  layers.splice(i, 1);
  if (l.kind === "puzzle" || l.kind === "talk") SND.cancel();
  l.el.remove();
  setInert();
  const t = topLayer();
  if (t && t.draw) t.draw();
  if (l.ret && l.ret.isConnected && !l.ret.closest("[inert]")) l.ret.focus();
  else if (t) focusIn(t);
  else $("#stage").focus();
}
function closeAll() { while (layers.length) popLayer(topLayer()); }
function focusIn(l) {
  const f = l.el.querySelector("[data-first]") || focusables(l.el)[0];
  if (f) f.focus();
}

/* o: {title, draw(l), foot(l), puzzle, wide, noBack, onClose} */
function panel(o) {
  const box = h("div", { class: "panel " + (o.wide ? "wide" : ""), role: "dialog", "aria-modal": "true", "aria-label": o.title });
  const l = pushLayer(h("div", { class: "veil" }, box), { kind: o.puzzle ? "puzzle" : "panel", noEsc: o.noBack });
  l.msg = ""; l.bad = false;
  l.close = () => { popLayer(l); if (o.onClose) o.onClose(); };
  l.say = (m, bad) => { l.msg = m; l.bad = !!bad; if (m) SND.play(bad ? "bad" : "good", bad ? .25 : .16); l.draw(); };
  l.draw = () => {
    const act = document.activeElement, key = act && box.contains(act) ? act.dataset.k : null;
    const old = box.querySelector(".body"), top = old ? old.scrollTop : 0;
    box.replaceChildren(
      h("header", {}, h("h2", {}, o.title)),
      h("div", { class: "body" }, o.draw(l)),
      h("footer", {},
        h("p", { class: "msg" + (l.bad ? " bad" : ""), role: "status" }, l.msg),
        o.foot ? o.foot(l) : null,
        o.puzzle ? [btn(["Deník", h("kbd", {}, "J")], openJournal, { k: "_j", snd: false, cls: "push" }), btn(["Nápověda", h("kbd", {}, "H")], openHints, { k: "_h", snd: false })] : null,
        o.noBack ? null : btn("Zpět", l.close, { k: "_back", snd: "back", cls: o.puzzle ? "" : "push" })
      )
    );
    const body = box.querySelector(".body");
    if (!focusables(body).length && body.scrollHeight > body.clientHeight + 4) body.tabIndex = 0;
    body.scrollTop = top;
    if (key) { const f = box.querySelector(`[data-k="${CSS.escape(key)}"]:not(:disabled)`); if (f) f.focus({ preventScroll: true }); else focusIn(l); }
  };
  l.draw();
  focusIn(l);
  return l;
}

/* Rozhovor. Řádek: [mluvčí nebo null, text]. Historie se zapíše hned, aby se nic neztratilo. */
function say(lines, done) {
  for (const [w, t] of lines) S.log.push([w, t]);
  save();
  let i = 0;
  const el = h("div", { class: "veil talk", role: "dialog", "aria-modal": "true", "aria-label": "Rozhovor" });
  const l = pushLayer(el, { kind: "talk" });
  l.close = () => { SND.hush(); popLayer(l); if (done) done(); };
  const next = () => { if (++i < lines.length) show(); else l.close(); };
  function show() {
    const [w, t] = lines[i];
    el.replaceChildren(h("div", { class: "box" + (w ? "" : " nar") },
      w ? portrait(w) : null,
      h("div", { class: "txt", "aria-live": "polite" }, w ? h("h3", {}, w) : null, h("p", {}, w ? "„" + t + "“" : t)),
      btn("Další", next, { cls: "main" })));
    focusIn(l);
    SND.line(w, t);
  }
  show();
}

function withHero(name, why, cb) {
  if (S.hero === name) return cb();
  const l = panel({
    title: "Tady pomůže " + name,
    draw: () => h("div", { class: "look" }, portrait(name, 260), h("div", {}, h("p", {}, why))),
    foot: () => btn("Přepnout na " + ACC[name], () => { setHero(name); popLayer(l); cb(); }, { cls: "main" })
  });
  l.el.querySelector(".btn.main").focus();
}
function setHero(n) {
  if (!NAMES.includes(n)) return;
  S.hero = n; SND.hero(n); drawBars(); save();
}

let toastT = 0;
function toast(t) {
  const e = $("#toast");
  e.textContent = t; e.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove("on"), 4500);
}
function fade(mid, after, white) {
  const f = $("#fade");
  busy = true; stopWalk();
  f.classList.toggle("white", !!white); f.classList.add("on");
  setTimeout(() => {
    mid();
    setTimeout(() => { f.classList.remove("on"); busy = false; if (after) after(); }, 150);
  }, 400);
}

/* ---------- deník, nápověda, nabídka ---------- */
let jTab = "Cíl", jPair = [];
function openJournal() {
  if (layers.some(l => l.kind === "journal")) return;
  SND.ui("page");
  const clueCard = id => h("div", { class: "paper" }, h("small", {}, CLUES[id].t + " · " + CLUES[id].p), CLUES[id].x);
  const l = panel({
    title: "Deník", wide: true,
    draw: l => {
      jPair = jPair.filter(id => S.clues.includes(id));
      const tabs = h("div", { class: "tabs" }, ["Cíl", "Stopy", "Předměty", "Rozhovory"].map(t => btn(t, () => { jTab = t; l.draw(); }, { on: jTab === t, k: "tab" + t, snd: "page" })));
      let c;
      if (jTab === "Cíl") {
        const open = currentPuzzle();
        c = [h("p", {}, goal()),
          open && !layers.some(x => x.kind === "puzzle") ? btn("Otevřít rozpracovaný úkol", () => { l.close(); open(); }, { cls: "main" }) : null];
      } else if (jTab === "Stopy") {
        c = !S.clues.length ? h("p", { class: "dim" }, "Zatím žádné stopy. Prozkoumejte věci v místnosti.") : [
          h("p", { class: "dim" }, "Dvě stopy si můžete dát vedle sebe."),
          jPair.length ? h("div", { class: "two" }, jPair.map(clueCard)) : null,
          S.clues.map(id => h("div", { class: "clue" }, h("div", {}, h("b", {}, CLUES[id].t), h("p", { class: "dim" }, CLUES[id].p), h("p", {}, CLUES[id].x)),
            btn("Vedle sebe", () => {
              jPair = jPair.includes(id) ? jPair.filter(x => x !== id) : [...jPair, id].slice(-2);
              l.draw();
            }, { on: jPair.includes(id), k: "p" + id, aria: "Dát vedle sebe: " + CLUES[id].t })))];
      } else if (jTab === "Předměty") {
        c = !S.items.length ? h("p", { class: "dim" }, "Zatím nic nenesete. Předměty jsou společné a nejdou ztratit.") :
          S.items.map(id => h("div", { class: "clue" }, h("div", {}, h("b", {}, ITEMS[id].t), h("p", {}, ITEMS[id].x))));
      } else {
        c = S.log.length ? S.log.slice().reverse().map(([w, t]) => h("p", {}, w ? [h("b", {}, w + ": "), "„" + t + "“"] : h("i", {}, t))) : h("p", { class: "dim" }, "Zatím bylo ticho.");
      }
      return [tabs, h("div", {}, c)];
    }
  });
  l.kind = "journal";
}
function openHints() {
  if (layers.some(l => l.kind === "hints")) return;
  SND.ui("hint");
  const st = stage(), H3 = HINTS[st];
  let ask = false;
  const l = panel({
    title: "Nápověda",
    draw: () => {
      const n = S.hints[st] || 0, miss = missingClues();
      return [
        h("p", {}, goal()),
        miss.length ? h("p", { class: "msg" }, "Ještě neprozkoumáno: " + miss.join(", ") + ".") : null,
        H3.slice(0, n).map((t, i) => h("div", { class: "paper" }, h("small", {}, i === 2 ? "Postup" : "Nápověda " + (i + 1)), t)),
        ask ? h("p", {}, "Další krok prozradí celé řešení úkolu. Opravdu ho chcete vidět?") : null
      ];
    },
    foot: l => {
      const n = S.hints[st] || 0;
      const more = () => { S.hints[st] = n + 1; ask = false; save(); l.draw(); };
      if (n >= H3.length) return null;
      if (n < 2) return btn(n ? "Konkrétnější nápověda" : "Ukázat nápovědu", more, { cls: "main", k: "more" });
      return ask ? btn("Ano, ukázat postup", more, { cls: "main", k: "yes" }) : btn("Ukázat postup", () => { ask = true; l.draw(); }, { cls: "main", k: "more" });
    }
  });
  l.kind = "hints";
}
function confirmRestart() {
  panel({
    title: "Začít znovu?",
    draw: () => h("p", {}, "Celý postup, stopy i nápovědy se vymažou. Nastavení písma zůstane."),
    foot: () => btn("Ano, začít znovu", () => { closeAll(); newGame(); }, {})
  }).el.querySelector("[data-k=_back]").focus();
}
function applySettings() {
  document.documentElement.classList.toggle("big", S.settings.big);
  $("#game").classList.toggle("marks", S.settings.marks);
  resize();
}
/* Starší uložené hry tyhle volby nemají, chybějící hodnota znamená zapnuto. */
function toggleSound(k) {
  S.settings[k] = S.settings[k] === false;
  if (k === "voice" && !S.settings.voice) SND.hush();
  if (k === "sound" && S.settings.sound) SND.ui("on", .15);
  save();
}
function settingsButtons(l) {
  return [
    btn("Zvuky", () => { toggleSound("sound"); l.draw(); }, { on: S.settings.sound !== false }),
    btn("Hlasy", () => { toggleSound("voice"); l.draw(); }, { on: S.settings.voice !== false }),
    btn("Velké písmo", () => { S.settings.big = !S.settings.big; applySettings(); save(); l.draw(); }, { on: S.settings.big }),
    btn("Zvýraznit předměty", () => { S.settings.marks = !S.settings.marks; applySettings(); save(); l.draw(); }, { on: S.settings.marks }),
    document.documentElement.requestFullscreen ? btn("Celá obrazovka", () => {
      if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => toast("Celou obrazovku prohlížeč nepovolil."));
    }) : null
  ];
}
function openMenu() {
  panel({
    title: "Nabídka",
    draw: l => h("div", { class: "col" }, btn("Pokračovat ve hře", l.close, { cls: "main" }), settingsButtons(l), btn("Ovládání", openControls), btn("Začít znovu", confirmRestart),
      storageOk ? null : h("p", { class: "msg" }, "Prohlížeč nedovolil ukládání. Po zavření okna se postup ztratí."))
  });
}
function openControls() {
  const r = (a, m, k) => h("tr", {}, h("td", {}, a), h("td", {}, m), h("td", {}, k));
  panel({
    title: "Ovládání", wide: true,
    draw: () => h("table", {}, h("tr", {}, h("th", {}, "Akce"), h("th", {}, "Myš"), h("th", {}, "Klávesnice")),
      r("Chůze", "Klik na podlahu", "Šipky nebo W A S D"),
      r("Prozkoumat", "Klik na věc", "E poblíž věci, nebo Tab a Enter"),
      r("Změna postavy", "Jméno dole", "1 až 5"),
      r("Teddy", "Očichat", "T"),
      r("Deník a nápověda", "Tlačítka nahoře", "J a H"),
      r("Zpět, nabídka", "Zpět, Nabídka", "Esc"))
  });
}
