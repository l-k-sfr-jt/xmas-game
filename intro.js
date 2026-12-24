"use strict";
/* Filmový úvod před novou hrou. Kreslí ho sám herní svět, jen s pohyblivou kamerou.
   Hlas: stačí doplnit do voices.js mluvčího "Vypravěč" s větami níže, titulky se pak řídí nahrávkou. */
const CINE = (() => {
  const calm = matchMedia("(prefers-reduced-motion:reduce)");
  const k = t => h("kbd", {}, t);
  const FAMILY = [["Kuky", "predek-vpravo", 700, 432], ["Bábinka", "predek-vlevo", 985, 452], ["Mařeček", "predek-vpravo", 600, 590], ["Lednička", "predek-vlevo", 1075, 610], ["Dobby", "predek-vpravo", 846, 418]];
  const dark = on => { S.flags.intro = on; };
  const at = (pos, dogAt, dir, dogDir) => { S.pos = pos; S.dog = dogAt; S.dir = dir; dog.dir = dogDir; };
  /* cam: [střed x, střed y, přiblížení] od a do. */
  const STEPS = [
    { scene: "zaprazi", cam: [[1130, 330, 1.35], [700, 330, 1.4]], text: "Je Štědrý večer." },
    { scene: "interier", cam: [[840, 470, 1.22], [840, 500, 1.42]], text: "Celá rodina se sešla na horské chatě.", family: true },
    { scene: "interier", cam: [[1010, 250, 1.75], [980, 235, 1.95]], text: "Jenže za chvíli vypadne proud…" },
    { keep: true, text: "…a něco se změní.", set: () => SND.play("dark", .5), tick: t => dark(calm.matches || t < .12 || t > .3) },
    { scene: "interier", cam: [[470, 390, 2.1], [620, 440, 1.6]], text: "Vaším úkolem je zjistit, co se stalo, a zachránit Vánoce.", set: () => dark(true) },
    { scene: "interier", cam: [[1010, 470, 1.6], [960, 390, 1.75]], text: "Prozkoumávejte okolí, hledejte stopy a společně řešte záhady.",
      hint: () => ["Klikněte na podlahu a postava tam dojde. Kliknutím na věc ji prozkoumáte."], hero: true,
      set: () => { dark(true); at([1130, 640], [1190, 665], "zada-vlevo", "zada-vlevo"); },
      tick: t => {
        const u = Math.max(0, Math.min(1, (t - .8) / 1.35)), v = Math.max(0, Math.min(1, (t - 1) / 1.35));
        S.pos = [1130 - 165 * u, 640 - 255 * u]; S.dog = [1190 - 150 * v, 665 - 245 * v];
        hero.moving = u > 0 && u < 1; dog.moving = v > 0 && v < 1;
      } },
    { scene: "interier", cam: [[1010, 520, 1.7], [1010, 520, 1.8]], text: "Každý z vás má jedinečnou schopnost. Když potřebujete pomoc někoho jiného, přepněte na jeho postavu.",
      hint: () => ["Klikněte dole na jméno, nebo stiskněte ", k("1"), " až ", k("5"), ". Hra sama nabídne, kdo se hodí."], hero: true, bar: true, fy: .31,
      set: () => { dark(true); at([1040, 610], [1110, 640], "predek-vlevo", "predek-vlevo"); },
      tick: t => { const n = NAMES[Math.floor(Math.max(0, t - .6) / 1.5) % 5]; if (n !== S.hero) { S.hero = n; mark(); SND.play("click", .1); } } },
    { scene: "interier", cam: [[1080, 560, 2.3], [1080, 575, 2.6]], text: "A nezapomeňte na Teddyho.",
      hint: () => ["Tlačítkem Očichat, nebo klávesou ", k("T"), " zapojíte jeho čenich."], hero: true,
      set: () => { S.hero = "Dobby"; dark(true); at([1010, 600], [1090, 640], "predek-vpravo", "predek-vlevo"); SND.play("bark", .16, { delay: .5 }); } },
    { scene: "zaprazi", cam: [[560, 300, 1.45], [760, 400, 1.12]], text: "Jste připraveni? Dobrodružství právě začíná.",
      hint: () => ["Nevíte si rady? Kdykoli pomůže Nápověda, klávesa ", k("H"), "."], end: true }
  ];

  let on = false, step, i, clock, camT, camLen, cutting, el, sub, tip, bar, veil, tools, layer, done;
  const need = s => s.end ? 1e9 : Math.max(2.8, 1.1 + s.text.length / 15 + (s.hint ? 1.2 + tip.textContent.length / 17 : 0));
  function mark() { for (const b of bar.children) b.setAttribute("aria-pressed", b.dataset.n === S.hero); }

  function enter() {
    step = STEPS[i]; clock = 0;
    if (!step.keep) {
      S.scene = step.scene; dark(false); hero.moving = dog.moving = false;
      if (!step.hero) at([-900, -900], [-900, -900], "predek-vlevo", "predek-vlevo");
    }
    if (step.set) step.set();
    sub.textContent = step.text;
    tip.replaceChildren(...(step.hint ? step.hint() : []));
    tip.hidden = !step.hint; bar.hidden = !step.bar; mark();
    if (!step.keep) { camT = 0; camLen = need(step) + (STEPS[i + 1] && STEPS[i + 1].keep ? 3 : 0); if (step.end) camLen = 9; }
    SND.line("Vypravěč", step.text);
    if (step.end) {
      tools.replaceChildren();
      const b = btn("Začít dobrodružství", finish, { cls: "main start" });
      el.querySelector(".cinetext").append(b); el.classList.add("last"); b.focus();
    }
  }
  function next() {
    if (!on || busy || cutting || step.end) return;
    i++;
    if (STEPS[i].keep || calm.matches) return enter();
    cutting = true; veil.classList.add("on"); SND.hush();
    setTimeout(() => { if (!on || busy) return; enter(); veil.classList.remove("on"); cutting = false; }, 420);
  }
  function finish() {
    if (!on || busy) return;
    SND.hush();
    fade(() => {
      on = false; document.removeEventListener("keydown", key, true);
      hero.moving = dog.moving = false;
      $("#stage").prepend(canvas);
      popLayer(layer); done();
    }, intro);
  }
  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finish(); }
    if (e.key === "ArrowRight") { e.preventDefault(); next(); }
  }

  function play(cb) {
    closeAll();
    playing = false; done = cb; S = freshState(S.settings); i = 0; cutting = false;
    dog.path = null; dog.then = null; dog.trail = [];
    sub = h("p", { class: "sub", "aria-live": "polite" }); tip = h("p", { class: "tip" });
    bar = h("div", { class: "cinecast", "aria-hidden": "true" }, NAMES.map((n, j) => h("span", { class: "btn", "data-n": n }, portrait(n, 112), n, k(String(j + 1)))));
    veil = h("div", { class: "cut on" });
    tools = h("div", { class: "cinetools" }, btn(["Další", k("→")], next), btn(["Přeskočit úvod", k("Esc")], finish));
    el = h("div", { class: "cine", role: "dialog", "aria-modal": "true", "aria-label": "Úvod" }, canvas, h("div", { class: "shade" }), veil,
      h("div", { class: "cinetext" }, h("h1", {}, "Vánoce na druhé straně"), bar, sub, tip), tools);
    on = true;
    layer = pushLayer(el, { kind: "cine", noEsc: true });
    document.addEventListener("keydown", key, true);
    enter(); focusIn(layer);
    requestAnimationFrame(() => requestAnimationFrame(() => veil.classList.remove("on")));
  }

  /* Volá hlavní smyčka před vykreslením. */
  let prev = 0;
  function frame(t) {
    const dt = Math.min(.1, Math.max(0, t - prev)); prev = t;
    if (!on) return;
    clock += dt; camT += dt;
    if (step.tick) step.tick(clock);
    const r = window.devicePixelRatio || 1, vw = innerWidth, vh = innerHeight, cw = Math.round(vw * r), ch = Math.round(vh * r);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    let j = i; while (STEPS[j].keep) j--;
    const [a, b] = STEPS[j].cam, u = calm.matches ? 1 : Math.min(1, camT / camLen), e = u * u * (3 - 2 * u);
    const c = a.map((v, n) => v + (b[n] - v) * e), z = Math.max(vw / W, vh / H) * c[2];
    const lim = (v, size, full) => Math.max(size - full, Math.min(0, v));
    view.k = z; view.r = r;
    view.ox = lim(vw / 2 - c[0] * z, vw, W * z); view.oy = lim(vh * (STEPS[j].fy || .46) - c[1] * z, vh, H * z);
    if (!cutting && clock > need(step) && !SND._.state.cur) next();
  }
  function cast() {
    if (!on) return null;
    const s = STEPS[i];
    if (s.family) return FAMILY.map(([n, d, x, y], o) => ({ p: [x, y], n, d, b: 0, w: 44, o: o * 1.3, ring: false })).concat({ p: [535, 655], n: "Teddy", d: "predek-vpravo", b: 0, w: 30, o: 4 });
    return null;
  }
  return { play, frame, cast, get on() { return on; }, _: { STEPS, get i() { return i; } } };
})();
