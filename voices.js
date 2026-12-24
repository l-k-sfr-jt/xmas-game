"use strict";
/* Namluvené repliky: postava, přesný text řádku ve story.js, soubor v assets/Hlasy. */
const VOICES = {
  "Bábinka": {
    "Prosím vás, kdo mi dal na talíř krytku od objektivu?": "babinka-1.mp3",
    "Ten cukr byl v akci. Držme se případu.": "babinka-2.mp3",
    "Každý rok jste tvrdili, že tam jsme všichni. Tři fotky, třikrát tam nejsem.": "babinka-3.mp3",
    "to jsou fakta": "babinka-4.mp3",
    "To jsem přece já. Jen o troje Vánoce dřív.": "babinka-5.mp3",
    "Tu mi hlavně vytiskni.": "babinka-6.mp3",
    "Hodiny konečně jdou. Jenom nevím kam.": "babinka-7.mp3"
  },
  "Lednička": {
    "Proč se u nás v okně prostírá, když všichni stojíme tady?": "lednicka-1.mp3",
    "Tak hlavně že jídelní servis je komplet.": "lednicka-2.mp3",
    "brýle do hodiny": "lednicka-3.mp3",
    "Rukavice je jen jedna. A klíč má někdo jiný.": "lednicka-4.mp3",
    "Všichni mají čepice? Nemají. Výborně.": "lednicka-5.mp3",
    "On mluvil se sebou.": "lednicka-6.mp3",
    "Kuky, kudy bys šel?": "lednicka-7.mp3"
  },
  "Mařeček": {
    "Slyšíte? Pozpátku. To není ozvěna.": "marecek-1.mp3",
    "nemluv sprostě, takhle nebudeš mluvit s mojí manželkou": "marecek-2.mp3",
    "Tak to mu vyřiď taky.": "marecek-3.mp3"
  },
  "Dobby": {
    "já musím pracovat": "dobby-1.mp3",
    "Jinak se za pět minut shodneme, že za to může pes.": "dobby-2.mp3",
    "To do zápisu dávat nebudu.": "dobby-3.mp3",
    "Poprvé v životě je tohle úplně přesný návod.": "dobby-4.mp3",
    "Takový klíček by se hodil k zásuvce v příborníku.": "dobby-5.mp3",
    "Tak tentokrát ve čtyřech nekončíme. Fotoaparát je na stole.": "dobby-6.mp3",
    "Počkejte, tuhle si chci uložit.": "dobby-7.mp3"
  },
  "Kuky": {
    "Ty budeš i na Štědrý večer dělat zápis?": "kuky-1.mp3",
    "Mami, kam se dávají ty brýle?": "kuky-2.mp3",
    "Takže ven. Do sněhu. Na Štědrý večer. Super.": "kuky-3.mp3",
    "Máma ten plán nakreslila dobře. Já ho celou dobu držím vzhůru nohama.": "kuky-4.mp3",
    "no tak jsem čurák": "kuky-5.mp3",
    "Navigace doporučuje návrat do tepla.": "kuky-6.mp3",
    "Babi, to je docela obžaloba.": "kuky-7.mp3"
  },
  "Vypravěč": {
    "Je Štědrý večer.": "vypravec-1.mp3",
    "Celá rodina se sešla na horské chatě.": "vypravec-2.mp3",
    "Jenže za chvíli vypadne proud…": "vypravec-3.mp3",
    "…a něco se změní.": "vypravec-4.mp3",
    "Vaším úkolem je zjistit, co se stalo, a zachránit Vánoce.": "vypravec-5.mp3",
    "Prozkoumávejte okolí, hledejte stopy a společně řešte záhady.": "vypravec-6.mp3",
    "Každý z vás má jedinečnou schopnost. Když potřebujete pomoc někoho jiného, přepněte na jeho postavu.": "vypravec-7.mp3",
    "A nezapomeňte na Teddyho.": "vypravec-8.mp3",
    "Jste připraveni? Dobrodružství právě začíná.": "vypravec-9.mp3"
  }
};
