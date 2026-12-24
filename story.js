"use strict";
/* Obsah hry. Pozor, soubor obsahuje řešení. */
const CLUES = {
  A1: { t: "Lístek pod talířem", p: "Světnice, stůl", x: "„Když cvakla spoušť, hrnek už byl na zemi.“" },
  A2: { t: "Nápis na zasněženém skle", p: "Světnice, okno", x: "„Nejdřív se ozvala spoušť. Až po ní cinkl zvonek.“" },
  A3: { t: "Papírek z pelíšku", p: "Světnice, pelíšek", x: "„Zvonek cinkl ještě za světla.“" },
  A4: { t: "Snímek z opačné strany", p: "Světnice, fotoaparát", x: "Tentýž pokoj, vyfocený odjinud. Na rámečku stojí: „Co se nevejde před objektiv, zůstane za ním.“" },
  B1: { t: "Pokyn kominíka", p: "Druhá světnice, krb", x: "„Ozvěna opakuje. Druhá strana odpovídá v opačném pořadí.“" },
  B2: { t: "Pouzdro se dvěma skly", p: "Druhá světnice, hodiny", x: "Leželo za dvířky hodin. Uvnitř jsou brýle bez majitele." },
  B3: { t: "Stopa rukavice", p: "Druhá světnice, porovnání", x: "„Stopa jediné rukavice končí na zápraží.“" },
  C1: { t: "Směrovka", p: "Zápraží, cesta k lesu", x: "„Šipka na plánu míří ke studni.“" },
  C2: { t: "Nápis na studni", p: "Zápraží, studna", x: "„Od botníku jdi jeden krok ke studni, dva doprava a jeden zpátky. Pravá je po celou dobu pravá ruka člověka, který se dívá ke studni.“" },
  C3: { t: "Plán zahrady", p: "Zápraží, botník pod lavicí", x: "Čtvercový plán s botníkem a studnou. Řiďte se plánem, ne pohledem z chaty." },
  C4: { t: "Proužek tří záběrů", p: "Zápraží, schránka", x: "Tři staré vánoční fotky pod sebou. Postavy jsou maličké, chtělo by to lupu." },
  D1: { t: "Proužek pod lupou", p: "Druhá světnice, příborník", x: "„Tři roky po sobě. Na všech třech jsou Sára, Kuky, máma, táta a Teddy. Jarmila na žádné.“" },
  D2: { t: "Detail okna", p: "Druhá světnice, okno", x: "Bílý rukáv s vytaženým očkem a dvojitou červenou záplatou u palce." },
  D3: { t: "Lístek o opravě", p: "Druhá světnice, příborník", x: "„Jarmilo, spravila jsem ti ten rukáv dvěma červenými stehy. Jiný takový nemáme. Máma.“" },
  D4: { t: "Odraz v baňce", p: "Druhá světnice, stromek", x: "Ruka se záplatou drží fotoaparát. Zápěstí se pohne vždy současně s cvaknutím." },
  D5: { t: "Účtenka", p: "Druhá světnice, příborník", x: "„Cukr, 15 kg.“" },
  D6: { t: "Poznámka na záručním listu", p: "Druhá světnice, příborník", x: "„Kuky včera čistil objektiv.“" },
  E1: { t: "Návod na krytce", p: "Druhá světnice, fotoaparát", x: "„Když stojím na stole, dosáhnu na všechny židle. Široký záběr vidí i pod stůl. Se samospouští mohou do záběru všichni.“" },
  E2: { t: "Přání na fotoaparátu", p: "Druhá světnice, fotoaparát", x: "„Ať jsme jednou na fotce úplně všichni.“" }
};
const ITEMS = {
  foto: { t: "Starý fotoaparát", x: "Instantní, těžký a teplý, jako by ho někdo právě pustil z ruky." },
  pouzdro: { t: "Pouzdro se dvěma skly", x: "Brýle z hodin." },
  klic: { t: "Klíč od dveří", x: "Držel ho papírový anděl." },
  klicek: { t: "Malý klíček", x: "Ze schránky ve sněhu. Hodil by se k zásuvce." }
};
const HINTS = {
  "1": ["Srovnejte, co kdo stihl vidět, než zhaslo.", "Hrnek už ležel. Mezi spouští a tmou ještě něco zaznělo.", "Seřaďte Hrnek, Spoušť, Zvonek, Tma a přehrajte události."],
  "1b": ["Po přehrání se v místnosti něco změnilo.", "Podívejte se na okno.", "Klikněte na okno a zvolte Projít."],
  "2": ["Která místa obstojí v obou zkouškách?", "První řada vyjde pozpátku stejně. Rozhodne druhá.", "U krbu spusťte obě zkoušky. Vyberte Dvířka hodin a Obrací pořadí."],
  "3": ["Hledejte to, co samotné zrcadlo nedokáže.", "Přepočítejte pár a zkontrolujte, kdo co drží.", "U hodin použijte s Ledničkou brýle. Vyberte Rukavice a Klíč. Vezměte klíč u anděla na stromku a odemkněte dveře."],
  "4": ["Postavte se v duchu čelem ke studni.", "Studna je na plánu vlevo od botníku. Pravou rukou teď ukazujete nahoru.", "Zvolte Doleva. Z C3 vyberte B3, B2, B1 a C1. Se schránkou se vraťte do světnice k zásuvce."],
  "5": ["Srovnejte detail v okně s lístkem a pak si prohlédněte baňku.", "Jedna dvojice doloží, komu patří rukáv. Druhá spojí chybějící tvář s fotoaparátem.", "Bábinka (Jarmila): detail okna a lístek o opravě. Fotila ostatní: proužek pod lupou a odraz v baňce."],
  "6": ["V seznamu zkontrolujte i toho, kdo fotí.", "Přístroj musí stát sám, spustit sám a vidět na deku.", "Na stole, Samospoušť, Široký. Zavolejte Teddyho na deku a zvolte Vyfotit."],
  "7": ["Už není co řešit. Veselé Vánoce."]
};
const has = id => S.clues.includes(id);
const own = id => S.items.includes(id);
function add(...ids) {
  const n = ids.filter(id => !has(id));
  S.clues.push(...n);
  if (n.length) SND.play("paper", .22);
  if (n.length) toast("V deníku přibylo: " + n.map(id => CLUES[id].t).join(", "));
  drawBars(); save();
}
function give(id) { if (!own(id)) S.items.push(id); save(); }
/* Vrátí true jen poprvé. */
function once(f) { if (S.flags[f]) return false; S.flags[f] = true; save(); return true; }

