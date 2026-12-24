"use strict";
/* Chůze. Obrázek postavy se rozřízne na tělo, ruce a nohy a každá část se ohýbá po řádcích.
   Míry jsou v bodech obrázku (627 × 627) pro pohled vlevo: [zepředu, zezadu]. Pohled vpravo je zrcadlový. */
const WALK = (() => {
  const RIG = {
    "Dobby": [{"L":[[230,250],[233,280],[232,300],[228,318],[223,327],[223,407]],"R":[[360,260],[355,277],[362,297],[363,320],[365,337],[367,353],[370,373],[363,400],[362,427]],"hem":[[223,322],[243,342],[273,357],[313,365],[343,358],[367,337],[372,327]],"split":[[288,353],[289,373],[290,440],[290,473],[297,527],[300,620]],"hip":337,"ank":[493,523],"ext":1},{"L":[[272,263],[267,280],[260,313],[253,328],[242,340],[235,353],[235,397]],"R":[[357,257],[368,280],[373,300],[378,320],[382,347]],"hem":[[227,330],[253,336],[273,347],[303,354],[330,350],[357,337],[375,317]],"split":[[311,350],[312,373],[313,440],[315,473],[309,523],[307,620]],"hip":337,"ank":[525,485],"ext":1}],
    "Mařeček": [{"L":[[242,207],[250,237],[251,260],[247,283],[248,300],[243,313],[244,327],[246,380]],"R":[[380,250],[380,273],[390,293],[392,313],[393,330],[390,343],[392,370],[385,385],[376,407],[376,423],[383,437]],"hem":[[243,313],[252,327],[277,342],[307,353],[330,357],[360,352],[382,340],[397,325]],"split":[[312,353],[317,383],[320,417],[327,473],[323,517],[327,557],[320,620]],"hip":337,"ank":[502,540],"ext":17},{"L":[[287,250],[283,273],[280,287],[272,313],[263,330],[257,350],[248,360],[246,370],[246,413]],"R":[[403,213],[388,250],[391,280],[391,353]],"hem":[[250,323],[263,332],[283,343],[317,349],[353,342],[380,327],[393,312]],"split":[[325,347],[326,383],[330,440],[327,490],[325,540],[330,620]],"hip":337,"ank":[538,492],"ext":1}],
    "Lednička": [{"L":[[242,213],[247,237],[253,253],[252,273],[242,293],[235,307],[231,320],[233,340],[231,360],[230,387]],"R":[[357,230],[355,253],[362,273],[368,293],[373,317],[377,340],[380,367],[372,387],[370,407],[373,428]],"hem":[[220,452],[248,457],[263,454],[277,458],[285,472],[304,469],[313,483],[327,487],[341,481],[357,486],[380,476],[407,467]],"split":[[310,440],[310,620]],"hip":327,"ank":[497,537],"ext":12,"skirt":303,"tights":[[[255,400],[282,400],[282,480],[255,480]],[[347,410],[380,410],[380,500],[347,500]]]},{"L":[[273,223],[273,250],[270,270],[267,287],[260,307],[248,323],[240,340],[236,360],[235,377],[239,385],[239,397]],"R":[[368,213],[359,233],[365,250],[375,273],[382,293],[383,303],[384,320],[387,330],[388,345]],"hem":[[207,445],[233,455],[240,468],[253,472],[270,478],[283,481],[300,470],[320,476],[335,470],[338,460],[360,463],[377,453],[400,443]],"split":[[320,440],[320,620]],"hip":327,"ank":[535,492],"ext":3,"skirt":283,"tights":[[[253,400],[295,400],[295,490],[253,490]],[[349,395],[383,395],[383,480],[349,480]]]}],
    "Kuky": [{"L":[[230,212],[233,230],[240,253],[238,277],[235,293],[229,300],[230,320],[233,380]],"R":[[363,240],[363,267],[372,290],[377,307],[380,327],[383,347],[383,367],[375,380],[368,403],[368,417],[373,427]],"hem":[[230,313],[242,328],[263,343],[293,355],[320,357],[350,352],[373,337],[383,323]],"split":[[302,353],[303,383],[308,440],[313,490],[308,533],[307,620]],"hip":337,"ank":[493,527],"ext":6},{"L":[[267,250],[265,280],[260,307],[258,327],[248,343],[237,357],[234,373],[234,420]],"R":[[388,217],[380,240],[373,260],[373,283],[376,303],[375,317],[375,363]],"hem":[[230,337],[250,343],[270,355],[300,363],[330,358],[360,343],[378,323]],"split":[[313,360],[313,405],[318,447],[320,490],[314,540],[317,620]],"hip":343,"ank":[542,507],"ext":1}],
    "Bábinka": [{"L":[[227,227],[225,253],[230,273],[235,293],[233,313],[232,343],[233,400]],"R":[[368,250],[367,273],[377,297],[383,317],[387,340],[387,357],[388,380],[381,400],[381,423],[385,438]],"hem":[[227,332],[240,348],[260,367],[290,378],[320,383],[347,379],[373,367],[393,350]],"split":[[308,377],[309,405],[313,440],[318,473],[315,523],[315,620]],"hip":357,"ank":[502,537],"ext":6},{"L":[[270,250],[271,273],[265,297],[260,317],[250,337],[240,353],[232,363],[229,380],[229,420]],"R":[[388,217],[382,240],[375,267],[383,290],[387,310],[387,370]],"hem":[[220,350],[243,353],[267,365],[297,369],[330,365],[363,350],[390,325]],"split":[[313,367],[314,412],[318,457],[318,500],[315,540],[315,620]],"hip":357,"ank":[538,518],"ext":1}],
    "Teddy": [{"legs":[{"poly":[[330,508],[340,500],[344,500],[346,536],[327,536],[327,524]],"hip":496,"ank":522,"ph":1},{"poly":[[345,500],[360,492],[378,496],[377,530],[377,566],[346,566]],"hip":488,"ank":544,"ph":0},{"poly":[[246,492],[268,510],[286,522],[290,524],[289,580],[250,580]],"hip":496,"ank":558,"ph":0},{"poly":[[289,512],[308,504],[329,508],[327,524],[328,600],[293,600],[293,530]],"hip":500,"ank":580,"ph":1}],"tail":{"poly":[[378,456],[406,476],[410,542],[380,542],[377,524],[377,496]],"at":[380,458]},"head":[[224,396],[244,365],[300,365],[339,420],[333,444],[314,468],[300,470],[288,461],[246,457],[228,450]]},{"legs":[{"poly":[[267,470],[288,470],[297,480],[298,527],[259,527],[260,500]],"hip":472,"ank":501,"ph":0},{"poly":[[303,500],[320,492],[340,500],[340,520],[343,540],[343,583],[307,583],[307,520]],"hip":490,"ank":558,"ph":1}],"tail":{"poly":[[348,480],[384,490],[390,550],[364,579],[347,562],[342,530],[340,510]],"at":[358,480]},"head":[[238,360],[252,300],[304,300],[342,360],[326,384],[300,382],[266,388],[242,386]]}]
  };
  const Q = 420 / 627, CAD = 12, cache = {}, amp = {};
  const STRIDE = { Dobby: 1, Mařeček: 1, Lednička: .8, Kuky: 1.05, Bábinka: .72 };
  const clamp = v => Math.max(0, Math.min(1, v));

  /* Přepočet rigu na skutečný obrázek, včetně zrcadlení. */
  function rig(name, dir) {
    const back = dir.startsWith("zada"), right = dir.endsWith("vpravo"), r = JSON.parse(JSON.stringify(RIG[name][back ? 1 : 0]));
    if (right) {
      const a = DATA.chars[name][back ? "zada-vlevo" : "predek-vlevo"].bounds, b = DATA.chars[name][dir].bounds;
      const X = x => b[2] - (x - a[0]) / (a[2] - a[0]) * (b[2] - b[0]), Y = y => b[1] + (y - a[1]) / (a[3] - a[1]) * (b[3] - b[1]);
      const walk = o => { for (const k in o) { const v = o[k]; if (Array.isArray(v) && v.length === 2 && typeof v[0] === "number" && k !== "ank") o[k] = [X(v[0]), Y(v[1])]; else if (v && typeof v === "object") walk(v); } };
      walk(r);
      const y = o => { for (const k of ["hip", "skirt"]) if (o[k]) o[k] = Y(o[k]); o.ank = Array.isArray(o.ank) ? o.ank.map(Y) : Y(o.ank); };
      if (r.legs) r.legs.forEach(y); else { y(r); [r.L, r.R] = [r.R, r.L]; r.ank.reverse(); r.hem.reverse(); if (r.tights) r.tights.reverse(); }
    }
    r.fwd = [right ? .88 : -.88, back ? -.42 : .42];
    r.near = back === right ? 1 : 0;
    return r;
  }
  const layerCanvas = () => { const c = document.createElement("canvas"); c.width = c.height = 420; const x = c.getContext("2d"); x.scale(Q, Q); return [c, x]; };
  function path(x, pts) { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); }
  function cut(x, pts) { x.save(); x.globalCompositeOperation = "destination-out"; path(x, pts); x.fill(); x.restore(); }
  /* Vymaže část od řádku `from` níž, i s okrajem šířky w, aby po řezu nezůstaly zbytky. */
  function erase(x, pts, from, w) { x.save(); x.beginPath(); x.rect(0, from, 627, 627); x.clip(); x.globalCompositeOperation = "destination-out"; path(x, pts); x.fill(); x.lineWidth = w; x.lineJoin = "round"; x.stroke(); x.restore(); }
  function part(src, pts) { const [c, x] = layerCanvas(); x.save(); path(x, pts); x.clip(); x.drawImage(src, 0, 0, 627, 627); x.restore(); return [c, x]; }
  /* Pod vyříznutou část se protáhne sousední látka nebo srst. Postupuje po malých krocích uvnitř
     původní siluety (sil), takže nepřeskočí mezeru mezi rukou a tělem. */
  function fill(c, x, pts, w, dx, dy, n, sil) {
    const [m, mx] = layerCanvas(); path(mx, pts); mx.fill(); mx.lineWidth = w + 2; mx.lineJoin = "round"; mx.stroke();
    mx.globalCompositeOperation = "destination-in"; mx.drawImage(sil, 0, 0, 627, 627);
    for (let i = 0; i < n; i++) {
      const [q, qx] = layerCanvas(); qx.drawImage(c, dx, dy, 627, 627);
      qx.globalCompositeOperation = "destination-in"; qx.drawImage(m, 0, 0, 627, 627);
      x.save(); x.globalCompositeOperation = "destination-over"; x.drawImage(q, 0, 0, 627, 627); x.restore();
    }
  }
  function build(name, dir, m) {
    const key = name + dir + m;
    if (cache[key]) return cache[key];
    const src = sprite(name, dir, m), r = rig(name, dir), out = { r };
    const [b, bx] = layerCanvas(); bx.drawImage(src, 0, 0, 627, 627);
    out.body = b;
    if (r.legs) {
      const s = Math.sign(r.fwd[0]);
      out.legs = r.legs.map(l => part(src, l.poly)[0]);
      out.tail = part(src, r.tail.poly)[0]; out.head = part(src, r.head)[0];
      for (const l of r.legs) erase(bx, l.poly, l.hip + 14, 5);
      erase(bx, r.tail.poly, r.tail.at[1] + 14, 5);
      fill(b, bx, r.tail.poly, 5, -s * 2, 0, r.fwd[1] > 0 ? 1 : 5, src);
      for (const l of r.legs) fill(b, bx, l.poly, 5, 0, 2, 2, src);
      return cache[key] = out;
    }
    const end = l => l[l.length - 1][1];
    const arm = [[...r.L, [0, end(r.L) + 8], [0, r.L[0][1]]], [...r.R, [627, end(r.R) + 8], [627, r.R[0][1]]]];
    const H = r.hem, S = r.split, above = [[0, 0], [0, H[0][1]], ...H, [627, end(H)], [627, 0]];
    const low = [[0, H[0][1]], ...H, [627, end(H)], [627, 627], [0, 627]], up = r.skirt ? 0 : 7;
    out.arms = arm.map(a => part(src, a)[0]);
    cut(bx, low);
    arm.forEach((a, i) => erase(bx, a, a[0][1] + 9, i === r.near ? 7 : 4));
    arm.forEach((a, i) => fill(b, bx, a, i === r.near ? 7 : 4, (i ? 2 : -2), 0, i === r.near ? 8 : 3, src));
    if (!r.skirt) cut(bx, low);
    out.legs = [0, 1].map(i => {
      const [c, x] = part(src, low.map(p => [p[0], p[1] < 627 ? p[1] - up : 627])), o = i ? 1 : -1;
      arm.forEach(a => erase(x, a, 0, 10));
      if (r.skirt) erase(x, above, 0, 14);
      const s = [[S[0][0], 0], ...S, [S[S.length - 1][0], 627]];
      if (!r.skirt) fill(c, x, arm[i], 10, o * 2, 0, i === r.near ? Math.max(4, Math.round(r.ext / 3)) : 3, src);
      cut(x, i ? [[0, 0], ...s, [0, 627]] : [[627, 0], ...s, [627, 627]]);
      if (r.skirt && r.tights) { x.save(); x.globalCompositeOperation = "destination-over"; x.fillStyle = "#2c2c31"; path(x, r.tights[i]); x.fill(); x.restore(); }
      return c;
    });
    return cache[key] = out;
  }

  /* Dokud postava stojí, připraví se její zbylé směry (jeden za čtvrt vteřiny), ať první krok nezadrhne.
     Při změně světla se staré vrstvy zahodí, aby nezabíraly paměť. */
  const DIRS = ["predek-vlevo", "predek-vpravo", "zada-vlevo", "zada-vpravo"];
  let light = null, warmed = 0;
  function warm(name, m, t) {
    if (light !== m) { light = m; for (const k in cache) if (!k.endsWith(m)) delete cache[k]; }
    if (t - warmed < .25 && t >= warmed) return;
    const d = DIRS.find(d => !cache[name + d + m]);
    if (d) { warmed = t; build(name, d, m); }
  }

  /* Vykreslí vrstvu po řádcích, f(y) vrací posun [dx, dy]. */
  function strips(x, c, y0, y1, f) {
    const step = 2 / Q; y0 = Math.round(y0 * Q) / Q;
    let p = f(y0);
    for (let y = y0; y < y1; y += step) {
      const e = Math.min(step, y1 - y), n = f(y + e), h = e + n[1] - p[1];
      if (h > .05) x.drawImage(c, 0, y * Q, 420, e * Q, p[0], y + p[1], 627, h + .9);
      p = n;
    }
  }
  /* Krok: vpředu dopad, pak noha nese tělo dozadu, zvedne se a jde dopředu. */
  function leg(x, c, hip, ank, top, ph, fwd, A, L, K, base, side = [0, 0]) {
    const f = Math.cos(ph), up = Math.max(0, -Math.sin(ph)), dx = fwd[0] * f * A + side[0], dy = fwd[1] * f * A - L * up + side[1];
    const at = y => {
      const v = clamp((y - hip) / (ank - hip)), knee = Math.sin(Math.PI * v) * K * (up + .15 * Math.max(0, f));
      return [dx * v + fwd[0] * knee + base[0] * (1 - v), dy * v + base[1] * (1 - v)];
    };
    strips(x, c, top, ank, at);
    const p = at(ank);
    x.save(); x.translate(p[0], p[1]);
    x.drawImage(c, 0, ank * Q, 420, 420 - ank * Q, 0, ank, 627, 627 - ank);
    x.restore();
  }

  function person(x, o, t, a, k) {
    const r = o.r, th = t * CAD, A = 50 * a * k, sg = Math.sign(r.fwd[0]);
    const ph = i => th + (i ? Math.PI : 0), bounce = -7 * a * k * Math.sin(th) ** 2 + 3 * a, sway = 3 * a * Math.sin(th);
    const base = [sway, bounce], tilt = a * (.016 * Math.sin(th) + .022 * sg);
    const order = [1 - r.near, r.near];
    for (const i of order) leg(x, o.legs[i], r.hip, r.ank[i], (r.skirt ? r.ank[i] - 90 : r.hip - 25), ph(i), r.fwd, A, 26 * a * k, 13 * a * k, base, [(i ? -14 : 14) * a, (i === r.near ? -5 : 5) * a]);
    x.save();
    x.translate(sway + 313, bounce + r.hip); x.rotate(tilt); x.translate(-313, -r.hip);
    const arm = i => {
      const p = i ? r.R : r.L, y0 = p[0][1], y1 = p[p.length - 1][1], s = Math.cos(ph(i) + Math.PI - .25) * 36 * a * k;
      strips(x, o.arms[i], y0, y1 + 4, y => { const v = clamp((y - y0) / (y1 - y0)), w = v ** 1.35; return [r.fwd[0] * s * w, r.fwd[1] * s * w * .4 - Math.abs(s) * .22 * w * v]; });
    };
    arm(order[0]);
    if (r.skirt) {
      const end = Math.max(...r.hem.map(p => p[1])) + 4;
      x.drawImage(o.body, 0, 0, 420, r.skirt * Q, 0, 0, 627, r.skirt + .9);
      strips(x, o.body, r.skirt, end, y => { const v = (y - r.skirt) / (end - r.skirt); return [9 * a * v * v * Math.sin(th - .9) - sg * 5 * a * v * v, -3 * a * v * Math.sin(th * 2)]; });
    } else x.drawImage(o.body, 0, 0, 627, 627);
    arm(order[1]);
    x.restore();
  }
  function teddy(x, o, t, a) {
    const r = o.r, th = t * CAD * 1.25, bounce = -5 * a * Math.sin(th) ** 2 + 2 * a, sg = Math.sign(r.fwd[0]);
    const legs = r.legs.map((l, i) => () => leg(x, o.legs[i], l.hip, l.ank, Math.min(...l.poly.map(p => p[1])), th + l.ph * Math.PI, r.fwd, 21 * a, 15 * a, 5 * a, [0, bounce]));
    const tail = () => {
      const [px, py] = r.tail.at, w = .1 * Math.sin(t * 8) + a * .16 * Math.sin(t * 15);
      x.save(); x.translate(px, py + bounce); x.rotate(w); x.translate(-px, -py); x.drawImage(o.tail, 0, 0, 627, 627); x.restore();
    };
    const front = r.fwd[1] > 0;
    if (front) { legs[0](); legs[1](); tail(); } else legs[0]();
    x.save(); x.translate(300, 470 + bounce); x.rotate(a * .022 * Math.sin(th)); x.translate(-300, -470);
    x.drawImage(o.body, 0, 0, 627, 627);
    x.drawImage(o.head, sg * 1.2 * a, 2.4 * a * Math.sin(th * 2 + .8), 627, 627);
    x.restore();
    if (front) { legs[2](); legs[3](); } else { legs[1](); tail(); }
  }

  /* Vrací false, když postava stojí a má se nakreslit původní obrázek. */
  function draw(x, c, s, m, t) {
    const st = amp[c.n] || (amp[c.n] = { a: 0, t }), dt = Math.min(.1, Math.max(0, t - st.t)); st.t = t;
    st.a = clamp(st.a + (c.mv ? dt : -dt) / .16);
    const dogTail = c.n === "Teddy";
    if (!c.mv) warm(c.n, m, t);
    if (!st.a && !dogTail) return false;
    const o = build(c.n, c.d, m), a = st.a * st.a * (3 - 2 * st.a), an = DATA.chars[c.n][c.d].anchor;
    x.save(); x.translate(c.p[0] - s * an[0], c.p[1] - s * an[1]); x.scale(s, s);
    if (dogTail) teddy(x, o, t, a); else person(x, o, t, a, STRIDE[c.n]);
    x.restore();
    return true;
  }
  return { draw, CAD, build, amp };
})();
