"use strict";
/* Stav, navigace, pohyb a vykreslení světa. */
const [W, H] = DATA.canvas;
const NAMES = ["Dobby", "Mařeček", "Lednička", "Kuky", "Bábinka"];
const SAVE_KEY = "vanoce-na-druhe-strane";
const SAVE_V = 1;

function freshState(settings) {
  return {
    v: SAVE_V, scene: "interier", pos: [...DATA.layouts.pokoj.spawn], dog: [...DATA.layouts.pokoj.dogSpawn],
    dir: "predek-vlevo", hero: "Dobby", clues: [], items: [], flags: {}, hints: {}, log: [],
    pick: {
      order: ["zvonek", "tma", "hrnek", "spoust"], src: null, why: null, diff: [],
      face: null, route: [], q1: { a: null, c: [] }, q2: { a: null, c: [] },
      shot: { place: "ruka", trig: "rucne", wide: "uzky" }
    },
    settings: settings || { big: false, marks: true }
  };
}
let S = freshState();

/* ---------- uložení ---------- */
let storageOk = true;
try { localStorage.setItem(SAVE_KEY + "-t", "1"); localStorage.removeItem(SAVE_KEY + "-t"); } catch (e) { storageOk = false; }
let playing = false;
function save() {
  if (!playing || !storageOk) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { storageOk = false; }
}
function loadSave() {
  try {
    const o = JSON.parse(localStorage.getItem(SAVE_KEY));
    return o && o.v === SAVE_V && DATA.scenes[o.scene] ? o : null;
  } catch (e) { return null; }
}

/* ---------- obrázky ---------- */
const IMG = {};
const missing = [];
function loadImages(done) {
  const paths = Object.values(DATA.scenes).map(s => s.path);
  for (const c of Object.values(DATA.chars)) for (const s of Object.values(c)) paths.push(s.path);
  let left = paths.length;
  const tick = () => { if (--left === 0) done(); };
  for (const p of paths) {
    const im = new Image();
    im.onload = tick;
    /* Některé systémy ukládají diakritiku v názvech rozloženě, zkus i tuto podobu. */
    im.onerror = () => { im.onerror = () => { missing.push(p); tick(); }; im.src = p.normalize("NFD"); };
    im.src = p;
    IMG[p] = im;
  }
}
const bg = id => IMG[DATA.scenes[id].path];

/* Sprity předem zmenšené a jemně tónované podle světla scény. */
const TINT = { den: null, tma: "rgba(18,16,52,.12)", paralelni: "rgba(58,36,140,.30)", zaprazi: "rgba(52,74,160,.20)" };
const cache = {};
function sprite(name, dir, mood) {
  const key = name + dir + mood;
  if (cache[key]) return cache[key];
  const c = document.createElement("canvas");
  c.width = c.height = 420;
  const x = c.getContext("2d");
  x.imageSmoothingQuality = "high";
  x.drawImage(IMG[DATA.chars[name][dir].path], 0, 0, 420, 420);
  if (TINT[mood]) { x.globalCompositeOperation = "source-atop"; x.fillStyle = TINT[mood]; x.fillRect(0, 0, 420, 420); }
  return cache[key] = c;
}
function drawSprite(x, name, dir, px, py, s, mood) {
  const a = DATA.chars[name][dir].anchor;
  x.drawImage(sprite(name, dir, mood), px - s * a[0], py - s * a[1], 627 * s, 627 * s);
}