function stage() {
  const f = S.flags;
  return !f.ordered ? "1" : !f.crossed ? "1b" : !f.reply ? "2" : !f.door ? "3" : !f.box ? "4" : !f.proven ? "5" : !f.finished ? "6" : "7";
}
function goal() {
  const f = S.flags;
  switch (stage()) {
    case "1": return "Zjistěte, co se stalo těsně před výpadkem.";
    case "1b": return "Okno se změnilo. Podívejte se, kam vede.";
    case "2": return "Najděte místo, odkud někdo odpovídá.";
    case "3": return !f.glasses ? "Zjistěte, k čemu jsou brýle z hodin." : !f.diff ? "Označte dvě věci, které změnily vlastníka nebo počet." : !own("klic") ? "Najděte klíč a dostaňte se na zápraží." : "Odemkněte dveře na zápraží.";
    case "4": return "Najděte ve sněhu schránku.";
    case "5": return !f.drawer ? "Odemkněte klíčkem zásuvku v příborníku." : "Dokažte, čí gesto vidíme v okně a proč se opakuje.";
    case "6": return "Připravte jeden společný záběr.";
    default: return "Veselé Vánoce všem.";
  }
}
function missingClues() {
  const f = S.flags, m = [], n = (c, t) => { if (!has(c)) m.push(t); };
  switch (stage()) {
    case "1": n("A1", "stůl"); n("A2", "okno"); n("A3", "pelíšek s Teddym"); break;
    case "2": n("B1", "krb"); break;
    case "3": if (!f.glasses) m.push("hodiny"); break;
    case "4": n("C1", "směrovka u cesty k lesu"); n("C2", "studna"); n("C3", "botník pod lavicí s Teddym"); break;
    case "5": if (!f.drawer) m.push("zásuvka v příborníku"); n("D2", "okno ve druhé světnici"); n("D4", "baňka na stromku"); break;
  }
  return m;
}
function currentPuzzle() {
  const f = S.flags;
  switch (stage()) {
    case "1": return f.seenOrder ? P.order : null;
    case "2": return has("B1") ? P.knock : null;
    case "3": return f.glasses && !f.diff ? P.diff : null;
    case "4": return has("C3") ? P.plan : null;
    case "5": return f.drawer ? P.proof : null;
    case "6": return P.shot;
  }
  return null;
}
mood = () => S.scene === "interier" ? (S.flags.intro && !S.flags.finished ? "tma" : "den") : S.scene;
const WINDOW_SPOT = [560, 462], BED_SPOT = [330, 640];
dogPost = () => stage() === "6" ? (S.flags.bed ? BED_SPOT : WINDOW_SPOT) : null;

/* ---------- společné prvky ---------- */
const note = id => h("div", { class: "paper" }, h("small", {}, CLUES[id].t), CLUES[id].x);
function look(id, title, body, acts) {
  return panel({
    title, draw: () => h("div", { class: "look" }, crop(id), h("div", {}, body)),
    foot: l => (acts || []).filter(Boolean).map((a, i) => btn(a[0], () => { popLayer(l); a[1](); }, { cls: i ? "" : "main" }))
  });
}
const p = t => h("p", {}, t);

