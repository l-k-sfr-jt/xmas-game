"use strict";
/* Živé detaily scén. Pozadí zůstávají beze změny, pohyb se kreslí nad ně. */
const ANIM = (() => {
  const calm = matchMedia("(prefers-reduced-motion:reduce)");
  /* Měkká světelná skvrna, předem vykreslená. */
  const glowCache = {};
  function glow(c) {
    if (glowCache[c]) return glowCache[c];
    const k = document.createElement("canvas"); k.width = k.height = 128;
    const x = k.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, `rgba(${c},1)`); g.addColorStop(.3, `rgba(${c},.55)`); g.addColorStop(.65, `rgba(${c},.14)`); g.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return glowCache[c] = k;
  }
  function blob(x, c, px, py, rx, ry, a) {
    if (a <= 0) return;
    x.globalAlpha = Math.min(1, a); x.drawImage(glow(c), px - rx, py - ry, rx * 2, ry * 2);
  }
  /* Neklid plamene, zhruba od -1 do 1. */
  const fl = (t, s) => (Math.sin(t * 7.3 + s) + Math.sin(t * 11.9 + s * 2.3) * .6 + Math.sin(t * 19.7 + s * 4.1) * .35) / 1.95;
  const WARM = { outer: "255,96,18", mid: "255,164,40", core: "255,236,150", lamp: "255,190,84" };
  const COLD = { outer: "150,60,255", mid: "206,130,255", core: "250,232,255", lamp: "190,160,255" };

  /* ---------- krb ---------- */
  const HEARTH = [[370, 383], [379, 371], [392, 362], [403, 364], [425, 373], [432, 380], [430, 403], [411, 408], [396, 415], [383, 423], [360, 438], [347, 435], [345, 409], [362, 409], [368, 397]];
  const TONGUES = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return { x: 356 + u * 45, y: 437 - u * 25, h: 30 + 24 * Math.sin(Math.PI * (u * .8 + .16)), r: 9 + (i % 3) * 2, s: i * 1.9 }; });
  function drawFire(x, t, c, img) {
    x.save();
    quad(x, HEARTH); x.clip();
    /* Namalovaný oheň se vlní po řádcích, u země stojí. */
    const T = 362, B = 440;
    for (let y = T; y < B; y += 1) {
      const u = (B - y) / (B - T), a = 1.9 * Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 2;
      const dx = a * Math.sin(t * 8.5 + y * .21) + a * .5 * Math.sin(t * 13.7 + y * .37);
      x.drawImage(img, 340, y + a * .8 * Math.sin(t * 6.1 + y * .1), 80, 1, 340 + dx, y, 80, 1.35);
    }
    x.globalCompositeOperation = "lighter";
    for (const f of TONGUES) {
      const h = f.h * (.82 + .26 * fl(t * .8, f.s));
      for (let k = 0; k < 9; k++) {
        const u = k / 8, sway = u * u * (7 * Math.sin(t * 4.3 + f.s - u * 2.6) + 4 * Math.sin(t * 9.1 + f.s * 2 - u * 4)), r = f.r * (1 - u * .82);
        const px = f.x + sway, py = f.y - h * u;
        blob(x, c.outer, px, py, r * 1.5, r * 1.9, .13 * (1 - u * .4));
        blob(x, c.mid, px, py, r, r * 1.5, .14 * (1 - u * .6));
        if (u < .55) blob(x, c.core, px, py, r * .55, r, .15 * (1 - u * 1.6));
      }
    }
    x.restore();
    x.save(); x.globalCompositeOperation = "lighter";
    /* Záře do místnosti a na podlahu. */
    const p = fl(t * .55, 3);
    blob(x, c.mid, 385, 410, 105 + 8 * p, 95 + 8 * p, .2 + .07 * p);
    blob(x, c.outer, 440, 525, 170 + 10 * p, 82 + 5 * p, .2 + .09 * p);
    /* Jiskry */
    for (let i = 0; i < 11; i++) {
      const life = 1.5 + (i * 37 % 10) / 8, q = t / life + i * .37, n = Math.floor(q), u = q - n, r = Math.abs(Math.sin(n * 12.9 + i * 78.2) * 43758.5) % 1;
      if (r > .62) continue;
      const px = 360 + r * 72 + Math.sin(u * 7 + i) * 5 * u, py = 422 - r * 16 - u * (44 + r * 30);
      blob(x, u < .5 ? c.core : c.mid, px, py, 2.6, 2.6, (1 - u) * 1.1);
    }
    x.restore();
  }

  /* ---------- svíčky a lucerny ---------- */
  const CANDLES = [[831, 542, 1.3], [820, 563.5, 1.25], [842.7, 559.5, 1.25], [309, 296, 1], [326.3, 308, 1], [440.5, 256, .8], [448.3, 246, 1]];
  const LAMPS = [[478, 403, 34], [700, 203, 44], [1260, 329, 46]];
  function drawCandles(x, t, c) {
    x.save(); x.globalCompositeOperation = "lighter";
    CANDLES.forEach(([px, py, k], i) => {
      const s = i * 5.7, f = fl(t * .75, s), lean = 1.6 * Math.sin(t * 2.1 + s) + .9 * Math.sin(t * 5.3 + s * 2);
      blob(x, c.lamp, px, py - 5, (30 + 3 * f) * k, (30 + 3 * f) * k, .26 + .08 * f);
      for (let j = 0; j < 6; j++) { const u = j / 5, h = (10 + 1.8 * f) * k; blob(x, j < 3 ? c.core : c.mid, px + lean * u * u * k, py - h * u, 3.4 * k * (1 - u * .72), 4.6 * k * (1 - u * .5), .62 - u * .22); }
    });
    LAMPS.forEach(([px, py, r], i) => { const f = fl(t * .6, 40 + i * 7); blob(x, c.lamp, px, py, r + 3 * f, r + 3 * f, .24 + .1 * f); blob(x, c.core, px + f * .8, py + 1, 6, 9 + f, .3 + .14 * f); });
    x.restore();
  }

  /* Světýlka přesně tam, kde je má obrázek. */
  const LIGHTS = [[915,26],[920,33],[906,48],[936,51],[929,57],[891,65],[907,73],[919,76],[944,79],[883,82],[895,89],[931,92],[952,95],[890,99],[907,111],[953,115],[934,119],[872,122],[930,126],[916,128],[968,131],[890,136],[901,141],[858,148],[955,152],[870,156],[941,160],[887,162],[904,162],[923,163],[960,164],[844,167],[902,174],[850,175],[983,179],[843,183],[971,185],[868,188],[959,193],[943,201],[925,202],[887,203],[854,204],[974,207],[902,211],[921,213],[831,217],[975,218],[997,223],[868,228],[929,231],[989,231],[942,237],[964,239],[915,245],[891,247],[878,250],[930,257],[959,270],[917,273]];
  function drawTree(x, t, c) {
    x.save(); x.globalCompositeOperation = "lighter";
    LIGHTS.forEach(([px, py], i) => {
      const a = Math.max(0, Math.sin(t * (.9 + i % 5 * .17) + i * 2.4)) ** 3;
      blob(x, c.lamp, px, py, 9, 9, .14 + .5 * a); blob(x, c.core, px, py, 3.4, 3.4, .2 + .8 * a);
    });
    x.restore();
  }

  /* ---------- hodiny ---------- */
  const clockRuns = () => S.scene === "interier" ? !S.flags.intro || !!S.flags.finished : S.scene === "paralelni" && !!S.flags.reply;
  function drawPendulum(x, t, img) {
    if (!clockRuns()) return;
    x.save();
    x.beginPath(); x.rect(185, 394, 28, 86); x.clip();
    /* Zakrýt namalované kyvadlo okolní tmou a nakreslit ho vychýlené. */
    x.drawImage(img, 208.5, 400, 3.5, 46, 194, 400, 7.5, 50);
    x.drawImage(img, 188, 471, 20, 5, 187, 446, 25, 26);
    x.translate(197.6, 372); x.rotate(.048 * Math.sin(t * Math.PI)); x.translate(-197.6, -372);
    x.beginPath(); x.rect(195.4, 385, 4.6, 64); x.ellipse(197.8, 458, 9.4, 10.6, .25, 0, 7); x.clip();
    x.drawImage(img, 180, 380, 36, 100, 180, 380, 36, 100);
    x.restore();
  }

  /* ---------- sníh za sklem ---------- */
  const PANES = [
    [[172,520],[328,447],[328,625],[172,705]], [[178,735],[332,660],[332,850],[178,930]], [[370,420],[528,345],[528,520],[370,600]], [[372,635],[528,560],[528,750],[372,825]],
    [[607,297],[775,212],[775,390],[607,473]], [[607,508],[775,428],[775,620],[607,700]], [[607,738],[775,655],[775,870],[607,960]],
    [[810,188],[990,100],[990,270],[810,365]], [[812,400],[995,310],[995,495],[812,590]], [[812,625],[935,565],[935,790],[812,845]]
  ].map(p => p.map(([a, b]) => [495 + a / 5, 35 + b / 5]));
  function drawPaneSnow(x, t) {
    x.save(); x.beginPath();
    for (const p of PANES) { p.forEach((q, i) => i ? x.lineTo(...q) : x.moveTo(...q)); x.closePath(); }
    x.clip(); x.fillStyle = "rgba(240,246,255,.85)";
    for (let i = 0; i < 70; i++) {
      const v = 9 + i % 6 * 4, px = 525 + (i * 73.7 + Math.sin(t * .7 + i) * 6 + t * 3) % 175, py = 45 + (i * 41.3 + t * v) % 200;
      x.globalAlpha = .45 + i % 4 * .15; x.beginPath(); x.arc(px, py, .7 + i % 3 * .45, 0, 7); x.fill();
    }
    x.restore();
  }

  /* ---------- venku ---------- */
  let prints = [], left = false;
  function drawPrints(x, t) {
    const p = S.pos, l = prints[prints.length - 1];
    if (l && t < l.t) prints = [];
    if (!l || Math.hypot(p[0] - l.cx, p[1] - l.cy) > 44) {
      const dx = l ? p[0] - l.cx : 1, dy = l ? p[1] - l.cy : 0, n = Math.hypot(dx, dy) || 1;
      if (!l || n < 160) { left = !left; const o = left ? 8 : -8; prints.push({ cx: p[0], cy: p[1], x: p[0] - dy / n * o, y: p[1] + dx / n * o * .6, a: Math.atan2(dy, dx), t }); }
      else prints = [];
      if (prints.length > 90) prints.shift();
    }
    x.save();
    for (const f of prints) {
      const a = 1 - (t - f.t) / 40; if (a <= 0) continue;
      x.globalAlpha = a * .42; x.fillStyle = "#4a56a8"; x.beginPath(); x.ellipse(f.x, f.y, 9.5, 5, f.a, 0, 7); x.fill();
      x.globalAlpha = a * .4; x.fillStyle = "#fff"; x.beginPath(); x.ellipse(f.x, f.y + 3.4, 8.5, 1.5, f.a, 0, 7); x.fill();
    }
    x.restore();
  }
  function drawPorch(x, t) {
    x.save(); x.globalCompositeOperation = "lighter";
    const f = fl(t * .55, 9), w = fl(t * .4, 21);
    blob(x, WARM.lamp, 441, 283, 92 + 6 * f, 92 + 6 * f, .3 + .1 * f); blob(x, WARM.core, 441 + f, 284, 9, 14 + f, .32 + .14 * f);
    blob(x, WARM.mid, 470, 540, 175 + 6 * f, 84 + 4 * f, .13 + .05 * f);
    blob(x, WARM.mid, 640, 175, 100, 80, .15 + .06 * w);
    x.restore();
  }
  function puff(x, t, px, py, side, s) {
    const u = (t * .38 + s) % 1; if (u > .62) return;
    const v = u / .62;
    for (let i = 0; i < 3; i++) blob(x, "236,242,255", px + side * (8 + v * 26 + i * 5), py - v * 12 - i * 2, 6 + v * 13, 5 + v * 10, .3 * Math.sin(Math.PI * v) * (1 - i * .22));
  }

  /* Sníh spadlý z větví. */
  const BRANCHES = [[920, 90], [1040, 80], [1600, 230], [1630, 640], [1480, 760], [70, 640]];
  function drawDrops(x, t) {
    x.save();
    BRANCHES.forEach(([bx, by], i) => {
      const q = t / 11 + i * .173, u = (q - Math.floor(q)) * 11; if (u > 1.7) return;
      for (let k = 0; k < 12; k++) blob(x, "255,255,255", bx + (k * 17 % 40 - 20) + Math.sin(k + u * 3) * 5, by + k % 4 * 6 + u * u * 34 + u * (k % 5) * 7, 3 + k % 3, 3 + k % 3, .85 * (1 - u / 1.7));
    });
    x.restore();
  }

  return {
    fl, clockRuns,
    get calm() { return calm.matches; },
    /* Pod postavami */
    scene(x, t, m) {
      if (calm.matches) return;
      const img = bg(S.scene);
      if (S.scene === "zaprazi") { drawPorch(x, t); drawPrints(x, t); drawDrops(x, t); return; }
      prints = [];
      const c = S.scene === "paralelni" ? COLD : WARM;
      drawPaneSnow(x, t); drawPendulum(x, t, img); drawFire(x, t, c, img); drawCandles(x, t, c);
      if (m !== "tma") drawTree(x, t, c);
    },
    /* Nad postavami: pára od pusy. */
    over(x, t) {
      if (calm.matches || S.scene !== "zaprazi") return;
      x.save();
      puff(x, t, S.pos[0], S.pos[1] - 140, S.dir.endsWith("vpravo") ? 1 : -1, 0);
      puff(x, t, S.dog[0], S.dog[1] - 48, dog.dir.endsWith("vpravo") ? 1 : -1, .45);
      x.restore();
    },
    /* Dýchání vestoje. Chůzi kreslí walk.js. */
    pose(x, c, t, moving, o) {
      if (calm.matches || moving) return;
      const [px, py] = c.p;
      x.translate(px, py);
      const b = Math.sin(t * (c.n === "Teddy" ? 3.4 : 1.9) + o); x.scale(1 - b * .003, 1 + b * (c.n === "Teddy" ? .012 : .006));
      x.translate(-px, -py);
    },
    flick: (t, s) => calm.matches ? 0 : fl(t * .55, s)
  };
})();
