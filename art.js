"use strict";
/* Kreslené detaily. Dodaná pozadí se nemění, vše se vrství nad ně. */
function portrait(name, size) {
  const px = size || 224, c = h("canvas", { width: px, height: px, "aria-hidden": "true" });
  const s = DATA.chars[name]["predek-vpravo"], [x1, y1, x2, y2] = s.bounds;
  const side = name === "Teddy" ? (x2 - x1) * .8 : (y2 - y1) * .36;
  const x = c.getContext("2d");
  x.imageSmoothingQuality = "high";
  const g = x.createRadialGradient(px / 2, px / 2, 0, px / 2, px / 2, px / 2);
  g.addColorStop(0, "#8a5a32"); g.addColorStop(1, "#3a2417");
  x.fillStyle = g; x.beginPath(); x.arc(px / 2, px / 2, px / 2 - 2, 0, 7); x.fill(); x.save(); x.clip();
  x.drawImage(IMG[s.path], (x1 + x2) / 2 - side / 2, y1 - side * .06, side, side, 0, 0, px, px);
  x.restore();
  x.strokeStyle = "#f4b95f"; x.lineWidth = px / 40; x.stroke();
  return c;
}

/* Výřez scény jako ilustrace v panelu. */
const CROPS = {
  pokoj: { hodiny: [120, 270, 190, 320], pelisek: [130, 530, 190, 130], krb: [250, 100, 270, 440], okno: [490, 45, 265, 270], strom: [810, 0, 210, 320], pribornik: [1050, 130, 260, 330], dvere: [1330, 250, 200, 310], stul: [610, 470, 390, 310] },
  venek: { vchod: [230, 180, 260, 390], lavice: [450, 285, 200, 170], studna: [1290, 340, 270, 220], cesta: [1080, 120, 380, 260] }
};
function crop(id, fx) {
  const [x, y, w, hh] = CROPS[DATA.scenes[S.scene].layout][id], z = 2.2;
  const c = h("canvas", { width: w * z, height: hh * z, "aria-hidden": "true" });
  const g = c.getContext("2d");
  g.imageSmoothingQuality = "high";
  g.scale(z, z); g.translate(-x, -y);
  g.drawImage(bg(S.scene), 0, 0, W, H);
  if (id === "okno") paintWindow(g, 1.2, true);
  if (mood() === "tma") { g.fillStyle = "rgba(8,10,34,.38)"; g.fillRect(x, y, w, hh); }
  if (fx) fx(g);
  return c;
}

const PANE = [[529, 122], [697, 47], [697, 186], [529, 266]];
function quad(x, p) { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); }
/* Co je právě vidět za oknem. */
function paintWindow(x, t, close) {
  const f = S.flags;
  if (S.scene === "zaprazi" || !f.intro || f.finished) return;
  x.save(); quad(x, PANE); x.clip();
  const open = f.ordered && !f.crossed;
  const g = x.createRadialGradient(613, 160, 5, 613, 160, 130);
  if (open) {
    const p = .72 + Math.sin(t * 1.4) * .1;
    g.addColorStop(0, `rgba(226,205,255,${p})`); g.addColorStop(.5, `rgba(135,88,220,${p * .8})`); g.addColorStop(1, "rgba(50,24,110,.55)");
  } else if (S.scene === "interier") { g.addColorStop(0, "rgba(255,196,110,.80)"); g.addColorStop(1, "rgba(70,36,96,.62)"); }
  else { g.addColorStop(0, "rgba(255,206,130,.62)"); g.addColorStop(1, "rgba(24,30,96,.45)"); }
  x.fillStyle = g; x.fillRect(520, 40, 190, 240);
  if (!open) {
    /* stůl zezadu */
    x.fillStyle = "rgba(38,20,20,.88)";
    quad(x, [[529, 238], [640, 186], [697, 196], [697, 280], [529, 280]]); x.fill();
    x.fillStyle = "rgba(255,236,190,.85)";
    x.beginPath(); x.ellipse(588, 226, 13, 5, -.4, 0, 7); x.ellipse(648, 202, 11, 4, -.4, 0, 7); x.fill();
    /* rukáv se třikrát pohne, pak chvíli stojí */
    const c = t % 7, a = c < 3.6 ? Math.sin(c / 1.2 * Math.PI) ** 2 * 11 : 0;
    x.translate(-a, a * .5);
    x.strokeStyle = "rgba(30,17,26,.93)"; x.lineCap = "round"; x.lineJoin = "round";
    x.lineWidth = 25; x.beginPath(); x.moveTo(712, 128); x.quadraticCurveTo(672, 138, 652, 164); x.stroke();
    x.lineWidth = 10; x.beginPath(); x.moveTo(651, 166); x.lineTo(638, 184); x.stroke();
    x.lineWidth = 4; for (const d of [-5, 0, 5]) { x.beginPath(); x.moveTo(638 + d, 182); x.lineTo(631 + d * 1.5, 194 - d * .4); x.stroke(); }
  }
  x.restore();
  /* příčle přes záři, aby zůstala oknem */
  x.save(); x.strokeStyle = S.scene === "interier" ? "rgba(74,42,24,.95)" : "rgba(42,28,52,.95)"; x.lineWidth = 6;
  const L = (a, b) => { x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); };
  const at = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  L(at(PANE[0], PANE[1], .5), at(PANE[3], PANE[2], .5));
  x.lineWidth = 3; L(at(PANE[0], PANE[3], .5), at(PANE[1], PANE[2], .5));
  x.restore();
}