/* ---------- hádanky ---------- */
const EV = { hrnek: "Hrnek", spoust: "Spoušť", zvonek: "Zvonek", tma: "Tma" };
const P = {
  order() {
    withHero("Dobby", "Čtyři obrázky z fotoaparátu jsou zpřeházené. Dobby z nich umí udělat zápis.", () => {
      once("seenOrder");
      panel({
        title: "Co přišlo dřív?", wide: true, puzzle: true,
        draw: l => {
          const o = S.pick.order;
          const mv = (i, d) => { [o[i], o[i + d]] = [o[i + d], o[i]]; l.msg = ""; save(); l.draw(); };
          return [p("Seřaďte obrázky zleva doprava, od první události po poslední."),
            h("div", { class: "cards" }, o.map((e, i) => h("div", { class: "card" }, h("div", { html: ICON[e] }), h("h3", {}, (i + 1) + ". " + EV[e]),
              btn("Dřív", () => mv(i, -1), { off: i === 0, k: "d" + e, aria: EV[e] + " dřív" }),
              btn("Později", () => mv(i, 1), { off: i === 3, k: "p" + e, aria: EV[e] + " později" }))))];
        },
        foot: l => btn("Přehrát události", () => {
          const miss = missingClues(), at = e => S.pick.order.indexOf(e);
          if (miss.length) return l.say("Na jisté pořadí ještě chybí stopy. Prozkoumejte: " + miss.join(", ") + ".", true);
          if (at("hrnek") > at("spoust")) return l.say("Hrnek a spoušť nesedí. Lístek pod talířem: " + CLUES.A1.x, true);
          if (at("spoust") > at("zvonek")) return l.say("Spoušť a zvonek nesedí. Nápis na skle: " + CLUES.A2.x, true);
          if (at("zvonek") > at("tma")) return l.say("Zvonek a tma nesedí. Papírek z pelíšku: " + CLUES.A3.x, true);
          S.flags.ordered = true; give("foto"); add("A4"); popLayer(l);
          say([[null, "Hrnek spadl. Cvakla spoušť. Cinkl zvonek. A pak zhaslo."],
            [null, "Z fotoaparátu se vysune snímek téhož pokoje z opačné strany. Na rámečku stojí: „Co se nevejde před objektiv, zůstane za ním.“"],
            ["Dobby", "To do zápisu dávat nebudu."],
            [null, "Sklo v okně se rozvlní jako voda."]]);
        }, { cls: "main" })
      });
    });
  },

  knock() {
    withHero("Mařeček", "Ťukání se nese komínem. Mařeček pozná skutečnou odpověď od ozvěny.", () => {
      add("B1");
      const kd = (s, on) => h("td", { class: "kd" }, on ? [s, h("small", {}, s.split(" ").map(c => c === "K" ? "krátký" : "dlouhý").join(", "))] : "?");
      const SRC = { krb: "Krb", okenice: "Okenice", hodiny: "Dvířka hodin" }, WHY = { opak: "Opakuje", obrat: "Obrací pořadí", pridava: "Přidává úder" };
      panel({
        title: "Kdo odpovídá?", wide: true, puzzle: true,
        draw: l => {
          const f = S.flags, k = S.pick;
          const row = (n, on, a) => h("tr", {}, h("td", {}, n), a.map((s, i) => kd(s, on || i === 0)));
          return [note("B1"),
            h("p", { class: "dim" }, "Zaťukejte na komín a sledujte, co se ozve odkud. K je krátký úder, D dlouhý."),
            h("table", {}, h("tr", {}, ["Zkouška", "My", "Krb", "Okenice", "Dvířka hodin"].map(t => h("th", {}, t))),
              row("První", f.t1, ["K D K", "K D K", "D K K", "K D K"]), row("Druhá", f.t2, ["K K D", "K K D", "K D K", "D K K"])),
            f.t1 && f.t2 ? [
              h("div", { class: "row" }, h("b", {}, "Odpovídá:"), Object.keys(SRC).map(s => btn(SRC[s], () => { k.src = s; l.msg = ""; save(); l.draw(); }, { on: k.src === s }))),
              h("div", { class: "row", style: "margin-top:.5rem" }, h("b", {}, "Protože:"), Object.keys(WHY).map(s => btn(WHY[s], () => { k.why = s; l.msg = ""; save(); l.draw(); }, { on: k.why === s })))
            ] : h("div", { class: "row" },
              btn("Zaťukat první zkoušku", () => { f.t1 = true; save(); l.draw(); SND.test(["K D K", "K D K", "D K K", "K D K"]); }, { off: f.t1, cls: "main" }),
              btn("Zaťukat druhou zkoušku", () => { f.t2 = true; save(); l.draw(); SND.test(["K K D", "K K D", "K D K", "D K K"]); }, { off: f.t2, cls: "main" }))];
        },
        foot: l => S.flags.t1 && S.flags.t2 ? btn("Ověřit", () => {
          const k = S.pick;
          if (!k.src || !k.why) return l.say("Vyberte místo i důvod.", true);
          if (k.src === "krb") return l.say("U druhé zkoušky jsme skončili dlouhým. Krb taky.", true);
          if (k.src === "okenice") return l.say("Ani první řada nesedí.", true);
          if (k.why !== "obrat") return l.say("Místo by sedělo, důvod ne. Přečtěte si znovu pokyn kominíka nahoře.", true);
          S.flags.reply = true; give("pouzdro"); add("B2"); popLayer(l);
          say([["Mařeček", "Slyšíte? Pozpátku. To není ozvěna."],
            [null, "Dvířka hodin se s cvaknutím otevřou. Uvnitř leží pouzdro se dvěma skly."],
            ["Bábinka", "Hodiny konečně jdou. Jenom nevím kam."]]);
        }, { cls: "main" }) : null
      });
    });
  },

  diff() {
    withHero("Lednička", "Dvě skla by šla zasunout do ciferníku. Lednička má na detaily oko.", () => {
      const D = [["hrnek", "Hrnek", "Ouško vlevo", "Ouško vpravo"], ["rukavice", "Rukavice", "Dvě na šňůře", "Jedna na šňůře"], ["klic", "Klíč", "V kapse sněhuláka", "U papírového anděla"],
        ["svicka", "Svíčka", "Knot zahnutý vlevo", "Knot zahnutý vpravo"], ["lzice", "Lžíce", "Rukojeť doprava", "Rukojeť doleva"]];
      const open = () => panel({
        title: "Doma a tady", wide: true, puzzle: true,
        draw: l => [p("Označte dvě věci, které změnily vlastníka nebo počet. Pouhé otočení nepočítejte."),
          D.map(([id, n, a, b], i) => h("div", { class: "pair" }, h("b", {}, n),
            h("div", { class: "half" }, h("div", { html: PAIR[id][0] }), h("span", {}, h("small", { class: "dim" }, "Doma "), h("br"), a)),
            h("div", { class: "half" }, h("div", { html: PAIR[id][1] }), h("span", {}, h("small", { class: "dim" }, "Tady "), h("br"), b)),
            h("div", { class: "row" },
              btn("Zvětšit", () => panel({
                title: n, wide: true, draw: () => h("div", { class: "zoom" },
                  h("div", {}, h("h3", {}, "Doma"), h("div", { html: PAIR[id][0] }), p(a)), h("div", {}, h("h3", {}, "Tady"), h("div", { html: PAIR[id][1] }), p(b)))
              }), { k: "z" + id, aria: "Zvětšit: " + n }),
              btn("Označit", () => {
                const s = S.pick.diff, j = s.indexOf(id);
                if (j >= 0) s.splice(j, 1); else if (s.length >= 2) return l.say("Dvě věci už jsou označené. Nejdřív jednu zrušte.", true); else s.push(id);
                l.msg = ""; save(); l.draw();
              }, { on: S.pick.diff.includes(id), k: "o" + id, aria: "Označit: " + n }))))],
        foot: l => btn("Porovnat", () => {
          const s = S.pick.diff;
          if (s.length !== 2) return l.say("Označte právě dvě věci.", true);
          const bad = s.find(x => x !== "rukavice" && x !== "klic");
          if (bad) return l.say(D.find(d => d[0] === bad)[1] + ": Kdybys tenhle předmět otočila, byl by zase stejný?", true);
          S.flags.diff = true; add("B3"); popLayer(l);
          say([["Lednička", "Rukavice je jen jedna. A klíč má někdo jiný."], [null, "Na skle se objeví nápis: „Stopa jediné rukavice končí na zápraží.“"], ["Kuky", "Takže ven. Do sněhu. Na Štědrý večer. Super."]]);
        }, { cls: "main" })
      });
      if (once("glasses")) { drawBars(); say([["Kuky", "Mami, kam se dávají ty brýle?"], ["Lednička", "brýle do hodiny"], ["Dobby", "Poprvé v životě je tohle úplně přesný návod."], [null, "Skla zapadnou do ciferníku. Jedním je vidět světnice doma, druhým tahle."]], open); }
      else open();
    });
  },

  plan() {
    withHero("Kuky", "Na zemi leží plán zahrady. Kuky má navigaci na starosti.", () => {
      const DIR = { nahoru: "Nahoru", doprava: "Doprava", dolu: "Dolů", doleva: "Doleva" }, OK = ["B3", "B2", "B1", "C1"];
      const STEP = ["jeden krok ke studni", "dva doprava, první krok", "dva doprava, druhý krok", "jeden zpátky"];
      let bad = null;
      const open = () => panel({
        title: "Plán zahrady", wide: true, puzzle: true,
        draw: l => {
          const r = S.pick.route, last = r[r.length - 1] || "C3";
          const pickCell = c => {
            bad = null;
            if (r[r.length - 1] === c) { r.pop(); l.msg = ""; }
            else if (r.length >= 4) return l.say("Trasa má čtyři kroky. Vraťte krok, nebo začněte znovu.", true);
            else if (c === "C3" || r.includes(c)) return l.say("Tudy už trasa vede. Vyberte další políčko.", true);
            else if (Math.abs(c.charCodeAt(0) - last.charCodeAt(0)) + Math.abs(c[1] - last[1]) !== 1) return l.say("Vyberte políčko, které sousedí s " + last + ".", true);
            else { r.push(c); l.msg = ""; }
            save(); l.draw();
          };
          const cells = [h("i", {}), ..."ABCDE".split("").map(c => h("i", {}, c))];
          for (let y = 1; y <= 5; y++) {
            cells.push(h("i", {}, String(y)));
            for (const c of "ABCDE") {
              const id = c + y, n = r.indexOf(id), lab = id === "C3" ? "Botník" : id === "A3" ? "Studna" : "";
              cells.push(h("button", {
                type: "button", class: "cell" + (n >= 0 ? " on" : "") + (bad === id ? " no" : ""), "data-k": "c" + id,
                "aria-label": id + (lab ? ", " + lab : "") + (n >= 0 ? ", krok " + (n + 1) : "") + (bad === id ? ", nesedí" : ""), on: { click: () => { SND.ui(n >= 0 ? "off" : "on"); pickCell(id); } }
              }, n >= 0 ? h("b", {}, String(n + 1)) : bad === id ? h("b", {}, "×") : null, lab));
            }
          }
          const g = h("div", { class: "grid", on: { keydown: e => {
            const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], k = e.target.dataset.k;
            if (!d || !k) return;
            e.preventDefault();
            const t = g.querySelector(`[data-k="c${String.fromCharCode(k.charCodeAt(1) + d[0])}${+k[2] + d[1]}"]`);
            if (t) t.focus();
          } } }, cells);
          return h("div", { class: "plan" }, g, h("div", { style: "flex:1" },
            h("p", {}, h("b", {}, "Řiďte se plánem, ne pohledem z chaty.")),
            has("C1") ? note("C1") : null, has("C2") ? note("C2") : null,
            h("b", {}, "Kam se na plánu díváte?"),
            h("div", { class: "row", style: "margin:.3rem 0 .6rem" }, Object.keys(DIR).map(d => btn(DIR[d], () => { S.pick.face = d; l.msg = ""; save(); l.draw(); }, { on: S.pick.face === d }))),
            h("p", {}, "Trasa: Botník" + r.map(c => " → " + c).join("")),
            h("div", { class: "row" },
              btn("Krok zpět", () => { r.pop(); bad = null; l.msg = ""; save(); l.draw(); }, { off: !r.length }),
              btn("Trasu znovu", () => { r.length = 0; bad = null; l.msg = ""; save(); l.draw(); }, { off: !r.length }))));
        },
        foot: l => btn("Ověřit trasu", () => {
          const m = missingClues(), r = S.pick.route;
          if (m.length) return l.say("Plán ještě nejde přečíst celý. Prozkoumejte: " + m.join(", ") + ".", true);
          if (!S.pick.face) return l.say("Nejdřív vyberte, kam se na plánu díváte.", true);
          if (S.pick.face !== "doleva") return l.say("Směr pohledu nesedí. Najděte na plánu studnu a postavte se k ní čelem.", true);
          const i = OK.findIndex((c, j) => r[j] && r[j] !== c);
          if (i >= 0) {
            bad = r[i]; r.length = i; save();
            return l.say(`Krok ${i + 1} nesedí: „${STEP[i]}“. ${i ? "Začátek trasy zůstal." : ""} Pravá je pravá ruka člověka, který se dívá ke studni.`, true);
          }
          if (r.length < 4) return l.say("Zatím to sedí, ale trasa má čtyři kroky.", false);
          S.flags.box = true; give("klicek"); add("C4"); popLayer(l);
          say([[null, "Pod sněhem zazvoní plech. Ve schránce leží proužek tří starých záběrů a malý klíček."], ["Kuky", "Navigace doporučuje návrat do tepla."], ["Dobby", "Takový klíček by se hodil k zásuvce v příborníku."]]);
        }, { cls: "main" })
      });
      if (once("mapJoke")) say([["Kuky", "Máma ten plán nakreslila dobře. Já ho celou dobu držím vzhůru nohama."], [null, "Kuky obrátí papír."], ["Kuky", "no tak jsem čurák"], [null, "Mařeček dorazí přesně na poslední větu."], ["Mařeček", "nemluv sprostě, takhle nebudeš mluvit s mojí manželkou"], ["Lednička", "On mluvil se sebou."], ["Mařeček", "Tak to mu vyřiď taky."], ["Lednička", "Kuky, kudy bys šel?"]], open);
      else open();
    });
  },

  proof() {
    withHero("Bábinka", "Závěr musí stát na důkazech. Dokazování povede Bábinka.", () => {
      const WHO = { Dobby: "Dobby (Sára)", Mařeček: "Mařeček (táta)", Lednička: "Lednička (máma)", Kuky: "Kuky (brácha)", Bábinka: "Bábinka (Jarmila)" };
      const WHY = { fotila: "Fotila ostatní", cukr: "Byla pro cukr", ven: "Odešla ven" };
      const same = (c, a, b) => c.length === 2 && c.includes(a) && c.includes(b);
      panel({
        title: "Dokazování", wide: true, puzzle: true,
        draw: l => {
          const two = S.flags.q1, q = two ? S.pick.q2 : S.pick.q1, m = missingClues();
          return [
            two ? h("p", { class: "in" }, "✓ Rukáv patří Bábince. Dokládá to detail okna a lístek o opravě.") : null,
            h("h3", {}, two ? "2. Proč na snímcích chybí?" : "1. Čí rukáv vidíme?"),
            h("div", { class: "row", style: "margin:.4rem 0" }, Object.entries(two ? WHY : WHO).map(([k, t]) => btn(t, () => { q.a = k; l.msg = ""; save(); l.draw(); }, { on: q.a === k }))),
            h("b", {}, "Podložte to dvěma důkazy:"),
            h("div", { class: "ev" }, ["D1", "D2", "D3", "D4", "D5", "D6"].filter(has).map(id => btn([h("b", {}, CLUES[id].t), CLUES[id].x], () => {
              const j = q.c.indexOf(id);
              if (j >= 0) q.c.splice(j, 1); else if (q.c.length >= 2) return l.say("Dva důkazy už jsou vybrané. Nejdřív jeden zrušte.", true); else q.c.push(id);
              l.msg = ""; save(); l.draw();
            }, { on: q.c.includes(id), k: "e" + id }))),
            m.length ? h("p", { class: "dim" }, "Ještě neprozkoumáno: " + m.join(", ") + ".") : null];
        },
        foot: l => btn("Předložit důkazy", () => {
          const two = S.flags.q1, q = two ? S.pick.q2 : S.pick.q1;
          if (!q.a || q.c.length !== 2) return l.say("Vyberte odpověď a právě dva důkazy.", true);
          if (!two) {
            if (!same(q.c, "D2", "D3")) return l.say("To může být pravda. Co to dokazuje o rukávu?", true);
            if (q.a !== "Bábinka") return l.say("Důkazy k sobě patří, jméno k nim ne. Komu je určený lístek ze zásuvky?", true);
            S.flags.q1 = true; save();
            return l.say("První odpověď platí. Zbývá druhá.");
          }
          if (!same(q.c, "D1", "D4")) return l.say("Který důkaz spojuje ruku se spouští? A který ukazuje, kdo chybí?", true);
          if (q.a === "cukr") return l.say("Účtenka říká, co se koupilo. Vaše důkazy mluví o něčem jiném.", true);
          if (q.a !== "fotila") return l.say("V baňce ani na proužku nikdo neodchází. Co ta ruka drží?", true);
          S.flags.proven = true; give("foto"); add("E1", "E2"); popLayer(l);
          dogGo(WINDOW_SPOT);
          say([["Bábinka", "Každý rok jste tvrdili, že tam jsme všichni. Tři fotky, třikrát tam nejsem."], ["Kuky", "Babi, to je docela obžaloba."], ["Bábinka", "to jsou fakta"],
            [null, "Dobby otočí fotoaparát. Na zadní straně je rukou napsáno: „Ať jsme jednou na fotce úplně všichni.“"],
            [null, "Na snímku z opačné strany pořád stojí: „Co se nevejde před objektiv, zůstane za ním.“"],
            [null, "Prohlížíte jednotlivé roky. Při každém se gesto v okně zopakuje."],
            ["Bábinka", "To jsem přece já. Jen o troje Vánoce dřív."],
            ["Dobby", "Tak tentokrát ve čtyřech nekončíme. Fotoaparát je na stole."],
            [null, "Teddy si sedne k oknu a kouká ven."]], drawBars);
        }, { cls: "main" })
      });
    });
  },

  shot() {
    const calc = () => {
      const s = S.pick.shot, out = [];
      if (s.place === "ruka") out.push([S.hero, "drží fotoaparát"]);
      else if (s.trig === "rucne") out.push([S.hero, "mačká spoušť"]);
      if (s.wide === "uzky") out.push(["Teddy", S.flags.bed ? "úzký záběr na deku nevidí" : "stojí u okna a záběr je úzký"]);
      else if (!S.flags.bed) out.push(["Teddy", "stojí u okna, mimo záběr"]);
      return out;
    };
    panel({
      title: "Jeden záběr", wide: true, puzzle: true,
      draw: l => {
        const s = S.pick.shot, out = calc(), gone = out.map(o => o[0]), inn = [...NAMES, "Teddy"].filter(n => !gone.includes(n));
        const sw = (t, key, a) => [h("h3", {}, t), h("div", { class: "row" }, a.map(([v, n]) => btn(n, () => { s[key] = v; l.msg = ""; save(); l.draw(); }, { on: s[key] === v })))];
        return h("div", { class: "shot" },
          h("div", {}, photo(900, "paralelni", "paralelni", inn, inn.includes("Teddy"), s.wide === "siroky"),
            h("p", { class: "in", style: "margin:.4rem 0 0" }, h("b", {}, "V záběru: "), inn.join(", ")),
            h("p", { class: "out" }, h("b", {}, "Chybí: "), out.length ? out.map(o => o[0] + " (" + o[1] + ")").join(", ") : "nikdo")),
          h("div", {}, note("E1"),
            sw("Umístění", "place", [["ruka", "V ruce"], ["stul", "Na stole"]]),
            sw("Spoušť", "trig", [["rucne", "Ručně"], ["samo", "Samospoušť"]]),
            sw("Záběr", "wide", [["uzky", "Úzký"], ["siroky", "Široký"]]),
            h("h3", {}, "Teddy"), btn(S.flags.bed ? "Teddy leží na dece" : "Zavolat Teddyho", () => { callDog(); l.say(""); }, { off: S.flags.bed, k: "dog" })));
      },
      foot: l => btn("Vyfotit", () => {
        const out = calc();
        if (out.length) return l.say("Na snímku by někdo chyběl: " + out.map(o => o[0] + " " + o[1]).join(", ") + ".", true);
        finale();
      }, { cls: "main" })
    });
  }
};
function callDog() {
  if (S.flags.bed) return;
  S.flags.bed = true; save();
  dogGo(BED_SPOT);
  SND.play("bark", .22);
  toast("Teddy si jde lehnout na deku.");
}
function finale() {
  S.flags.finished = true; save();
  SND.play("shutter", .5);
  fade(() => {
    closeAll();
    place("interier", [1120, 630]); S.dir = "predek-vlevo"; dog.dir = "predek-vlevo";
    enterScene();
    showPhoto(() => say([[null, "Světlo se vrátilo. Za oknem je konečně jen sníh. Je prostřeno pro pět a na zemi stojí miska."],
      ["Dobby", "Počkejte, tuhle si chci uložit."], ["Bábinka", "Tu mi hlavně vytiskni."], [null, "Teddy pod stolem ohlodává krytku od objektivu."]], ending));
  }, null, true);
}
function showPhoto(done) {
  const c = photo(1400, "interier", "den", NAMES, true, true);
  c.setAttribute("aria-label", "Společná fotka celé rodiny i s Teddym v teplém světle světnice");
  const l = pushLayer(h("div", { class: "veil photo", role: "dialog", "aria-modal": "true", "aria-label": "Společný snímek" }, c, btn("Pokračovat", () => l.close(), { cls: "main" })), { kind: "photo" });
  l.close = () => { popLayer(l); if (done) done(); };
  focusIn(l);
}
function ending() {
  panel({
    title: "Vánoce na druhé straně",
    draw: () => [h("h3", {}, "Všichni jsou doma. A všichni jsou na fotce."), p("Hráli jste vy, rodina kolem jednoho stolu. Veselé Vánoce.")],
    foot: () => [btn("Prohlédnout snímek", () => showPhoto(), { cls: "main" }), btn("Začít znovu", confirmRestart)]
  });
}