/* ---------- navigace ---------- */
function inside(x, y, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [x1, y1] = poly[i], [x2, y2] = poly[j];
    if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) c = !c;
  }
  return c;
}
const layout = () => DATA.layouts[DATA.scenes[S.scene].layout];
const target = id => layout().targets.find(t => t.id === id);
function free(x, y) {
  const L = layout();
  return inside(x, y, L.walk) && !L.obstacles.some(o => inside(x, y, o.polygon));
}
function clear(a, b) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4));
  for (let i = 0; i <= n; i++) if (!free(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false;
  return true;
}
const G = 8, GW = Math.ceil(W / G), GH = Math.ceil(H / G);
const grids = {};
function grid() {
  const id = DATA.scenes[S.scene].layout;
  if (!grids[id]) {
    const g = new Uint8Array(GW * GH);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) g[j * GW + i] = free(i * G, j * G) ? 1 : 0;
    grids[id] = g;
  }
  return grids[id];
}
function nearCell(p, needClear) {
  const g = grid(); let best = -1, bd = 1e9;
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
    if (!g[j * GW + i]) continue;
    const d = (i * G - p[0]) ** 2 + (j * G - p[1]) ** 2;
    if (d < bd && (!needClear || clear(p, [i * G, j * G]))) { bd = d; best = j * GW + i; }
  }
  return best;
}
const cellPt = c => [(c % GW) * G, Math.floor(c / GW) * G];
function findPath(from, to) {
  if (!free(to[0], to[1])) to = cellPt(nearCell(to));
  if (clear(from, to)) return [to];
  const g = grid();
  let a = nearCell(from, true); if (a < 0) a = nearCell(from);
  let b = nearCell(to, true); if (b < 0) b = nearCell(to);
  const dist = new Float32Array(GW * GH).fill(1e9), prev = new Int32Array(GW * GH).fill(-1);
  const buckets = [[a]]; dist[a] = 0;
  /* Dijkstra v kbelících podle vzdálenosti, mřížka je malá. */
  for (let k = 0; k < buckets.length; k++) for (const c of buckets[k] || []) {
    if (Math.floor(dist[c]) !== k) continue;
    if (c === b) { k = 1e9; break; }
    const cx = c % GW, cy = Math.floor(c / GW);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
      const n = ny * GW + nx;
      if (!g[n] || (dx && dy && (!g[cy * GW + nx] || !g[ny * GW + cx]))) continue;
      const d = dist[c] + (dx && dy ? 1.4142 : 1);
      if (d < dist[n] - 1e-4) { dist[n] = d; prev[n] = c; (buckets[Math.floor(d)] = buckets[Math.floor(d)] || []).push(n); }
    }
  }
  const pts = [to];
  for (let c = b; c !== -1 && c !== a; c = prev[c]) pts.unshift(cellPt(c));
  pts.unshift(cellPt(a));
  const out = []; let cur = from, i = 0;
  while (i < pts.length) {
    let j = pts.length - 1;
    while (j > i && !clear(cur, pts[j])) j--;
    out.push(pts[j]); cur = pts[j]; i = j + 1;
  }
  return out;
}
function beside(p) {
  for (const [dx, dy] of [[70, 28], [-70, 28], [60, -30], [-60, -30], [0, 60], [40, 0], [-40, 0]])
    if (clear(p, [p[0] + dx, p[1] + dy])) return [p[0] + dx, p[1] + dy];
  return [...p];
}

/* ---------- pohyb ---------- */
const SPEED = 300, GAP = 82;
const hero = { path: [], then: null, moving: false };
const dog = { dir: "predek-vlevo", trail: [], path: null, then: null, moving: false };
const keys = new Set();
let busy = false;

function turn(old, dx, dy) {
  const v = Math.abs(dx) < .05 ? old.split("-")[1] : dx > 0 ? "vpravo" : "vlevo";
  const u = Math.abs(dy) < .05 ? old.split("-")[0] : dy > 0 ? "predek" : "zada";
  return u + "-" + v;
}
function stopWalk() { hero.path = []; hero.then = null; hero.moving = false; keys.clear(); }
function walkTo(p, then) {
  hero.then = null;
  hero.path = Math.hypot(p[0] - S.pos[0], p[1] - S.pos[1]) < 2 ? [] : findPath(S.pos, p);
  if (!hero.path.length) { if (then) then(); } else hero.then = then || null;
}
function resetTrail() { dog.path = null; dog.then = null; dog.trail = [S.dog, ...findPath(S.dog, S.pos)].map(p => [...p]); }
function dogGo(p, then) { dog.path = findPath(S.dog, p); dog.then = then || null; }
/* Kde má Teddy zůstat, když právě nenásleduje. */
let dogPost = () => null;
function place(scene, p) {
  S.scene = scene; S.pos = [...p];
  stopWalk();
  const post = dogPost();
  S.dog = post ? [...post] : beside(p);
  resetTrail();
}
function along(pos, path, step) {
  let dx = 0, dy = 0;
  while (path.length && step > 0) {
    const [x, y] = path[0], d = Math.hypot(x - pos[0], y - pos[1]);
    if (d < .001) { path.shift(); continue; }
    const s = Math.min(step, d);
    const mx = (x - pos[0]) / d * s, my = (y - pos[1]) / d * s;
    pos[0] += mx; pos[1] += my; dx += mx; dy += my; step -= s;
    if (s === d) { pos[0] = x; pos[1] = y; path.shift(); }
  }
  return [dx, dy];
}
const KEYDIR = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };

function update(dt, frozen) {
  const was = hero.moving; hero.moving = false;
  if (!frozen) {
    let kx = 0, ky = 0;
    for (const k of keys) { kx += KEYDIR[k][0]; ky += KEYDIR[k][1]; }
    kx = Math.sign(kx); ky = Math.sign(ky);
    let d = null;
    if (kx || ky) {
      hero.path = []; hero.then = null;
      const l = Math.hypot(kx, ky), s = SPEED * dt, mx = kx / l * s, my = ky / l * s, p = S.pos;
      /* Klouzání podél šikmých stěn: zkus i směry pootočené až o 60°. */
      for (const r of [0, .4, -.4, .8, -.8, 1.05, -1.05]) {
        const c = Math.cos(r), n = Math.sin(r), q = [mx * c - my * n, mx * n + my * c];
        if (free(p[0] + q[0], p[1] + q[1])) { p[0] += q[0]; p[1] += q[1]; d = q; break; }
      }
      S.dir = turn(S.dir, kx, ky);
      hero.moving = !!d;
    } else if (hero.path.length) {
      d = along(S.pos, hero.path, SPEED * dt);
      if (Math.hypot(d[0], d[1]) > .01) S.dir = turn(S.dir, d[0], d[1]);
      hero.moving = true;
      if (!hero.path.length) {
        const f = hero.then; hero.then = null; hero.moving = false;
        if (f) f();
      }
    }
    if (d) dog.trail.push([...S.pos]);
  }
  /* Teddy */
  dog.moving = false;
  let dd = null;
  if (dog.path) {
    dd = along(S.dog, dog.path, SPEED * 1.1 * dt);
    if (!dog.path.length) {
      const f = dog.then; dog.path = null; dog.then = null;
      if (!dogPost()) resetTrail();
      if (f) f();
    }
  } else if (!dogPost()) {
    let len = 0, prev = S.dog;
    for (const p of dog.trail) { len += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p; }
    if (len > GAP) dd = along(S.dog, dog.trail, Math.min(SPEED * 1.15 * dt, len - GAP));
  }
  if (dd && Math.hypot(dd[0], dd[1]) > .2) { dog.dir = turn(dog.dir, dd[0], dd[1]); dog.moving = true; }
  if (was && !hero.moving) save();
}