/* Ikony 120 × 90 */
const svg = (b, flip) => `<svg viewBox="0 0 120 90" aria-hidden="true" fill="none" stroke="#fbf0dc" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${flip ? `<g transform="translate(120 0) scale(-1 1)">${b}</g>` : b}</svg>`;
const MUG = `<path d="M46 24h40v40q0 10-10 10H56q-10 0-10-10z" fill="#a8432f"/><path d="M46 34H36q-8 0-8 10t8 10h10"/><path d="M52 38h28" stroke="#f4d9a8"/>`;
const GLOVE = `<path d="M-13 30V4q0-12 12-12T12 4v6l8-6q7-3 7 4L13 24v6z" fill="#8f2f35"/><path d="M-14 30h28v10h-28z" fill="#f0dcb8"/>`;
const KEY = `<circle r="9" fill="#d9a441"/><path d="M9 0h26M27 0v8M35 0v8" stroke="#f4c766" stroke-width="4"/>`;
const CANDLE = `<path d="M46 36h28v44H46z" fill="#efe0bd"/><path d="M60 36q0-8-9-11"/><path d="M50 24q-7-8 1-17 7 9-1 17z" fill="#f4b95f"/>`;
const SPOON = `<ellipse cx="30" cy="45" rx="17" ry="12" fill="#b9b3aa"/><path d="M47 45h58" stroke-width="6"/>`;
const ICON = {
  hrnek: svg(`<path d="M8 80h104"/><path d="M78 78q8-8 22-5 10 3 8 7z" fill="#7a4a26" stroke="none"/><path d="M34 36h44v42H34q-9-4-9-21t9-21z" fill="#a8432f"/><path d="M44 36q0-20 12-20t12 20"/><ellipse cx="78" cy="57" rx="9" ry="21" fill="#3b1a14"/><path d="M42 42v30" stroke="#f4d9a8"/>`),
  spoust: svg(`<rect x="20" y="26" width="80" height="50" rx="7" fill="#5a3b28"/><path d="M42 26l6-10h24l6 10" fill="#5a3b28"/><circle cx="60" cy="51" r="17" fill="#23324a"/><circle cx="60" cy="51" r="8"/><path d="M88 16v-8M96 20l7-6M80 18l-3-8" stroke="#f4b95f"/><path d="M84 26v-5h10v5" fill="#c43c2e"/>`),
  zvonek: svg(`<path d="M36 66q8-8 8-26 0-20 16-20t16 20q0 18 8 26z" fill="#d9a441"/><circle cx="60" cy="73" r="6" fill="#8a5a20"/><path d="M60 20v-8M24 30q-6 12 0 26M96 30q6 12 0 26"/>`),
  tma: svg(`<rect x="24" y="10" width="72" height="70" fill="#07060f"/><path d="M60 10v70M24 45h72" stroke="#8d7a66"/><path d="M80 18a9 9 0 1 0 8 12 8 8 0 0 1-8-12z" fill="#cfd6ff" stroke="none"/>`)
};
const SNOWMAN = `<circle cx="42" cy="62" r="20" fill="#dfe8f5"/><circle cx="42" cy="32" r="13" fill="#dfe8f5"/><path d="M42 33l-12 3" stroke="#e8803a"/><path d="M38 28h.1M46 28h.1" stroke="#222" stroke-width="4"/><path d="M36 56h18v14H36z" fill="#8f2f35"/>`;
const ANGEL = `<path d="M44 34L24 80h40z" fill="#f6efe0"/><circle cx="44" cy="24" r="10" fill="#f2cfae"/><path d="M36 44Q12 26 14 56zM52 44q24-18 22 12z" fill="#fff7e0"/><ellipse cx="44" cy="9" rx="10" ry="3" stroke="#f4b95f"/>`;
const PAIR = {
  hrnek: [svg(MUG), svg(MUG, true)],
  rukavice: [svg(`<path d="M34 26Q60 0 86 26"/><g transform="translate(32 38)">${GLOVE}</g><g transform="translate(84 38)">${GLOVE}</g>`), svg(`<path d="M34 26Q60 0 86 26"/><g transform="translate(84 38)">${GLOVE}</g>`)],
  klic: [svg(SNOWMAN + `<g transform="translate(58 58) scale(.9)">${KEY}</g>`), svg(ANGEL + `<g transform="translate(70 58) scale(.9)">${KEY}</g>`)],
  svicka: [svg(CANDLE), svg(CANDLE, true)],
  lzice: [svg(SPOON), svg(SPOON, true)]
};