/* ---------- Teddy ---------- */
function sniff() {
  if (busy || dog.path) return;
  const st = stage();
  const go = (to, then) => { busy = true; stopWalk(); dogGo(to, () => { busy = false; then(); }); };
  if (S.scene === "interier" && !has("A3") && st === "1") return go(BED_SPOT, () => {
    say([[null, "Teddy strčí čenich pod deku a vytáhne ze záhybu zmačkaný papírek."], [null, CLUES.A3.x]], () => add("A3"));
  });
  if (S.scene === "zaprazi" && !has("C3")) return go(target("lavice").approach, () => {
    say([[null, "Teddy hrabe pod lavicí, kde stojí botník. Ze sněhu vytáhne složený papír s plánem."]], () => { add("C3"); });
  });
  if (st === "6") return S.flags.bed ? toast("Teddy leží na dece a čeká na fotku.") : callDog();
  SND.play("sniff", .28);
  toast(["Teddy očichal podlahu a spokojeně kýchl.", "Teddy nic nového nenašel. Tváří se ale odborně.", "Teddy zavrtěl ocasem. Tady už čichal."][Math.floor(performance.now()) % 3]);
}

/* ---------- věci ve scénách ---------- */
const ACT = {
  interier: {
    stul() {
      if (S.flags.finished) return look("stul", "Stůl", p("Prostřeno pro pět. Vedle stojí miska a v rámečku společná fotka."), [["Prohlédnout snímek", () => showPhoto()]]);
      const open = () => look("stul", "Stůl", [p("Pod talířem něco vyčnívá. Vedle leží starý fotoaparát se čtyřmi obrázky."), has("A1") ? note("A1") : null],
        S.flags.ordered ? [] : [
          has("A1") ? null : ["Vytáhnout lístek pod talířem", () => { add("A1"); look("stul", "Lístek pod talířem", note("A1"), [["Zpátky ke stolu", open]]); }],
          ["Prohlédnout obrázky z fotoaparátu", P.order]]);
      if (once("work")) say([[null, "Dobby u stolu narovnává papírky."], ["Kuky", "Ty budeš i na Štědrý večer dělat zápis?"], ["Dobby", "já musím pracovat"], ["Dobby", "Jinak se za pět minut shodneme, že za to může pes."], [null, "Všechno, co najdete, se samo zapíše do deníku. Otevřete ho tlačítkem Deník nebo klávesou J."]], open);
      else open();
    },
    okno() {
      if (S.flags.finished) return look("okno", "Okno", p("Venku sněží. Nic víc. Konečně."));
      if (S.flags.ordered) return look("okno", "Okno", p("Sklo je měkké jako hladina. Za ním je tatáž světnice, jen v jiném světle."), [["Projít", cross]]);
      const first = !has("A2"); if (first) add("A2");
      look("okno", "Okno", [p("Za sklem je zezadu vidět váš vlastní stůl a něčí ruka. Na zasněženém skle je prstem napsáno:"), note("A2")]);
    },
    pelisek() {
      if (S.flags.finished) return look("pelisek", "Pelíšek", p("Deka je ještě teplá."));
      if (has("A3")) return look("pelisek", "Pelíšek", [p("Pod dekou už nic není."), note("A3")]);
      look("pelisek", "Pelíšek", p("Teddy strká čenich pod deku."), [["Nechat Teddyho očichat", sniff]]);
    },
    hodiny: () => look("hodiny", "Hodiny", p(S.flags.finished ? "Jdou. A správným směrem." : "Ručičky se zastavily přesně ve chvíli, kdy zhaslo.")),
    krb: () => look("krb", "Krb", p(S.flags.finished ? "Hřeje. Punčochy zůstaly na svých místech." : "Oheň hoří dál. Aspoň někdo tu nepotřebuje elektřinu.")),
    strom: () => look("strom", "Stromek", p(S.flags.finished ? "Světýlka zase svítí." : "Světýlka zhasla. Ozdoby visí tak, jak jsme je pověsili.")),
    pribornik: () => look("pribornik", "Příborník", p(S.flags.finished ? "Mandarinky, svícen a patnáct kilo cukru." : "Zásuvka je zamčená. S výpadkem to asi nesouvisí.")),
    dvere: () => look("dvere", "Dveře", p(S.flags.finished ? "Dnes už nikam nejdeme." : "Venku fičí a závora přimrzla. Tudy teď ne."))
  },
  paralelni: {
    okno() {
      const st = stage();
      if (st === "6") return look("okno", "Okno", p(S.flags.bed ? "Ruka v okně čeká, až bude záběr úplný." : "Teddy sedí u okna a hlídá ruku za sklem. Na deku ho musíte zavolat."), S.flags.bed ? [] : [["Zavolat Teddyho", callDog]]);
      if (st === "5") {
        add("D2");
        return look("okno", "Okno", [p("Zblízka je vidět víc než dřív:"), note("D2")], S.flags.drawer ? [["K dokazování", P.proof]] : []);
      }
      look("okno", "Okno", p("Za sklem je vaše světnice, tmavá a tichá. Rukáv v okně se třikrát pohne a zase strne."));
    },
    stul() {
      if (stage() === "6") return P.shot();
      look("stul", "Stůl", p("Šest hrnků pro pět lidí. Jeden je plný psích granulí."));
    },
    krb() {
      if (S.flags.reply) return look("krb", "Krb", [p("Komín mlčí."), note("B1")]);
      P.knock();
    },
    hodiny() {
      if (!S.flags.reply) return look("hodiny", "Hodiny", p("Dvířka jsou zavřená a nejdou otevřít. Uvnitř občas něco ťukne."));
      if (!S.flags.diff) return P.diff();
      look("hodiny", "Hodiny", [p("Skla v ciferníku ukazují obě světnice. Rozdíly už znáte: rukavice a klíč."), note("B3")]);
    },
    strom() {
      const f = S.flags;
      look("strom", "Stromek", [p("Mezi ozdobami visí papírový anděl a velká lesklá baňka."), has("D4") ? note("D4") : null], [
        f.diff && !own("klic") ? ["Vzít klíč od papírového anděla", () => { give("klic"); drawBars(); say([[null, "Anděl klíč pustí, jako by na vás čekal. Tenhle bude od dveří."]]); }] : null,
        has("D4") ? null : ["Prohlédnout baňku", () => { add("D4"); look("strom", "Velká baňka", [p("V odrazu není váš obličej."), note("D4")]); }],
        own("klic") || f.diff ? null : ["Prohlédnout anděla", () => look("strom", "Papírový anděl", p("Anděl něco pevně svírá a nechce pustit. Zatím nevíte, jestli je to vaše."))]
      ]);
    },
    pribornik() {
      const f = S.flags;
      if (f.proven) return look("pribornik", "Příborník", p("Zásuvka je prázdná. Všechno důležité je v deníku."));
      if (f.drawer) return P.proof();
      if (!own("klicek")) return look("pribornik", "Příborník", p("Zásuvka je zamčená. Chce malý klíček."));
      look("pribornik", "Příborník", p("Klíček ze schránky do zásuvky pasuje."), [["Odemknout zásuvku", () => {
        f.drawer = true; add("D1", "D3", "D5", "D6");
        say([[null, "V zásuvce leží záruční list, účtenka za patnáct kilo cukru, snímek prázdné židle, lístek a lupa."], ["Bábinka", "Ten cukr byl v akci. Držme se případu."], [null, "Pod lupou jsou konečně vidět postavy na proužku tří záběrů. Všechno je zapsané v deníku."]], P.proof);
      }]]);
    },
    dvere() {
      const f = S.flags;
      if (stage() === "6") return look("dvere", "Dveře", p("Teď není čas odcházet. Fotí se."));
      if (f.door) return goOut();
      if (!own("klic")) return look("dvere", "Dveře", p(f.diff ? "Zamčeno. Klíč tu drží někdo jiný než doma. Vzpomeňte si, kdo." : "Zamčeno. Najděte klíč. Zatím nevíte, kdo ho tady má."));
      look("dvere", "Dveře", p("Klíč od papírového anděla pasuje."), [["Odemknout a vyjít ven", () => { f.door = true; save(); goOut(); }]]);
    },
    pelisek: () => look("pelisek", "Pelíšek", p(stage() === "6" ? "Deka je připravená. Široký záběr sem dohlédne." : "Stejná deka jako doma. Voní po někom, koho Teddy zná."), stage() === "6" && !S.flags.bed ? [["Zavolat Teddyho", callDog]] : [])
  },
  zaprazi: {
    vchod: goIn,
    lavice() {
      if (!has("C3")) return look("lavice", "Botník pod lavicí", p("Pod sedátkem je botník zavátý sněhem. Stopa jediné rukavice končí tady."), [["Nechat Teddyho očichat", sniff]]);
      if (S.flags.box) return look("lavice", "Botník pod lavicí", p("Schránku už máte. Teď zpátky do tepla."));
      P.plan();
    },
    studna() { add("C2"); look("studna", "Studna", [p("Do kamenné obruby je vyrytý nápis:"), note("C2")], has("C3") && !S.flags.box ? [["Otevřít plán", P.plan]] : []); },
    cesta() { add("C1"); look("cesta", "Cesta k lesu", [p("U cesty stojí zapadaná směrovka:"), note("C1")], has("C3") && !S.flags.box ? [["Otevřít plán", P.plan]] : []); }
  }
};