/* ---------- vykreslení ---------- */
const canvas = document.getElementById("world");
const ctx = canvas.getContext("2d");
const view = { k: 1, ox: 0, oy: 0 };
function resize() {
  const st = document.getElementById("stage"), w = st.clientWidth, h = st.clientHeight, r = window.devicePixelRatio || 1;
  if (!w || !h) return;
  canvas.width = Math.round(w * r); canvas.height = Math.round(h * r);
  view.k = Math.min(w / W, h / H); view.ox = (w - W * view.k) / 2; view.oy = (h - H * view.k) / 2; view.r = r;
  placeSpots();
}
const dark = document.createElement("canvas"); dark.width = 418; dark.height = 236;
const dctx = dark.getContext("2d");
function drawDark(x, t) {
  const q = 4, f = ANIM.flick(t, 3), f2 = ANIM.flick(t, 11);
  dctx.globalCompositeOperation = "source-over";
  dctx.clearRect(0, 0, 418, 236);
  dctx.fillStyle = "rgba(6,8,30,.70)"; dctx.fillRect(0, 0, 418, 236);
  dctx.globalCompositeOperation = "destination-out";
  for (const [cx, cy, r, a] of [[395, 430, 380 + 22 * f, .95], [840, 560, 300 + 10 * f2, .75], [615, 165, S.flags.ordered ? 330 : 270, S.flags.ordered ? 1 : .8], [S.pos[0], S.pos[1] - 85, 230, 1], [S.dog[0], S.dog[1] - 30, 130, .9]]) {
    const g = dctx.createRadialGradient(cx / q, cy / q, 0, cx / q, cy / q, r / q);
    g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, "rgba(0,0,0,0)");
    dctx.fillStyle = g; dctx.fillRect(0, 0, 418, 236);
  }
  x.drawImage(dark, 0, 0, W, H);
}
const flakes = Array.from({ length: 90 }, (_, i) => [(i * 733) % W, (i * 397) % H, 1.5 + (i % 4) * .8, 18 + (i % 5) * 9]);
function drawSnow(x, t) {
  x.fillStyle = "rgba(255,255,255,.75)";
  for (const [a, b, r, v] of flakes) {
    x.beginPath(); x.arc((a + Math.sin(t / 2 + a) * 14 + W) % W, (b + t * v) % H, r, 0, 7); x.fill();
  }
}
let sceneFx = () => {};
let mood = () => "den";
function render(t) {
  const { k, ox, oy, r } = view, m = mood();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(k * r, 0, 0, k * r, ox * r, oy * r);
  ctx.imageSmoothingQuality = "high";
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  ctx.drawImage(bg(S.scene), 0, 0, W, H);
  sceneFx(ctx, t, m);
  const s = DATA.spriteScale;
  const bob = (mv, o) => mv ? Math.abs(Math.sin(t * 9 + o)) * 3 : 0;
  const cast = (CINE.cast() || [
    { p: S.pos, n: S.hero, d: S.dir, b: bob(hero.moving, 0), w: 44, mv: hero.moving, o: 0 },
    { p: S.dog, n: "Teddy", d: dog.dir, b: bob(dog.moving, 1), w: 30, mv: dog.moving, o: 1 }
  ]).sort((a, b) => a.p[1] - b.p[1]);
  for (const c of cast) {
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath(); ctx.ellipse(c.p[0], c.p[1], c.w, c.w * .42, 0, 0, 7); ctx.fill();
    if (c.n !== "Teddy" && c.ring !== false) { ctx.strokeStyle = "rgba(244,185,95,.85)"; ctx.lineWidth = 3; ctx.stroke(); }
    ctx.save(); ANIM.pose(ctx, c, t, c.mv, c.o);
    if (ANIM.calm || !WALK.draw(ctx, c, s, m, t)) drawSprite(ctx, c.n, c.d, c.p[0], c.p[1] - (ANIM.calm ? c.b : 0), s, m);
    ctx.restore();
  }
  if (m === "tma") drawDark(ctx, t);
  ANIM.over(ctx, t);
  if (S.scene === "zaprazi") drawSnow(ctx, t);
  ctx.restore();
}
