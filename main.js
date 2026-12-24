"use strict";
/* Spuštění, lišty, vstupy a hlavní smyčka. */
function drawBars() {
  $("#goal").replaceChildren(h("b", {}, "Cíl"), S.flags.intro ? goal() : "Štědrý večer v horské chatě.");
  const act = document.activeElement, key = act && act.closest("#cast,#tools") ? act.dataset.k : null;
  const kb = (t, k) => [t, h("kbd", {}, k)];
  $("#tools").replaceChildren(
    btn(kb(stage() === "6" && !S.flags.bed ? "Zavolat Teddyho" : "Očichat", "T"), sniff, { k: "sniff" }),
    btn(kb("Deník", "J"), openJournal, { k: "journal", snd: false }),
    btn(kb("Nápověda", "H"), openHints, { k: "hints", snd: false }),
    btn(kb("Nabídka", "Esc"), openMenu, { k: "menu" }));
  $("#cast").replaceChildren(...NAMES.map((n, i) => {
    const b = btn([portrait(n, 112), n, h("kbd", {}, String(i + 1))], () => setHero(n), { on: S.hero === n, k: "h" + n, snd: false, aria: n + (S.hero === n ? ", právě hraje" : "") });
    return b;
  }));
  if (key) { const f = $(`#game [data-k="${CSS.escape(key)}"]`); if (f) f.focus(); }
}
function interact(id) {
  if (busy || layers.length) return;
  SND.thing(id, (target(id).hit[0] + target(id).hit[2]) / 2);
  walkTo(target(id).approach, () => { if (!busy && !layers.length) ACT[S.scene][id](); });
}
function buildSpots() {
  $("#spots").replaceChildren(...layout().targets.map(t =>
    h("button", { type: "button", "data-id": t.id, "aria-label": t.label, on: { click: () => interact(t.id) } }, h("span", {}, t.label))));
  placeSpots();
}
function placeSpots() {
  const { k, ox, oy } = view;
  for (const b of $("#spots").children) {
    const t = target(b.dataset.id); if (!t) continue;
    const [x1, y1, x2, y2] = t.hit;
    Object.assign(b.style, { left: ox + x1 * k + "px", top: oy + y1 * k + "px", width: (x2 - x1) * k + "px", height: (y2 - y1) * k + "px" });
  }
}
const distTo = t => Math.hypot(t.approach[0] - S.pos[0], t.approach[1] - S.pos[1]);
function enterScene() { buildSpots(); drawBars(); save(); }

function useNear() {
  const all = layout().targets.slice().sort((a, b) => distTo(a) - distTo(b)), near = all.filter(t => distTo(t) <= 32);
  if (near.length > 1) {
    return panel({
      title: "Co prozkoumat?",
      draw: l => h("div", { class: "col" }, near.map(t => btn(t.label, () => { popLayer(l); interact(t.id); })))
    });
  }
  const t = near[0] || (distTo(all[0]) < 170 ? all[0] : null);
  if (t) return interact(t.id);
  SND.ui("floor"); toast("Tady nic není. Přejděte blíž k nějaké věci.");
}

canvas.addEventListener("click", e => {
  if (busy || layers.length) return;
  const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left - view.ox) / view.k, y = (e.clientY - r.top - view.oy) / view.k;
  if (x >= 0 && y >= 0 && x <= W && y <= H) { SND.ui("floor"); walkTo([x, y]); }
});
/* e.code místo e.key, aby číslice fungovaly i na české klávesnici. */
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const l = topLayer();
  if (e.key === "Tab" && l) {
    const f = focusables(l.el); if (!f.length) return;
    const i = f.indexOf(document.activeElement), n = e.shiftKey ? (i <= 0 ? f.length - 1 : i - 1) : (i + 1) % f.length;
    e.preventDefault(); f[n].focus(); f[n].scrollIntoView({ block: "nearest" });
    return;
  }
  if (e.key === "Escape") {
    e.preventDefault();
    if (e.repeat || busy || !playing) return;
    if (l) { if (!l.noEsc) { SND.ui("back"); l.close(); } } else { SND.ui("press"); openMenu(); }
    return;
  }
  if (e.repeat && !KEYDIR[e.code]) { if (e.key === "Enter" || e.key === " ") e.preventDefault(); return; }
  if (l) {
    if (l.kind === "puzzle") { if (e.code === "KeyJ") openJournal(); if (e.code === "KeyH") openHints(); }
    return;
  }
  if (!playing || busy) return;
  if (KEYDIR[e.code]) { keys.add(e.code); e.preventDefault(); return; }
  if (/^(Digit|Numpad)[1-5]$/.test(e.code)) return setHero(NAMES[+e.code.slice(-1) - 1]);
  const f = { KeyT: sniff, KeyJ: openJournal, KeyH: openHints, KeyE: useNear }[e.code];
  if (f) { e.preventDefault(); if (f === sniff) SND.ui("press"); f(); }
});
document.addEventListener("keyup", e => { if (keys.delete(e.code)) save(); });
window.addEventListener("blur", () => keys.clear());
window.addEventListener("pagehide", save);
window.addEventListener("resize", resize);
new ResizeObserver(resize).observe($("#stage"));