/* Společný záběr složený z dodaných postav. */
const POSE = { Mařeček: [470, 742, "predek-vpravo"], Lednička: [605, 812, "predek-vpravo"], Bábinka: [765, 846, "predek-vpravo"], Kuky: [925, 836, "predek-vlevo"], Dobby: [1070, 800, "predek-vlevo"] };
function photo(width, scene, m, people, withDog, wide) {
  const [x, y, w, hh] = wide ? [120, 185, 1240, 698] : [395, 290, 1050, 591];
  const c = h("canvas", { width, height: Math.round(width * hh / w), role: "img" });
  const g = c.getContext("2d"), k = width / w;
  g.imageSmoothingQuality = "high";
  g.scale(k, k); g.translate(-x, -y);
  g.drawImage(bg(scene), 0, 0, W, H);
  if (withDog) drawSprite(g, "Teddy", "predek-vpravo", 232, 612, .38, m);
  for (const [n, [px, py, d]] of Object.entries(POSE).sort((a, b) => a[1][1] - b[1][1])) {
    if (!people.includes(n)) continue;
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(px, py, 52, 20, 0, 0, 7); g.fill();
    drawSprite(g, n, d, px, py, .42, m);
  }
  return c;
}

/* Miska u stolu po návratu. */
function paintBowl(x) {
  x.save();
  x.fillStyle = "rgba(0,0,0,.35)"; x.beginPath(); x.ellipse(1062, 716, 32, 12, 0, 0, 7); x.fill();
  x.fillStyle = "#8f2f35"; x.beginPath(); x.moveTo(1032, 700); x.lineTo(1040, 718); x.quadraticCurveTo(1060, 726, 1080, 718); x.lineTo(1088, 700); x.fill();
  x.fillStyle = "#e8d3ad"; x.beginPath(); x.ellipse(1060, 700, 28, 9, 0, 0, 7); x.fill();
  x.fillStyle = "#6b4226"; x.beginPath(); x.ellipse(1060, 701, 22, 6, 0, 0, 7); x.fill();
  x.restore();
}
sceneFx = (x, t, m) => { ANIM.scene(x, t, m); if (!CINE.on) paintWindow(x, t); if (S.flags.finished && S.scene === "interier") paintBowl(x); };