/* ---------- přechody ---------- */
function cross() {
  SND.play("magic", .22);
  fade(() => { S.flags.crossed = true; place("paralelni", target("okno").approach); S.dir = "predek-vpravo"; enterScene(); }, () =>
    say([[null, "Stejná světnice. Jen jako by ji někdo vyvolal naruby."], [null, "Na stole stojí šest hrnků. Jeden je plný psích granulí."], ["Lednička", "Tak hlavně že jídelní servis je komplet."], [null, "Rukáv v okně se třikrát pohne. Odněkud se ozve tiché ťukání."]]));
}
function goOut() {
  SND.play("door", .35);
  fade(() => { place("zaprazi", DATA.layouts.venek.spawn); S.dir = "predek-vpravo"; enterScene(); }, () => {
    if (once("outside")) say([[null, "Sníh křupe. Stopa jediné rukavice vede k lavici u zdi."], ["Lednička", "Všichni mají čepice? Nemají. Výborně."]]);
  });
}
function goIn() {
  SND.play("door", .35);
  fade(() => { place("paralelni", DATA.layouts.pokoj.targets.find(t => t.id === "dvere").approach); S.dir = "predek-vlevo"; enterScene(); }, () => {
    if (S.flags.box && once("lookback")) say([[null, "Teddy se ve dveřích na chvíli zastaví a ohlédne se po Bábince."]]);
  });
}
function intro() {
  say([[null, "Štědrý večer v horské chatě. Venku sněží, na stole svítí svíčky a každý něco hledá."], ["Bábinka", "Prosím vás, kdo mi dal na talíř krytku od objektivu?"]], () =>
    fade(() => { S.flags.intro = true; save(); drawBars(); }, () =>
      say([[null, "Krátký záblesk. Pak světla zhasnou. Hoří už jen krb a svíčky."], [null, "V okně je zezadu vidět váš vlastní stůl. A něčí ruka."], ["Lednička", "Proč se u nás v okně prostírá, když všichni stojíme tady?"]]), true));
}
