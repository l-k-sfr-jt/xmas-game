"use strict";
/* Zvuky a hlasy. Efekty se počítají přímo v prohlížeči, hra tak zůstává offline.
   Hlasy jsou soubory v assets/Hlasy. Pouští se přes <audio>, aby fungovaly i z file://. */
const SND = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ac = null, master, fxBus, ambBus, fire, firePan, wind, tickAt = 0;
  const buf = {};
  const soundOn = () => S.settings.sound !== false, voiceOn = () => S.settings.voice !== false;
  const R = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;

  /* ---------- výpočet vzorků ---------- */
  function bake(dur, peak, fn, seam) {
    const sr = ac.sampleRate, n = Math.floor(dur * sr), extra = seam ? Math.floor(seam * sr) : 0, raw = new Float32Array(n + extra);
    fn(raw, sr);
    /* Smyčka: konec se prolne do začátku, aby nebyl slyšet šev. */
    for (let i = 0; i < extra; i++) { const u = i / extra; raw[i] = raw[i] * Math.sqrt(u) + raw[n + i] * Math.sqrt(1 - u); }
    let m = 1e-9;
    for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(raw[i]));
    const b = ac.createBuffer(1, n, sr), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = raw[i] / m * peak;
    return b;
  }
  /* Jednoduchý rezonátor buzený šumem. */
  function burst(d, sr, at, len, freq, q, amp, attack) {
    const i0 = Math.floor(at * sr), n = Math.floor(len * sr * 5), w = TAU * freq / sr, r = Math.exp(-w / (2 * q)), a1 = 2 * r * Math.cos(w), a2 = -r * r, g = 1 - r;
    let y1 = 0, y2 = 0;
    for (let i = 0; i < n && i0 + i < d.length; i++) {
      const t = i / sr, e = Math.exp(-t / len) * (attack ? Math.min(1, t / attack) : 1);
      const y = (Math.random() * 2 - 1) * e * g + a1 * y1 + a2 * y2;
      y2 = y1; y1 = y; d[i0 + i] += y * amp;
    }
  }
  function tone(d, sr, at, f0, f1, decay, amp, attack) {
    const i0 = Math.floor(at * sr), n = Math.floor(decay * sr * 6); let ph = 0;
    for (let i = 0; i < n && i0 + i < d.length; i++) {
      const t = i / sr; ph += TAU * (f1 + (f0 - f1) * Math.exp(-t / (decay * .5))) / sr;
      d[i0 + i] += Math.sin(ph) * Math.exp(-t / decay) * Math.min(1, t / (attack || .002)) * amp;
    }
  }
  const knock = (d, sr, at, long, f) => {
    burst(d, sr, at, .004, f * 5, 1.2, 1.2);
    tone(d, sr, at, f * 1.25, f, long ? .2 : .035, 1);
    tone(d, sr, at, f * 2.4, f * 2.3, long ? .13 : .02, .35);
  };

  const MAKE = {
    fire: () => bake(16, .8, (d, sr) => {
      let b = 0, l = 0, h = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr, w = Math.random() * 2 - 1;
        b = b * .996 + w * .06; l += (b - l) * .03; h += (w - h) * .25;
        d[i] = l * (.42 + .12 * Math.sin(t * 2.3) + .1 * Math.sin(t * 5.1 + 1)) + (w - h) * .008;
      }
      const len = d.length / sr;
      for (let t = 0; t < len; t += -Math.log(1 - Math.random()) / 13) burst(d, sr, t, R(.0008, .004), R(1400, 6500), R(1, 3), R(.15, .9) ** 2 * 1.6);
      for (let t = R(.2, 1); t < len; t += R(.7, 2.2)) {
        burst(d, sr, t, R(.006, .014), R(500, 1500), 1.4, R(1, 2.2));
        for (let k = 0, m = 2 + Math.random() * 6; k < m; k++) burst(d, sr, t + R(.01, .16), .002, R(2000, 6000), 2, R(.3, 1));
      }
    }, 1),
    noise: () => bake(6, 1, d => { let b = 0; for (let i = 0; i < d.length; i++) { b = b * .97 + (Math.random() * 2 - 1) * .2; d[i] = b; } }, .5),
    wood: () => bake(.4, .8, (d, sr) => {
      const f = R(78, 98);
      tone(d, sr, 0, f * 1.6, f, .035, 1); burst(d, sr, 0, .012, R(260, 380), 2, 1.6);
      burst(d, sr, .002, .004, R(1500, 2300), 1.5, .5); burst(d, sr, R(.05, .07), .009, R(320, 460), 2, .7);
    }),
    snow: () => bake(.45, .8, (d, sr) => {
      for (let k = 0; k < 34; k++) { const u = Math.random(); burst(d, sr, u * .19, R(.002, .007), R(900, 3800), R(1, 2.5), Math.sin(Math.PI * Math.min(1, u + .12)) * R(.3, 1)); }
      burst(d, sr, 0, .045, 240, 1, .9, .01);
    }),
    paw: () => bake(.12, .8, (d, sr) => { burst(d, sr, 0, .006, R(500, 800), 1.5, 1); burst(d, sr, .004, .002, R(3000, 4200), 2, .5); }),
    tick: () => bake(.15, .8, (d, sr) => { burst(d, sr, 0, .002, 2600, 5, 1); tone(d, sr, 0, 900, 800, .012, .4); }),
    click: () => bake(.08, .8, (d, sr) => { burst(d, sr, 0, .003, 900, 2, 1); tone(d, sr, 0, 420, 300, .012, .5); }),
    paper: () => bake(.6, .8, (d, sr) => { for (let k = 0; k < 26; k++) burst(d, sr, R(0, .4), R(.004, .02), R(2200, 6500), 1, R(.2, 1), .003); }),
    good: () => bake(2.4, .8, (d, sr) => [659, 784, 1047, 1319].forEach((f, i) => { tone(d, sr, i * .11, f, f, .35, .6, .004); tone(d, sr, i * .11, f * 3, f * 3, .1, .1); })),
    bad: () => bake(.6, .8, (d, sr) => { tone(d, sr, 0, 190, 165, .08, 1, .005); tone(d, sr, .15, 150, 128, .11, 1, .005); }),
    shutter: () => bake(.7, .8, (d, sr) => {
      burst(d, sr, 0, .004, 2400, 1.5, 1.4); tone(d, sr, 0, 340, 210, .015, .7); burst(d, sr, .07, .006, 1500, 1.5, 1.2);
      for (let t = .12; t < .42; t += .012) burst(d, sr, t, .003, 1900 + t * 900, 4, .3);
    }),
    dark: () => bake(1.8, .8, (d, sr) => { tone(d, sr, 0, 210, 34, .42, 1, .004); burst(d, sr, 0, .01, 900, 1, 1.5); tone(d, sr, 0, 100, 48, .5, .4); }),
    smash: () => bake(1.2, .8, (d, sr) => {
      burst(d, sr, 0, .012, 700, 1, 2.2);
      for (let k = 0; k < 20; k++) { const f = R(1700, 6200), t = Math.random() ** 2 * .5; tone(d, sr, t, f, f, R(.012, .05), R(.1, .45)); }
    }),
    bell: () => bake(3, .8, (d, sr) => [[1, 1, .6], [2.01, .5, .42], [2.76, .4, .3], [5.4, .22, .12]].forEach(([m, a, z]) => { tone(d, sr, 0, 1480 * m, 1480 * m, z, a); tone(d, sr, .16, 1480 * m, 1480 * m, z, a * .55); })),
    magic: () => bake(3.4, .8, (d, sr) => { for (let k = 0; k < 26; k++) { const f = [523, 659, 784, 988, 1175, 1568][k % 6] * (k > 12 ? 2 : 1); tone(d, sr, k * .075 + R(0, .03), f, f * 1.004, .45, .3, .05); } }),
    door: () => bake(1.7, .8, (d, sr) => {
      burst(d, sr, 0, .006, 1400, 3, 1.2); tone(d, sr, .05, 300, 240, .02, .6);
      let ph = 0; for (let i = 0; i < .75 * sr; i++) { const t = i / sr, f = 250 + 130 * Math.sin(t * 4) + 25 * Math.sin(t * 31); ph += f / sr; d[Math.floor(.2 * sr) + i] += ((ph % 1) * 2 - 1) * .13 * Math.sin(Math.PI * t / .75) * (.6 + .4 * Math.sin(t * 60)); }
      tone(d, sr, 1.1, 120, 62, .08, 1.3); burst(d, sr, 1.1, .02, 400, 1, 1.6);
    }),
    latch: () => bake(.6, .8, (d, sr) => { burst(d, sr, 0, .004, 1800, 3, 1); burst(d, sr, .13, .006, 1100, 3, 1.3); tone(d, sr, .13, 420, 300, .03, .7); }),
    drawer: () => bake(1, .8, (d, sr) => { burst(d, sr, 0, .004, 1800, 3, 1.4); burst(d, sr, .2, .14, 480, 1.2, 1.4, .1); tone(d, sr, .72, 170, 110, .04, 1.2); burst(d, sr, .72, .01, 700, 1, 1.2); }),
    tin: () => bake(1.6, .8, (d, sr) => { burst(d, sr, 0, .01, 900, 1, 1.4); [410, 733, 1190, 1710, 2630].forEach((f, i) => tone(d, sr, 0, f, f, .3 / (i * .6 + 1), .5)); }),
    sniff: () => bake(1.3, .8, (d, sr) => [0, .2, .4, .75, .95].forEach(t => burst(d, sr, t, .035, R(1500, 2300), .9, 1, .03))),
    dig: () => bake(1.4, .8, (d, sr) => { for (let s = 0; s < 6; s++) for (let k = 0; k < 14; k++) burst(d, sr, s * .2 + R(0, .11), R(.003, .01), R(800, 3200), 1.4, R(.3, 1)); }),
    bark: () => bake(.8, .8, (d, sr) => [0, .3].forEach(at => {
      let ph = 0; const n = Math.floor(.17 * sr), f1 = TAU * 900 / sr, r = .985; let y1 = 0, y2 = 0;
      for (let i = 0; i < n; i++) {
        const u = i / n, f = 270 + 230 * Math.sin(Math.PI * Math.min(1, u * 1.3)); ph += f / sr;
        const x = ((ph % 1) * 2 - 1 + (Math.random() - .5) * .9) * Math.sin(Math.PI * u) ** .6, y = x * .1 + 2 * r * Math.cos(f1) * y1 - r * r * y2;
        y2 = y1; y1 = y; d[Math.floor(at * sr) + i] += y + x * .25;
      }
    }))
  };
  /* Zvuky věcí, na které se dá kliknout. */
  const ring = (d, sr, at, fs, decay, amp) => fs.forEach((f, i) => tone(d, sr, at, f, f, decay / (i * .7 + 1), amp / (i * .6 + 1), .001));
  const creak = (d, sr, at, len, f0, f1, amp) => {
    let ph = 0; const n = Math.floor(len * sr), i0 = Math.floor(at * sr), w = R(24, 34);
    for (let i = 0; i < n && i0 + i < d.length; i++) {
      const u = i / n, f = f0 + (f1 - f0) * u + 14 * Math.sin(u * w); ph += f / sr;
      d[i0 + i] += ((ph % 1) * 2 - 1) * amp * Math.sin(Math.PI * u) * (.55 + .45 * Math.sin(u * w * 3));
    }
  };
  Object.assign(MAKE, {
    floor: () => bake(.12, .8, (d, sr) => { tone(d, sr, 0, 300, 210, .014, 1); burst(d, sr, 0, .003, 700, 1.5, .5); }),
    glass: () => bake(.7, .8, (d, sr) => [0, .15].forEach((at, i) => { burst(d, sr, at, .002, 3200, 1.5, .6); ring(d, sr, at, [1320, 2510, 4180], .07, i ? .7 : 1); tone(d, sr, at, 260, 210, .02, .6); })),
    cup: () => bake(1.1, .8, (d, sr) => { ring(d, sr, 0, [2140, 3370, 5260], .16, 1); ring(d, sr, .11, [1880, 3010, 4700], .13, .6); tone(d, sr, .2, 200, 140, .025, .8); }),
    gong: () => bake(2.6, .8, (d, sr) => { [0, .2].forEach(at => { burst(d, sr, at, .002, 2600, 5, .8); tone(d, sr, at, 900, 800, .012, .3); }); ring(d, sr, .42, [392, 588, 790, 1180], .55, .8); }),
    ember: () => bake(1.1, .8, (d, sr) => {
      burst(d, sr, 0, .16, 260, .8, 1.3, .05);
      for (let k = 0; k < 16; k++) burst(d, sr, R(0, .7) * R(.3, 1), R(.001, .005), R(1300, 5600), R(1, 3), R(.4, 1.3));
      burst(d, sr, .03, .011, 800, 1.4, 2);
    }),
    jingle: () => bake(1.6, .8, (d, sr) => { for (let k = 0; k < 13; k++) { const f = R(2300, 4700); ring(d, sr, k * .055 + R(0, .03), [f, f * 1.52], R(.08, .22), R(.3, .8)); } }),
    rattle: () => bake(.7, .8, (d, sr) => [0, .09, .2].forEach((at, i) => { tone(d, sr, at, 190, 130, .03, 1 - i * .2); burst(d, sr, at, .008, 620, 1.4, 1); burst(d, sr, at + .02, .004, 2500, 4, .7); })),
    handle: () => bake(.9, .8, (d, sr) => { burst(d, sr, 0, .004, 1900, 4, 1); creak(d, sr, .02, .13, 520, 640, .16); [.2, .31].forEach(at => { tone(d, sr, at, 130, 92, .04, 1); burst(d, sr, at, .008, 1200, 2.5, .9); }); }),
    cloth: () => bake(.7, .8, (d, sr) => { burst(d, sr, 0, .09, 900, .7, 1, .04); burst(d, sr, .16, .11, 1300, .7, .8, .05); burst(d, sr, .05, .05, 260, 1, .7, .02); }),
    drip: () => bake(2, .8, (d, sr) => [[0, 1], [.24, .38], [.48, .17], [.72, .07]].forEach(([at, a]) => { tone(d, sr, at, 520, 1150, .05, a, .004); tone(d, sr, at + .07, 760, 1500, .03, a * .45, .003); })),
    bench: () => bake(.8, .8, (d, sr) => { creak(d, sr, 0, .42, 150, 235, .5); tone(d, sr, .4, 150, 100, .03, .9); burst(d, sr, .4, .008, 420, 1.5, .7); }),
    sign: () => bake(1, .8, (d, sr) => { creak(d, sr, 0, .32, 330, 450, .32); creak(d, sr, .38, .3, 420, 310, .24); burst(d, sr, 0, .2, 600, .6, .5, .12); }),
    hint: () => bake(1.2, .8, (d, sr) => { tone(d, sr, 0, 784, 784, .16, .7, .005); tone(d, sr, .12, 1175, 1175, .24, .8, .005); }),
    hero: () => bake(.7, .8, (d, sr) => { [0, .075].forEach((at, i) => { const f = i ? 660 : 494; tone(d, sr, at, f, f, .09, .9, .004); tone(d, sr, at, f * 2, f * 2, .04, .25, .003); }); })
  });
  const VARIANTS = { wood: 5, snow: 6, paw: 4 };
  function get(name) {
    if (!buf[name]) buf[name] = Array.from({ length: VARIANTS[name] || 1 }, () => MAKE[name]());
    return buf[name][Math.floor(Math.random() * buf[name].length)];
  }

  /* ---------- přehrávání ---------- */
  const running = () => ac && ac.state === "running" && soundOn();
  function start(b, vol, o = {}) {
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = b; s.playbackRate.value = o.rate || 1; g.gain.value = vol;
    s.connect(g);
    let end = g;
    if (o.pan != null && ac.createStereoPanner) { end = ac.createStereoPanner(); end.pan.value = Math.max(-1, Math.min(1, o.pan)); g.connect(end); }
    end.connect(o.bus || fxBus);
    s.loop = !!o.loop; s.start(ac.currentTime + (o.delay || 0));
    return { s, g, pan: end };
  }
  function play(name, vol = .4, o) { if (running()) { start(get(name), vol, o); } }
  /* Naplánované zvuky vyprávění a ťukání. cancel() zruší ty, které ještě nezačaly. */
  let queued = [];
  function plan(name, vol, o) { if (running()) queued.push({ s: start(get(name), vol, o).s, at: ac.currentTime + (o.delay || 0) }); }
  function cancel() { for (const q of queued) if (q.at > ac.currentTime) q.s.stop(); queued = []; }

  /* Odezva na kliknutí. První kliknutí zvuk teprve probouzí, proto se tu nečeká na "running". */
  function tap(name, vol, o) { if (ac && soundOn() && !document.hidden) start(get(name), vol, o); }
  const UI = { press: ["click", .32, 1], on: ["click", .32, 1.3], off: ["click", .32, .85], back: ["click", .3, .72], floor: ["floor", .16, 1], page: ["paper", .24, 1.15], hint: ["hint", .15, 1] };
  const ui = (kind, delay) => { const [n, v, rate] = UI[kind]; tap(n, v, { rate, delay }); };
  const THINGS = { stul: ["cup", .26], hodiny: ["gong", .3], pelisek: ["cloth", .4], krb: ["ember", .42], okno: ["glass", .32], strom: ["jingle", .24], pribornik: ["rattle", .36], dvere: ["handle", .36],
    vchod: ["handle", .36], lavice: ["bench", .3], studna: ["drip", .34], cesta: ["sign", .3] };
  function thing(id, x) { const [n, v] = THINGS[id] || ["click", .32]; tap(n, v, { pan: (x / W - .5) * 1.1 }); }
  const hero1 = n => tap("hero", .2, { rate: { Bábinka: .94, Lednička: 1.12, Mařeček: .75, Dobby: 1.33, Kuky: .84 }[n] || 1 });

  let unlocked = false;
  function unlock() {
    if (!AC) return;
    if (!ac) {
      ac = new AC();
      const lim = ac.createDynamicsCompressor(); lim.connect(ac.destination);
      master = ac.createGain(); master.connect(lim);
      fxBus = ac.createGain(); fxBus.connect(master);
      ambBus = ac.createGain(); ambBus.connect(master);
      fire = start(get("fire"), 0, { loop: true, pan: 0, bus: ambBus }); firePan = fire.pan;
      const n = ac.createBufferSource(), f = ac.createBiquadFilter(), lfo = ac.createOscillator(), depth = ac.createGain(), sway = ac.createOscillator(), swayG = ac.createGain(), mid = ac.createGain();
      n.buffer = get("noise"); n.loop = true; f.type = "bandpass"; f.frequency.value = 480; f.Q.value = 2.2;
      lfo.frequency.value = .11; depth.gain.value = 210; lfo.connect(depth); depth.connect(f.frequency);
      sway.frequency.value = .17; swayG.gain.value = .35; mid.gain.value = .65; sway.connect(swayG); swayG.connect(mid.gain);
      wind = ac.createGain(); wind.gain.value = 0;
      n.connect(f); f.connect(mid); mid.connect(wind); wind.connect(ambBus);
      n.start(); lfo.start(); sway.start();
    }
    if (ac.state !== "running" && !document.hidden) ac.resume();
    if (!voice.src) voice.load();
    unlocked = true;
  }
  addEventListener("pointerdown", unlock, true);
  addEventListener("click", unlock, true);
  addEventListener("keydown", unlock, true);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { if (ac) ac.suspend(); if (cur) cur.pause(); }
    else { if (ac && unlocked) ac.resume(); if (cur && !cur.ended) cur.play().catch(() => {}); }
  });

  /* ---------- hlasy ---------- */
  /* Jeden společný přehrávač: Safari povoluje zvuk po kliknutí každému prvku <audio> zvlášť. */
  const voice = new Audio();
  let cur = null, turn = 0;
  function hush() { turn++; if (cur) { cur.pause(); cur = null; } }
  function speak(who, text) {
    hush();
    const f = voiceOn() && who && VOICES[who] && VOICES[who][text];
    if (!f) return;
    const n = turn, end = () => { if (n === turn) cur = null; };
    cur = voice; voice.src = "assets/Hlasy/" + f;
    voice.onended = end;
    voice.play().catch(end);
  }

  /* Zvuky k vyprávění. Podle začátku nebo části textu. */
  const CUES = [
    ["Hrnek spadl.", [["smash", .4, 0], ["shutter", .45, 1.1], ["bell", .22, 2.1], ["dark", .5, 3.4]]],
    ["Krátký záblesk.", [["shutter", .45, 0], ["dark", .5, .5]]],
    ["Z fotoaparátu se vysune", [["shutter", .3, 0], ["paper", .2, .5]]],
    ["Sklo v okně se rozvlní", [["magic", .2, 0]]],
    ["Dvířka hodin se s cvaknutím", [["latch", .45, 0]]],
    ["Skla zapadnou", [["latch", .35, 0]]],
    ["Na skle se objeví nápis", [["magic", .16, 0]]],
    ["Kuky obrátí papír", [["paper", .3, 0]]],
    ["Pod sněhem zazvoní plech", [["dig", .25, 0], ["tin", .3, 1.2]]],
    ["V zásuvce leží", [["drawer", .4, 0]]],
    ["Teddy strčí čenich", [["sniff", .3, 0], ["paper", .2, 1.3]]],
    ["Teddy hrabe", [["dig", .35, 0], ["paper", .2, 1.4]]],
    ["Teddy pod stolem ohlodává", [["sniff", .2, 0]]],
    ["Anděl klíč pustí", [["bell", .1, 0]]],
    ["Světlo se vrátilo", [["good", .16, 0]]],
    ["Rukáv v okně se třikrát pohne. Odněkud", [["knocks", 0, .6]]]
  ];
  function line(who, text) {
    cancel(); speak(who, text);
    if (who) return;
    const c = CUES.find(c => text.startsWith(c[0]));
    if (c) for (const [n, v, at] of c[1]) n === "knocks" ? pattern("K D K", 230, at, .2) : plan(n, v, { delay: at });
  }

  /* K krátký, D dlouhý. Vrací délku. */
  function pattern(p, f, at, vol, pan) {
    let t = at;
    for (const c of p.split(" ")) {
      const key = "k" + c + f;
      if (ac && !buf[key]) buf[key] = [bake(1.4, .8, (d, sr) => knock(d, sr, 0, c === "D", f))];
      plan(key, vol, { delay: t, pan });
      t += c === "D" ? .75 : .38;
    }
    return t;
  }
  /* Nejdřív naše ťukání, pak krb, okenice a dvířka hodin. */
  function test(row) {
    cancel();
    let t = .05;
    row.forEach((p, i) => { t = pattern(p, [190, 95, 420, 270][i], t, i ? .4 : .5, [0, -.5, .1, -.8][i]) + .45; });
  }

  /* ---------- každý snímek ---------- */
  let hs = 0, ds = 0, snd = null;
  function frame(t) {
    const h = Math.floor(t * WALK.CAD / Math.PI), d = Math.floor(t * WALK.CAD * 2.5 / Math.PI);
    if (!ac) { hs = h; ds = d; return; }
    const on = soundOn();
    if (on !== snd) { snd = on; master.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, .05); }
    const out = S.scene === "zaprazi", pan = x => (x / W - .5) * 1.1, now = ac.currentTime;
    if (hero.moving && h !== hs) {
      const heavy = { Mařeček: .88, Kuky: .96, Lednička: 1.08, Dobby: 1.1, Bábinka: 1 }[S.hero], soft = S.hero === "Bábinka" ? .75 : 1;
      play(out ? "snow" : "wood", (out ? .3 : .26) * soft * R(.8, 1.1), { rate: heavy * R(.95, 1.05), pan: pan(S.pos[0]) });
    }
    if (dog.moving && d !== ds) play(out ? "snow" : "paw", out ? .08 : .09, { rate: out ? 1.5 : R(.9, 1.1), pan: pan(S.dog[0]) });
    hs = h; ds = d;
    /* Krb je blíž, tím hlasitěji. Venku fouká vítr. */
    const near = Math.max(0, 1 - Math.hypot(S.pos[0] - 440, S.pos[1] - 520) / 900);
    fire.g.gain.setTargetAtTime(!playing && !CINE.on ? .3 : CINE.on && !out ? .5 : out ? 0 : .2 + .5 * near * near, now, .25);
    if (firePan.pan) firePan.pan.setTargetAtTime(playing ? Math.max(-.7, Math.min(.7, (395 - S.pos[0]) / 900)) : 0, now, .2);
    wind.gain.setTargetAtTime(out && (playing || CINE.on) ? .5 : .035, now, .4);
    ambBus.gain.setTargetAtTime(cur ? .4 : 1, now, .15);
    /* Hodiny jdou jen tehdy, když podle příběhu jít mají. */
    if (playing && ANIM.clockRuns() && now > tickAt) {
      const c = Math.max(0, 1 - Math.hypot(S.pos[0] - 190, S.pos[1] - 560) / 1000);
      play("tick", .03 + .14 * c * c, { pan: -.6, rate: Math.floor(now) % 2 ? 1 : .88 }); tickAt = now + 1;
    }
  }

  return { play, ui, thing, hero: hero1, line, hush, cancel, test, frame, _: { MAKE, get state() { return { ac: ac && ac.state, cur: cur && cur.src, fire: fire && fire.g.gain.value, wind: wind && wind.gain.value }; } } };
})();