let last = 0;
function loop(ms) {
  const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms;
  update(dt, busy || layers.length > 0);
  CINE.frame(ms / 1000);
  SND.frame(ms / 1000);
  for (const b of $("#spots").children) { const t = target(b.dataset.id); b.classList.toggle("near", !!t && !layers.length && distTo(t) <= 32); }
  render(ms / 1000);
  requestAnimationFrame(loop);
}

function begin() {
  playing = true;
  $("#game").hidden = false;
  closeAll();
  resetTrail();
  if (dogPost()) S.dog = [...dogPost()];
  applySettings();
  enterScene();
  $("#stage").focus();
}
function newGame() {
  CINE.play(() => {
    S = freshState(S.settings);
    dog.dir = "predek-vlevo"; jPair = []; jTab = "Cíl";
    begin();
  });
}
function title() {
  const old = loadSave();
  if (old) S.settings = old.settings;
  const keep = () => { if (old) old.settings = S.settings; };
  document.documentElement.classList.toggle("big", S.settings.big);
  const go = () => { S = old; begin(); if (!S.flags.intro) intro(); else if (S.flags.finished) ending(); };
  const el = h("div", { class: "veil title", style: `background-image:linear-gradient(90deg,#0b0706e0,#0b070640 70%),url("${DATA.scenes.zaprazi.path}")` },
    h("h1", {}, "Vánoce na druhé straně"),
    h("p", {}, "Vánoční záhada pro pět lidí u jedné obrazovky. Jeden ovládá, všichni se radí. Nikam nespěcháte."),
    storageOk ? null : h("p", {}, "Prohlížeč nedovolil ukládání. Po zavření okna se postup ztratí."),
    h("div", { class: "row" },
      old ? btn("Pokračovat", go, { cls: "main" }) : null,
      btn("Nová hra", () => old ? confirmRestart() : newGame(), { cls: old ? "" : "main" }),
      btn("Ovládání", openControls),
      btn("Velké písmo", e => {
        S.settings.big = !S.settings.big; if (old) old.settings.big = S.settings.big;
        document.documentElement.classList.toggle("big", S.settings.big); e.currentTarget.setAttribute("aria-pressed", S.settings.big);
      }, { on: S.settings.big }),
      btn("Zvuky", e => { toggleSound("sound"); keep(); e.currentTarget.setAttribute("aria-pressed", S.settings.sound !== false); }, { on: S.settings.sound !== false }),
      btn("Hlasy", e => { toggleSound("voice"); keep(); e.currentTarget.setAttribute("aria-pressed", S.settings.voice !== false); }, { on: S.settings.voice !== false })));
  const l = pushLayer(el, { kind: "title", noEsc: true });
  focusIn(l);
}

const wait = h("div", { class: "veil" }, h("p", {}, "Připravuji chatu…"));
$("#layers").append(wait);
loadImages(() => {
  wait.remove();
  if (missing.length) {
    $("#layers").append(h("div", { class: "veil" }, h("div", { class: "panel" }, h("div", { class: "body" }, h("h2", {}, "Chybí obrázky"),
      h("p", {}, "Zkontrolujte, že je vedle souboru index.html celá složka assets. Nepodařilo se načíst:"), missing.map(m => h("p", { class: "dim" }, m))))));
    return;
  }
  title();
  requestAnimationFrame(loop);
});
