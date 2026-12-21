// ==UserScript==
// @name         Margonem – Tamahagane
// @namespace    https://github.com/Harkryn/Dodatki
// @version      2.26.2
// @description  Motyw nowego interfejsu (NI) z hartowanej stali tamahagane: żelazo z żarzącymi się pęknięciami, czarny lakier, tsuba i płynny żar. Tylko wygląd – bez zmian w logice gry.
// @author       Harkryn
// @match        https://*.margonem.pl/*
// @match        https://*.margonem.com/*
// @run-at       document-start
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_getResourceURL
// @grant        unsafeWindow
// @require      https://raw.githubusercontent.com/Harkryn/Dodatki/main/margonem-centrum/centrum-dodatkow.js?v=3
// @resource     tmgLiquid https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/ciecz-orba.webp
// @resource     tmgBar    https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/pasek-tlo.webp
// @resource     tmgSlot   https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/ramka-slotu.webp
// @resource     tmgRing   https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/rama-orba.webp
// @resource     tmgSeparator https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/separator.webp
// @resource     tmgGold      https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/ikona-zlota.webp
// @resource     tmgTears     https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/ikona-smoczych-lez.webp
// @resource     tmgPlate     https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/rama-tabliczki.webp
// @resource     tmgPlateChmury https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/rama-tabliczki-chmury.webp
// @resource     tmgPlateSzpice https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/rama-tabliczki-szpice.webp
// @resource     tmgPlateRogi   https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/rama-tabliczki-rogi.webp
// @resource     tmgPlateHabaki https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/rama-tabliczki-habaki.webp
// @resource     tmgWinFrame  https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/okno-rama.webp
// @resource     tmgWinTitle  https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/okno-tytul.webp
// @resource     tmgButton    https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/przycisk.webp
// @resource     tmgColumn    https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/kolumna-tlo.webp
// @resource     tmgColTile   https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/kolumna-kafel.webp
// @resource     tmgHudBtn    https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/guzik-hud.webp
// @resource     tmgPremIcons https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/premium-ikony.webp
// @resource     tmgAwning    https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/markiza.webp
// @resource     tmgFrameThin https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/ramka-cienka.webp
// @resource     tmgToggle    https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/przelacznik.webp
// @resource     tmgMedal     https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/medalion-pvp.webp
// @resource     tmgUnderline https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/podkreslenie.webp
// @resource     tmgTipFrame  https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/tooltip-rama.webp
// @resource     tmgTipBg     https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/tooltip-tlo.webp
// @resource     tmg_tip_premium https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/tooltip-rama-premium.webp
// @resource     tmg_bg_premium https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/tooltip-tlo-premium.webp
// @resource     tmg_ul_premium https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/podkreslenie-premium.webp
// @resource     tmg_tip_common https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/tooltip-rama-common.webp
// @resource     tmg_bg_common https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/tooltip-tlo-common.webp
// @resource     tmg_ul_common https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/podkreslenie-common.webp
// @resource     tmg_tip_uniupg https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/tooltip-rama-uniupg.webp
// @resource     tmg_bg_uniupg https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/tooltip-tlo-uniupg.webp
// @resource     tmg_ul_uniupg https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/podkreslenie-uniupg.webp
// @resource     tmg_tip_her https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/tooltip-rama-her.webp
// @resource     tmg_bg_her https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/tooltip-tlo-her.webp
// @resource     tmg_ul_her https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/podkreslenie-her.webp
// @resource     tmg_tip_upgraded https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/tooltip-rama-upgraded.webp
// @resource     tmg_bg_upgraded https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/tooltip-tlo-upgraded.webp
// @resource     tmg_ul_upgraded https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/podkreslenie-upgraded.webp
// @resource     tmg_tip_leg https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/tooltip-rama-leg.webp
// @resource     tmg_bg_leg https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/tooltip-tlo-leg.webp
// @resource     tmg_ul_leg https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/podkreslenie-leg.webp
// @resource     tmg_tip_art https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/tooltip-rama-art.webp
// @resource     tmg_bg_art https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/tooltip-tlo-art.webp
// @resource     tmg_ul_art https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/podkreslenie-art.webp
// @updateURL    https://raw.githubusercontent.com/Harkryn/Dodatki/main/margonem-tamahagane/margonem-tamahagane.user.js
// @downloadURL  https://raw.githubusercontent.com/Harkryn/Dodatki/main/margonem-tamahagane/margonem-tamahagane.user.js
// ==/UserScript==

/*
 * Budowa (jak w Dark Gothic): wszystkie reguły są pod html.tmg-on.tmg-ni, więc wyłączenie motywu
 * to zdjęcie jednej klasy. Klasa tmg-ni pojawia się dopiero po wykryciu nowego interfejsu –
 * w starym interfejsie (SI) skrypt kończy się od razu i niczego nie dodaje.
 * Sekcje: ZMIENNE · BAZOWE · OKNA · CZAT · EKWIPUNEK · TOOLTIPY · WALKA · PASKI · ANIMACJE · PRZEŁĄCZNIK
 */

(() => {
  'use strict';

  if (window.top !== window.self) return;

  // Stary interfejs (SI): gra zapisuje wybór w ciasteczku `interface` – w SI nic nie robimy.
  try { if (/(?:^|;\s*)interface=si\b/i.test(document.cookie || '')) return; } catch (e) { /* brak ciasteczek */ }

  const VERSION = '2.26.2';
  const ON = 'tmg-on';          // motyw włączony
  const FX = 'tmg-fx';          // efekty (popiół, mgła) włączone
  const KEY_ON = 'tmg-enabled';
  const KEY_FX = 'tmg-effects';
  const KEY_PLATE = 'tmg-plate';     // styl górnej ramki (PLATES)
  const KEY_LEG = 'tmg-leg-color';   // '' = domyślny pomarańcz; inaczej #rrggbb
  const root = document.documentElement;

  const get = (k, d) => { try { return typeof GM_getValue === 'function' ? GM_getValue(k, d) : d; } catch (e) { return d; } };
  const set = (k, v) => { try { if (typeof GM_setValue === 'function') GM_setValue(k, v); } catch (e) { /* brak GM */ } };

  // N – reguły nowego interfejsu; W – zwykłe okno NI (bez przezroczystych i dymków)
  const N = `html.${ON}.tmg-ni`;
  const W = `${N} .border-window:not(.transparent):not(.tip-window)`;

  // Grafiki: @resource (Tampermonkey trzyma je lokalnie), bez GM_getResourceURL – raw link do repo.
  const RAW = 'https://raw.githubusercontent.com/Harkryn/Dodatki/main/assets/tamahagane/';
  // Tampermonkey zwraca grafiki jako adresy data: (cały plik w base64). Wklejone do CSS w wielu regułach robiły z arkusza
  // ~1,5 MB tekstu, który przeglądarka parsowała przy każdej zmianie – stąd lagi przy wczytywaniu. Każdą grafikę
  // zamieniamy raz na krótki adres blob: (synchronicznie, przed zbudowaniem CSS).
  const SIG = new Map();   // adres grafiki → rozmiar pliku (podpis do pamięci podręcznej: zmiana pliku = nowe liczenie)
  const toBlobUrl = (u) => {
    if (!u || u.slice(0, 5) !== 'data:') return u;
    try {
      const i = u.indexOf(','), meta = u.slice(5, i), body = u.slice(i + 1);
      const bin = /;base64/i.test(meta) ? atob(body) : decodeURIComponent(body);
      const arr = new Uint8Array(bin.length);
      for (let k = 0; k < bin.length; k++) arr[k] = bin.charCodeAt(k);
      let type = meta.split(';')[0];
      if (!/^image\//.test(type)) type = 'image/webp';
      const url = URL.createObjectURL(new Blob([arr], { type }));
      SIG.set(url, arr.length);
      return url;
    } catch (e) { return u; }
  };
  const res = (name, file) => {
    try { if (typeof GM_getResourceURL === 'function') { const u = GM_getResourceURL(name); if (u) return toBlobUrl(u); } } catch (e) { /* brak zasobu */ }
    return RAW + file;
  };
  const IMG = {
    liquid: res('tmgLiquid', 'ciecz-orba.webp'),  // 256×256, kafel bez szwów: płynny żar w czarnej wodzie (ciecz orba HP)
    bar: res('tmgBar', 'pasek-tlo.webp'),         // 107×120, kafel bez szwów: malowany czarny lakier belki
    slot: res('tmgSlot', 'ramka-slotu.webp'),     // 74×80, ramka slotu: poszarpane żelazo z żarem
    ring: res('tmgRing', 'rama-orba.webp'),       // 248×264, rama orba: pierścień z chmurami, pęknięcia z żarem, rogi
    separator: res('tmgSeparator', 'separator.webp'), // 50×120, czerwone pociągnięcie pędzla sumi-e
    gold: res('tmgGold', 'ikona-zlota.webp'),         // 64×51, stos monet koban
    tears: res('tmgTears', 'ikona-smoczych-lez.webp'), // 47×64, czerwony kryształ łzy z ogniem
    plate: res('tmgPlate', 'rama-tabliczki.webp'),     // 600×205, rama górnej tabliczki (gniazda z ogniem na końcach) – styl „klasyczna”
    plateChmury: res('tmgPlateChmury', 'rama-tabliczki-chmury.webp'), // 679×202, smukła belka, zwoje chmur na końcach
    plateSzpice: res('tmgPlateSzpice', 'rama-tabliczki-szpice.webp'), // 1196×247, wąska rama z długimi szpicami, lawa u góry
    plateRogi: res('tmgPlateRogi', 'rama-tabliczki-rogi.webp'),       // 535×246, lakier w okuciu, demonie rogi z ogniem
    plateHabaki: res('tmgPlateHabaki', 'rama-tabliczki-habaki.webp'), // 999×272, stalowa belka, mosiężne obejmy, żarzące się końce
    winFrame: res('tmgWinFrame', 'okno-rama.webp'),    // 256×258, rama okien: kamienie z lawą, kolce w narożnikach (9-slice, wycinek 32)
    winTitle: res('tmgWinTitle', 'okno-tytul.webp'),   // 300×130, tytuł okna: żelazna płytka z lawą, zakrzywione kolce na końcach (końce 62 px)
    button: res('tmgButton', 'przycisk.webp'),         // 150×78, przycisk: czarny lakier w kutej oprawie z nitami (9-slice, wycinek 22)
    column: res('tmgColumn', 'kolumna-tlo.webp'),      // 384×384, dół kolumn: czarne drewno, czerwony dym (góra miękko wygaszona)
    colTile: res('tmgColTile', 'kolumna-kafel.webp'),  // 384×150, kafel drewna powtarzany w pionie nad dołem kolumny (bez szwu)
    hudBtn: res('tmgHudBtn', 'guzik-hud.webp'),        // 512×128, rama guzika HUD w 4 obrotach (rombowy nit: dół, góra, lewo, prawo)
    premIcons: res('tmgPremIcons', 'premium-ikony.webp'), // 288×216, 12 ikon sklepu Premium (siatka 4×3 po 72 px): żelazo i żar
    awning: res('tmgAwning', 'markiza.webp'),         // 542×44, markiza sklepu: kute płyty z lawą i rząd kolców (pas + jego odbicie, powtarzany)
    frameThin: res('tmgFrameThin', 'ramka-cienka.webp'), // 128×131, cienka rama: kute żelazo z linią żaru (9-slice, wycinek 9 10 10 9)
    toggle: res('tmgToggle', 'przelacznik.webp'),      // 64×64, tsuba z żelaza z płomiennymi wycięciami (przełącznik motywu)
    medal: res('tmgMedal', 'medalion-pvp.webp'),       // 48×61, medalion PvP: żelazny pierścień z lawą i haczykiem; otwór (23.5, 36) r 13.75
    underline: res('tmgUnderline', 'podkreslenie.webp'), // 400×22, podkreślenie: włoskowate pęknięcie z magmą, wygaszone końce
    tipFrame: res('tmgTipFrame', 'tooltip-rama.webp'), // 256×255, rama tooltipa: kamień, lawa, kolce (9-slice 40, wnętrze od 29 px)
    tipBg: res('tmgTipBg', 'tooltip-tlo.webp')         // 640×480, tło tooltipa: czarny lakier, smugi dymu i przygaszone chmury (rozciągane, bez powtórzeń)
  };
  // Gotowe (statyczne) przebarwienia ramy, tła i podkreśleń tooltipów dla każdej rangi – kolor od razu po najechaniu,
  // bez liczenia w przeglądarce. IMG.tip_her, IMG.bg_her, IMG.ul_her itd. (legenda: domyślny pomarańcz).
  for (const rk of ['premium', 'common', 'uniupg', 'her', 'upgraded', 'leg', 'art']) {
    IMG['tip_' + rk] = res('tmg_tip_' + rk, `tooltip-rama-${rk}.webp`);
    IMG['bg_' + rk] = res('tmg_bg_' + rk, `tooltip-tlo-${rk}.webp`);
    IMG['ul_' + rk] = res('tmg_ul_' + rk, `podkreslenie-${rk}.webp`);
  }

  const svgUrl = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;

  /* ─────────────────────────────────────────────────────────────────────────
   * GRAFIKI WEKTOROWE (rysowane w kodzie, ostre w każdej skali)
   * ───────────────────────────────────────────────────────────────────────── */


  // Lupa pól wyszukiwania
  const SEARCH_ICON = svgUrl(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><circle cx='6.5' cy='6.5' r='4.6' fill='none' stroke='#8f8478' stroke-width='1.8'/>` +
    `<path d='M10 10l4.2 4.2' stroke='#9e1b1b' stroke-width='2.2' stroke-linecap='round'/></svg>`);

  /* =====================================================================
   * === ZMIENNE ===
   * Przewaga czerni (ciepłe warstwy paneli), ciemna czerwień tylko na akcentach,
   * jasna czerwień oszczędnie, mosiądz rzadko. Tekst w kolorze papieru washi.
   * Kontrast: #e6dccf na #0a0707 ≈ 15:1, przygaszony #8f8478 ≈ 5,4:1 (WCAG AA).
   * ===================================================================== */
  const cssVars = `
:root {
  --tmg-k0: #050404;
  --tmg-k1: #0a0707;
  --tmg-k2: #0f0b0b;
  --tmg-k3: #16100f;            /* podniesiona płytka, aktywna zakładka */
  --tmg-edge: #1d1614;          /* krawędź lakieru */
  --tmg-edge-hi: #291e1c;
  --tmg-r1: #5c0d0d;
  --tmg-r2: #7a1212;
  --tmg-r3: #9e1b1b;
  --tmg-hi: #c42a2a;            /* tylko najważniejsze */
  --tmg-gold: #8a6a3a;          /* okucia, bardzo rzadko */
  --tmg-text: #e6dccf;          /* papier washi */
  --tmg-dim: #8f8478;
  --tmg-ember: 0 0 8px rgb(196 42 42 / .45), 0 0 2px rgb(196 42 42 / .6);   /* żarzący się węgiel */
  /* połysk lakieru urushi: miękkie światło z góry, głęboka czerń niżej */
  --tmg-urushi: linear-gradient(170deg, rgb(255 235 220 / .035) 0, rgb(255 235 220 / 0) 38%),
                linear-gradient(rgb(10 7 7 / .65), rgb(5 4 4 / .88)),
                url("${IMG.bar}") 0 0 / auto 90px repeat;
  --tmg-frame: url("${IMG.winFrame}");   /* kamienie z pęknięciami pełnymi lawy, kolce w narożnikach (9-slice, wycinek 32) */
  --tmg-frame-thin: url("${IMG.frameThin}");
  --tmg-brush: url("${IMG.underline}");      /* podkreślenie: pęknięcie z magmą */
  --tmg-brush-dim: url("${IMG.underline}");
}
`;

  /* =====================================================================
   * === BAZOWE (cała strona gry NI: zaznaczenie, scrollbary, pola, przełączniki) ===
   * ===================================================================== */
  const cssBase = `
${N} ::selection { background: var(--tmg-r2); color: #fff; }
${N} * { scrollbar-color: var(--tmg-edge-hi) var(--tmg-k0); }
${N} ::-webkit-scrollbar { width: 8px; height: 8px; }
${N} ::-webkit-scrollbar-track { background: var(--tmg-k0); }
${N} ::-webkit-scrollbar-thumb { background: linear-gradient(90deg, var(--tmg-edge), var(--tmg-edge-hi), var(--tmg-edge)); border: 1px solid #000; border-radius: 4px; }
${N} ::-webkit-scrollbar-thumb:hover { background: var(--tmg-r2); }
${N} ::-webkit-scrollbar-corner { background: var(--tmg-k0); }

/* suwaki gry (własne, nie natywne): rowek z czarnego lakieru, uchwyt jak płytka zbroi */
${N} .scrollbar-wrapper .track { background: var(--tmg-k0) !important; box-shadow: inset 0 0 0 1px var(--tmg-edge); }
${N} .scrollbar-wrapper .handle {
  background: linear-gradient(90deg, #080606, var(--tmg-edge-hi) 50%, #080606) !important;
  box-shadow: 0 0 0 1px #000, inset 0 1px 0 rgb(255 235 220 / .06) !important;
  border-radius: 2px;
}
${N} .scrollbar-wrapper .handle:hover { background: linear-gradient(90deg, #120404, var(--tmg-r2) 50%, #120404) !important; }

/* pola tekstowe: czarna wnęka, karetka i obrys przy fokusie w czerwieni */
${N} input[type="text"], ${N} input[type="number"], ${N} input[type="search"], ${N} input[type="password"],
${N} input:not([type]), ${N} textarea, ${N} select {
  background-color: var(--tmg-k0) !important;
  color: var(--tmg-text) !important;
  border-color: var(--tmg-edge-hi) !important;
  caret-color: var(--tmg-hi);
}
${N} input:focus, ${N} textarea:focus, ${N} select:focus, ${N} [contenteditable="true"]:focus {
  outline: none !important;
  border-color: var(--tmg-r3) !important;
  box-shadow: 0 0 0 1px var(--tmg-r2), 0 0 6px rgb(158 27 27 / .35) !important;
}
${N} input::placeholder, ${N} textarea::placeholder { color: var(--tmg-dim) !important; opacity: 1; }

/* pola wyszukiwania */
${N} .search-component {
  border-style: solid !important;
  border-color: transparent !important;
  border-image: var(--tmg-frame-thin) 9 10 10 9 / 4px / 0 round !important;
  background: ${SEARCH_ICON} 8px 50% / 12px 12px no-repeat, var(--tmg-k0) !important;
  background-clip: border-box !important;
  background-origin: border-box !important;
  box-shadow: inset 0 0 8px rgb(0 0 0 / .8);
}

/* przełączniki (c-checkbox) */
${N} .c-checkbox__label::before {
  background: var(--tmg-k0) !important;
  border-color: var(--tmg-edge-hi) !important;
  box-shadow: inset 0 1px 3px #000 !important;
  border-radius: 2px;
}
${N} .c-checkbox__label:hover::before { border-color: var(--tmg-r3) !important; }
${N} .c-checkbox input:checked + .c-checkbox__label::before {
  background: linear-gradient(var(--tmg-r3), var(--tmg-r1)) !important;
  border-color: var(--tmg-hi) !important;
  box-shadow: var(--tmg-ember) !important;
}

/* listy z grupami (ustawienia, rzemiosło): wybrana pozycja z czerwoną kreską */
${N} .one-item-on-divide-list.active {
  background: linear-gradient(90deg, rgb(122 18 18 / .3), transparent 80%) !important;
  box-shadow: inset 2px 0 0 var(--tmg-r3);
}
${N} .one-item-on-divide-list:not(.active):hover { background: linear-gradient(90deg, rgb(122 18 18 / .14), transparent 80%) !important; }

/* tabele (c-table) */
${N} .c-table th {
  background: linear-gradient(var(--tmg-k3), var(--tmg-k1)) !important;
  border-color: var(--tmg-edge) !important;
  box-shadow: inset 0 -1px 0 var(--tmg-r2);
  color: var(--tmg-text) !important;
  text-shadow: 0 1px 2px #000;
}
${N} .c-table td, ${N} .c-table tr, ${N} .c-table table { border-color: var(--tmg-edge) !important; }
${N} .c-table td { background-color: rgb(5 4 4 / .55); }

/* tekst rozjaśniony przez skaner czytelności (ciemny tekst z dawnego pergaminu) */
${N} .tmg-lt { color: var(--tmg-c) !important; }
`;

  /* =====================================================================
   * === OKNA (zwykłe, przezroczyste, dymki, komunikaty, wspólne panele, przyciski) ===
   * ===================================================================== */
  const cssWindows = `
/* --- okno zwykłe: skrzynia z czarnego lakieru w ramie z lamelkowych płytek i czerwonego sznura,
   mosiężne okucia w narożnikach. border-width zostaje 0 – układ okna gry bez zmian (outset 4 px). --- */
${W} {
  border-image: var(--tmg-frame) 32 / 12px / 6px round !important;
  border-radius: 0;
  background:
    var(--tmg-urushi) !important;
  background-clip: border-box !important;
  box-shadow: 0 0 0 4px rgb(0 0 0 / .55), 0 12px 30px rgb(0 0 0 / .85) !important;
  color: var(--tmg-text);
}
${W} > .content { background: transparent !important; color: var(--tmg-text); }

/* tytuł: malowana żelazna płytka z lawą i zakrzywionymi kolcami na końcach (okno-tytul.webp, 9-slice w poziomie);
   oryginalna czcionka gry */
${W} .header-label-positioner .header-label {
  background: none !important;
  border-style: solid !important;
  border-width: 0 !important;
  background: none !important;
  border-image: url("${IMG.winTitle}") 0 62 fill / 0 18px / 5px 18px stretch !important;
  box-shadow: none !important;
}
${W} .header-label-positioner .header-label .left-decor,
${W} .header-label-positioner .header-label .right-decor { background: none !important; }
${W} .header-label-positioner .header-label .text {
  color: var(--tmg-text) !important;
  letter-spacing: .05em;
  text-shadow: 0 1px 0 #000, 0 0 6px rgb(0 0 0 / .9) !important;
}

/* zamknięcie: mała tsuba z „×”, przy najechaniu żarzy się czerwienią */
${W} .close-button-corner-decor { background: none !important; }
${W} .close-button-corner-decor .close-button {
  background: radial-gradient(circle, var(--tmg-k2) 52%, var(--tmg-gold) 54% 60%, #000 62% 66%, transparent 68%) !important;
  border-radius: 50%;
  filter: saturate(.8) brightness(.85);
}
${W} .close-button-corner-decor .close-button::after {
  content: "×";
  position: absolute; inset: 0;
  display: flex; align-items: center; justify-content: center;
  color: var(--tmg-dim); font: bold 14px/1 sans-serif;
  pointer-events: none;
}
${W} .close-button-corner-decor .close-button:hover {
  filter: none;
  background: radial-gradient(circle, var(--tmg-k2) 52%, var(--tmg-r3) 54% 60%, #000 62% 66%, transparent 68%) !important;
  box-shadow: var(--tmg-ember);
}
${W} .close-button-corner-decor .close-button:hover::after { color: var(--tmg-text); }

/* drobne ikony okien (przezroczystość, zwijanie, informacja): przygaszone, przy najechaniu ciepły żar */
${N} .border-window .increase-opacity,
${N} .border-window .collapse,
${N} .dialogue-window .increase-opacity,
${N} .info-icon { filter: grayscale(1) brightness(.85); }
${N} .border-window .increase-opacity:hover,
${N} .border-window .collapse:hover,
${N} .dialogue-window .increase-opacity:hover,
${N} .info-icon:hover { filter: grayscale(1) sepia(1) hue-rotate(-30deg) saturate(3) brightness(.95); }

/* zakładki w oknach: płytki lakieru, aktywna z pęknięciem z magmą pod spodem */
${N} .border-window .card,
${N} .interface-element-card-background,
${N} .interface-element-card-background-stretch {
  border-color: transparent !important;
  border-image: none !important;
  background: linear-gradient(var(--tmg-k2), var(--tmg-k0)) !important;
  box-shadow: inset 0 0 0 1px var(--tmg-edge), inset 0 1px 0 rgb(255 235 220 / .04) !important;
  color: var(--tmg-dim) !important;
}
${N} .border-window .card:hover { color: var(--tmg-text) !important; }
${N} .border-window .card.active,
${N} .interface-element-active-card-background,
${N} .interface-element-active-card-background-stretch,
${N} .interface-element-active-card-border-image {
  border-color: transparent !important;   /* bez tego ramka brała kolor tekstu */
  border-image: none !important;
  background: var(--tmg-brush) center bottom 1px / 86% 7px no-repeat, linear-gradient(var(--tmg-k3), var(--tmg-k1)) !important;
  box-shadow: inset 0 0 0 1px var(--tmg-edge-hi), inset 0 1px 0 rgb(255 235 220 / .06) !important;
  color: var(--tmg-text) !important;
}

/* --- okna przezroczyste (minimapa, obserwowane zadania, zegar…): półprzezroczysty lakier w cienkiej ramie --- */
${N} .border-window.transparent .border-image {
  background: rgb(5 4 4 / .78) !important;
  border-style: solid;
  border-width: 0;
  border-image: var(--tmg-frame-thin) 9 10 10 9 / 4px / 0 round !important;
  box-shadow: 0 0 0 1px #000, 0 6px 16px rgb(0 0 0 / .7) !important;
}
${N} .border-window.transparent .header-label .text {
  color: var(--tmg-text) !important;
  text-shadow: 0 1px 2px #000 !important;
  letter-spacing: .04em;
}

/* --- małe okna podpowiedzi (tip-window) --- */
${N} .border-window.tip-window {
  border-style: solid !important;
  border-image: var(--tmg-frame-thin) 9 10 10 9 / 4px / 0 round !important;
  background: rgb(10 7 7 / .96) !important;
  background-clip: border-box !important;
  box-shadow: 0 0 0 1px #000, 0 6px 16px rgb(0 0 0 / .7) !important;
}
${N} .border-window.tip-window .content { background: transparent !important; color: var(--tmg-text); }
${N} .border-window.tip-window .header-label-positioner .header-label { background: none !important; }
${N} .border-window.tip-window .header-label-positioner .header-label .left-decor,
${N} .border-window.tip-window .header-label-positioner .header-label .right-decor { background: none !important; }

/* --- okno komunikatu (mAlert): pergamin → lakier --- */
${N} .border-window.mAlert .paper-background,
${N} .border-window.mAlert-mobile-layer .paper-background {
  background: rgb(10 7 7 / .97) !important;
  box-shadow: inset 0 0 0 1px var(--tmg-edge), inset 0 0 18px rgb(0 0 0 / .7);
}

/* --- dymki nad postaciami (bubbledialog) – TODO: zweryfikuj selektor --- */
${N} .bubbledialog .bg-layer .top-frame,
${N} .bubbledialog .bg-layer .bottom-frame,
${N} .bubbledialog .bg-layer .left-frame,
${N} .bubbledialog .bg-layer .right-frame { background: none !important; }
${N} .bubbledialog .bg-layer {
  border-style: solid;
  border-width: 0;
  border-image: var(--tmg-frame-thin) 9 10 10 9 / 4px / 0 round !important;
  background: rgb(10 7 7 / .95) !important;
}

/* --- wspólne panele wnętrz okien (interface-element-*): lakier w cienkiej ramie --- */
${N} .interface-element-middle-1-background,
${N} .interface-element-middle-1-background-stretch,
${N} .interface-element-middle-2-background,
${N} .interface-element-middle-2-background-stretch,
${N} .interface-element-middle-3-background,
${N} .interface-element-middle-3-background-stretch,
${N} .interface-element-middle-4-background,
${N} .interface-element-wood-box-background {
  border-style: solid !important;
  border-color: transparent !important;
  border-image: var(--tmg-frame-thin) 9 10 10 9 / 4px / 0 round !important;
  background: rgb(10 7 7 / .94) !important;
  background-clip: border-box !important;
  box-shadow: inset 0 0 16px rgb(0 0 0 / .7);
  color: var(--tmg-text);
}
${N} .interface-element-background-color-1,
${N} .interface-element-background-color-2,
${N} .interface-element-background-color-3 { background: var(--tmg-k1) !important; color: var(--tmg-text); }
${N} .interface-element-green-box-background,
${N} .interface-element-green-box-background-stretch {
  background: linear-gradient(90deg, var(--tmg-k0), #140808 30%, #140808 70%, var(--tmg-k0)) !important;
  box-shadow: inset 0 0 0 1px var(--tmg-edge);
}
/* nagłówki sekcji i paski: czarny pas z podkreśleniem – pęknięciem z magmą */
${N} .interface-element-header-1-background,
${N} .interface-element-header-1-background-stretch,
${N} .interface-element-table-header-1-background,
${N} .interface-element-header-2-background,
${N} .interface-element-header-2-background-stretch,
${N} .interface-element-header-3,
${N} .interface-element-table-header-3-background,
${N} .interface-element-bottom-bar-background,
${N} .interface-element-bottom-bar-background-stretch,
${N} .cards-header-wrapper .header-background-graphic,
${N} .trade-window header .h_background .middle {
  border-image: none !important;
  border-color: transparent !important;
  background:
    var(--tmg-brush-dim) center bottom / 92% 6px no-repeat,
    linear-gradient(90deg, transparent, rgb(15 11 11 / .95) 18%, rgb(15 11 11 / .95) 82%, transparent) !important;
  box-shadow: none !important;
}
${N} .trade-window header .h_background .left,
${N} .trade-window header .h_background .right { background: none !important; }
${N} .interface-element-header-1 { color: var(--tmg-text); }
${N} .interface-element-line-1-background { background: var(--tmg-brush-dim) center / 100% 100% no-repeat !important; }
${N} .interface-element-one-black-tile { background: linear-gradient(var(--tmg-k1), var(--tmg-k0)) !important; }
${N} .interface-element-one-gray-tile { background: linear-gradient(var(--tmg-k2), var(--tmg-k1)) !important; }
${N} .interface-element-box-shadow-2 { box-shadow: inset 0 0 0 1px var(--tmg-edge), inset 0 0 14px #000 !important; }
${N} .interface-element-border-window-frame,
${N} .additional-skill-panel .graphics .additional-skill-panel-border {
  border-style: solid !important;
  border-image: var(--tmg-frame) 32 / 10px / 0 round !important;
}
${N} .interface-element-vertical-wood {
  border-style: solid !important;
  border-color: transparent !important;
  border-image: var(--tmg-frame-thin) 9 10 10 9 / 0 3px / 0 round !important;
  background: var(--tmg-k0) !important;
  background-clip: border-box !important;
}

/* --- przyciski tekstowe: czarny lakier w kutej żelaznej oprawie z nitami, u dołu żar (przycisk.webp, 9-slice).
   Najechanie – żar mocniej (jaśniej + czerwona poświata). Kolory gry z innym znaczeniem (złoto, smocze łzy,
   czerwony, niebieski) zostają jako przygaszona barwa. --- */
${N} .button.green:not(.background-gold):not(.background-draconite),
${N} .button.purple:not(.green) {
  border-style: solid !important;
  border-image: url("${IMG.button}") 22 fill / 6px / 0 stretch !important;
  background: none !important;
  box-shadow: 0 1px 3px rgb(0 0 0 / .7) !important;
}
${N} .button.purple:not(.green) { box-shadow: 0 0 0 1px rgb(110 60 140 / .55), 0 1px 3px rgb(0 0 0 / .7) !important; }
${N} .button.green::before, ${N} .button.purple::before { box-shadow: none !important; background: none !important; }
${N} .button .label { color: var(--tmg-text) !important; text-shadow: 0 1px 2px #000, 0 0 3px #000; }
${N} .button.green:not(.background-gold):not(.background-draconite):not(.disable):not(.no-hover):hover,
${N} .button.purple:not(.green):not(.disable):hover {
  filter: brightness(1.2) saturate(1.15);
  box-shadow: var(--tmg-ember) !important;
}
${N} .button.red { filter: saturate(.75) brightness(.85); }
${N} .button.disable { filter: grayscale(.7) brightness(.65); }
`;

  /* =====================================================================
   * === CZAT ===
   * Pod wiadomościami prawie nieprzezroczysta czerń (#050404 / 93%): kolory kanałów zostają z gry,
   * tekst washi ma kontrast ~15:1, przygaszone znaczniki czasu ~5:1 (WCAG AA).
   * ===================================================================== */
  const cssChat = `
${N} .interface-layer > .left-column.main-column,
${N} .new-chat-window { background: linear-gradient(rgb(5 4 4 / .25), rgb(5 4 4 / .25)), url("${IMG.column}") center bottom / 100% auto no-repeat, url("${IMG.colTile}") center top / 100% auto repeat-y, var(--tmg-k0) !important; }
/* listwy kolumn: pionowa belka czarnego lakieru z czerwonym sznurem pośrodku */
${N} .interface-layer > .left-column.main-column > .border,
${N} .interface-layer > .right-column.main-column > .border {
  background:
    linear-gradient(90deg, transparent 45%, var(--tmg-r1) 45% 55%, transparent 55%),
    linear-gradient(90deg, #000, var(--tmg-edge-hi) 30%, var(--tmg-k2) 50%, var(--tmg-edge-hi) 70%, #000) !important;
  border-image: none !important;
}
/* wiadomości */
${N} .new-chat-window .chat-message-wrapper {
  background: radial-gradient(ellipse 120% 70px at 50% 0, rgb(122 18 18 / .1), transparent), rgb(5 4 4 / .93) !important;
  border-top-color: var(--tmg-edge) !important;
  border-bottom-color: var(--tmg-edge) !important;
  box-shadow: inset 0 0 14px 2px rgb(0 0 0 / .85) !important;
}
${N} .new-chat-window .new-chat-message { text-shadow: 0 1px 1px rgb(0 0 0 / .95); }
${N} .new-chat-window .new-chat-message .ts-section { color: var(--tmg-dim) !important; }
${N} .new-chat-window .new-chat-message .author-section.click-able:hover { text-decoration: underline; text-decoration-color: var(--tmg-r3); }
/* pasek zakładek kanałów: lakier, pod nim pęknięcie z magmą */
${N} .new-chat-window .chat-channel-card-wrapper {
  background: var(--tmg-brush-dim) center bottom / 96% 6px no-repeat, linear-gradient(var(--tmg-k2), var(--tmg-k0)) !important;
  border-image: none !important;
  box-shadow: 0 2px 6px rgb(0 0 0 / .8);
}
${N} .new-chat-window .chat-channel-card { background: none !important; border-color: transparent !important; box-shadow: none !important; }
${N} .new-chat-window .chat-channel-card .chat-channel-card-icon {
  filter: grayscale(1) sepia(.25) brightness(.6);
  transition: filter .2s ease;
}
${N} .new-chat-window .chat-channel-card:hover .chat-channel-card-icon { filter: grayscale(1) sepia(.3) brightness(.95); }
${N} .new-chat-window .chat-channel-card.active {
  background: var(--tmg-brush) center bottom 1px / 80% 6px no-repeat !important;
}
${N} .new-chat-window .chat-channel-card.active .chat-channel-card-icon {
  filter: grayscale(1) sepia(.35) brightness(1.15) drop-shadow(0 0 3px rgb(196 42 42 / .55));
}
${N} .new-chat-window .chat-channel-card.channel-disabled .chat-channel-card-icon { filter: grayscale(1) brightness(.28); }
/* licznik nieprzeczytanych – jedno z niewielu miejsc z jasną czerwienią (#fff na #c42a2a ≈ 5:1) */
${N} .new-chat-window .chat-channel-not-read-counter {
  background: var(--tmg-hi) !important;
  color: #fff !important;
  box-shadow: 0 0 0 1px #000, 0 0 6px rgb(196 42 42 / .6);
}
/* pasek pod wiadomościami i pole wpisywania */
${N} .new-chat-window .chat-input-wrapper {
  background: linear-gradient(var(--tmg-k2), var(--tmg-k0)) !important;
  box-shadow: inset 0 1px 0 var(--tmg-r1) !important;
}
${N} .new-chat-window .chat-input-wrapper .chat-info-wrapper,
${N} .new-chat-window .chat-input-wrapper .chat-config-wrapper { filter: grayscale(1) sepia(.3) brightness(.8); }
${N} .new-chat-window .chat-input-wrapper .chat-info-wrapper:hover,
${N} .new-chat-window .chat-input-wrapper .chat-config-wrapper:hover { filter: grayscale(1) sepia(1) hue-rotate(-30deg) saturate(3) brightness(.95); }
${N} .new-chat-window .magic-input-wrapper { padding: 0 4px 4px; }
${N} .new-chat-window .magic-input {
  background: var(--tmg-k0) !important;
  border-style: solid !important;
  border-width: 0 !important;
  border-image: var(--tmg-frame-thin) 9 10 10 9 / 4px / 0 round !important;
  color: var(--tmg-text) !important;
  caret-color: var(--tmg-hi);
}
${N} .new-chat-window .magic-input-placeholder { color: var(--tmg-dim) !important; }
/* menu kanału (lista wyboru nad polem) i powiadomienia czatu */
${N} .new-chat-window .control-wrapper .card-list,
${N} .new-chat-window .menu-card {
  background: rgb(10 7 7 / .97) !important;
  box-shadow: 0 0 0 1px #000, inset 0 0 0 1px var(--tmg-edge) !important;
  color: var(--tmg-text) !important;
}
${N} .new-chat-window .chat-notification { text-shadow: 0 1px 2px #000; }
`;

  /* =====================================================================
   * === EKWIPUNEK (prawa kolumna, postać, torby, sloty, statystyki, sklep, przyciski HUD) ===
   * Ikony przedmiotów i ramki rzadkości w slotach zostają nietknięte.
   * ===================================================================== */
  const cssInventory = `
${N} .interface-layer > .right-column.main-column { background: linear-gradient(rgb(5 4 4 / .25), rgb(5 4 4 / .25)), url("${IMG.column}") center bottom / 100% auto no-repeat, url("${IMG.colTile}") center top / 100% auto repeat-y, var(--tmg-k0) !important; }
${N} .interface-element-grid-border,
${N} .interface-element-grid-border-light {
  outline-color: var(--tmg-k0) !important;
  box-shadow: 0 0 0 1px var(--tmg-edge), 0 0 0 2px #000 !important;
}
${N} .interface-layer .equipment-outline-2,
${N} .interface-layer .equipment-outline-3 { background-color: var(--tmg-edge) !important; }

/* siatka slotów (torba, sklep, skrzynie): wklęsłe komórki z czarnego lakieru, kratka w bardzo ciemnej czerwieni
   (wzór co 33 px jak siatka gry) */
${N} .interface-element-item-slot-grid-stretch,
${N} .interface-element-one-item-slot-background-to-repeat {
  filter: none !important;
  background-color: var(--tmg-k0) !important;
  background-image:
    linear-gradient(90deg, transparent 32px, #2a0a0a 32px),
    linear-gradient(transparent 32px, #2a0a0a 32px),
    radial-gradient(circle at 50% 40%, #120d0d, #070505 70%) !important;
  background-size: 33px 33px !important;
  background-repeat: repeat !important;
}
/* połysk lakieru przesuwa się powoli po liniach siatki (jak w Dark Gothic, tu w ciemnej czerwieni) */
${N} .interface-element-item-slot-grid-stretch::after {
  content: "";
  position: absolute; inset: 0;
  pointer-events: none;
  background: linear-gradient(115deg, transparent 42%, rgb(158 27 27 / .55) 50%, transparent 58%) 0 0 / 300% 100% no-repeat;
  --tmg-grid-mask:
    linear-gradient(90deg, transparent 32px, #000 32px) 0 0 / 33px 33px,
    linear-gradient(transparent 32px, #000 32px) 0 0 / 33px 33px;
  -webkit-mask: var(--tmg-grid-mask);
  mask: var(--tmg-grid-mask);
  animation: tmg-shine 11s steps(100) infinite;   /* ~15 klatek/s w czasie przejścia połysku */
}
${N} .interface-element-one-item-slot-2 {
  background: radial-gradient(circle at 50% 40%, #120d0d, var(--tmg-k0) 75%) !important;
  border-color: var(--tmg-edge) !important;
  outline-color: #000 !important;
  box-shadow: inset 0 0 8px #000 !important;
}

/* ekwipunek, przełącznik toreb, torba: ramy z płytek zbroi (wysunięte o 4 px – sloty nie są zasłonięte) */
${N} .interface-layer > .right-column.main-column .equipment-wrapper,
${N} .interface-layer > .right-column.main-column .bags-navigation-bg,
${N} .interface-layer > .right-column.main-column .inventory-grid-bg {
  border-style: solid !important;
  border-width: 0 !important;
  border-image: var(--tmg-frame-thin) 9 10 10 9 / 4px / 4px round !important;
  box-shadow: 0 0 0 4px rgb(5 4 4 / .95), 0 4px 12px 4px rgb(0 0 0 / .7) !important;
  outline: none !important;
}
${N} .interface-layer > .right-column.main-column .equipment-wrapper-outline {
  background: none !important; box-shadow: none !important; border-color: transparent !important;
}
/* sloty postaci: osobne wnęki z cienką czerwoną krawędzią od dołu (jak sznur pod płytką) */
${N} .interface-layer > .right-column.main-column .equipment-wrapper .eq-slot.interface-element-one-item-slot-background-to-repeat {
  background: radial-gradient(circle at 50% 40%, #140e0d, #060404 72%) !important;
  background-size: auto !important;
  box-shadow: inset 0 0 0 1px var(--tmg-edge), inset 0 2px 6px #000, inset 0 -1px 0 rgb(122 18 18 / .45) !important;
  border-radius: 2px;
}
${N} .interface-layer > .right-column.main-column .bags-navigation-bg .bag-slot-wrapper {
  background: radial-gradient(circle at 50% 40%, #140e0d, #060404 75%) !important;
  box-shadow: inset 0 0 0 1px var(--tmg-edge) !important;
}
${N} .interface-layer > .right-column.main-column .bags-navigation .item.bag.active {
  box-shadow: 0 0 0 1px #000, 0 0 0 2px var(--tmg-r3), 0 0 8px rgb(196 42 42 / .45) !important;
  border-radius: 2px;
}

/* panel statystyk: lakier w cienkiej ramie, „STATS” pędzlem, wiersze rozdzielone pęknięciem z magmą.
   Kolory odporności (ogień, zimno…) zostają z gry. */
${N} .interface-layer .stats-wrapper {
  background: var(--tmg-urushi) !important;
  border-style: solid !important;
  border-width: 0 !important;
  border-image: var(--tmg-frame-thin) 9 10 10 9 / 4px / 0 round !important;
  box-shadow: 0 0 0 1px #000, 0 4px 12px rgb(0 0 0 / .8) !important;
  outline: none !important;
}
${N} .interface-layer .stats-wrapper .header-title-wrapper .interface-element-active-card-background-stretch {
  background: var(--tmg-brush) center bottom / 70% 6px no-repeat !important;
  border-image: none !important;
  box-shadow: none !important;
}
${N} .interface-layer .stats-wrapper .header-title {
  color: var(--tmg-text) !important;
  letter-spacing: .08em;
  text-shadow: 0 1px 2px #000 !important;
}
${N} .interface-layer .stats-wrapper .stats-list li { position: relative; }
${N} .interface-layer .stats-wrapper .stats-list li + li::before {
  content: ""; position: absolute; left: 2px; right: -26px; top: -2px; height: 4px;
  background: var(--tmg-brush-dim) left center / 100% 100% no-repeat;
  opacity: .6;
}
${N} .interface-layer .stats-wrapper .stats-list .stat-icon { filter: grayscale(1) sepia(.3) brightness(.95) drop-shadow(0 1px 1px #000); }
${N} .interface-layer .stats-wrapper .stats-list li:not(.resists) .value,
${N} .interface-layer .stats-wrapper .stats-list li:not(.resists) .value .stat { color: var(--tmg-text) !important; }
${N} .interface-layer .stats-wrapper .stats-list .value { text-shadow: 0 1px 2px #000, 0 0 3px #000 !important; }

/* --- sklep: markiza jako ciemnoczerwona kurtyna noren, pola kupna/sprzedaży jak torba --- */
/* markiza sklepu: malowane kute płyty z lawą i rząd kolców (markiza.webp, lawa się mieni) zamiast pasiastego daszka gry */
${N} .shop-wrapper .shop-background .canopy { filter: drop-shadow(0 3px 3px rgb(0 0 0 / .8)) !important; background: url("${IMG.awning}") 0 0 / auto 100% repeat-x !important; }
${N} .shop-wrapper .shop-background .paper-1,
${N} .shop-wrapper .shop-background .paper-2 { filter: grayscale(1) brightness(.18) !important; }
${N} .shop-wrapper .shop-info-wrapper,
${N} .shop-wrapper .shop-info-wrapper * { color: var(--tmg-dim) !important; text-shadow: 0 1px 2px #000; }
${N} .shop-wrapper .total-price { color: var(--tmg-text) !important; letter-spacing: .04em; }
${N} .shop-wrapper .shop-content .shop-balance::after { background: var(--tmg-edge) !important; }

/* --- okno łupów: wybrana decyzja (chcę / nie chcę / chcę bardzo) na zielono. Gra zapisuje wybór w data-state kafelka
   przedmiotu, a każdy przycisk ma ikonę z tą samą nazwą (.label.want/.not/.must) – dopasowanie po nich nie zależy
   od kolorów, które gra nadaje przyciskom. Niewybrane przyciski przygaszone. --- */
${N} .loot-window .loot-item-wrapper .button-holder .button {
  filter: brightness(.62) saturate(.5) !important;
}
${N} .loot-window .loot-item-wrapper[data-state="want"] .button-holder .button:has(.label.want),
${N} .loot-window .loot-item-wrapper[data-state="not"] .button-holder .button:has(.label.not),
${N} .loot-window .loot-item-wrapper[data-state="must"] .button-holder .button:has(.label.must) {
  filter: hue-rotate(118deg) saturate(1.5) brightness(1.2) !important;
  box-shadow: 0 0 0 1px #000, 0 0 9px rgb(70 210 100 / .7), inset 0 0 6px rgb(70 210 100 / .35) !important;
}

/* --- sklep: etykiety „Kup/Sprzedaj” jako mała płytka lakieru z pęknięciem z magmą pod spodem; złota skrzynia gry
   w stopce (premium-footer) zastąpiona malowaną skrzynią z żarem (ikona z premium-ikony.webp) --- */
${N} .shop-wrapper .label.interface-element-grid-border {
  background: var(--tmg-brush) center bottom / 100% 4px no-repeat, linear-gradient(var(--tmg-k2), var(--tmg-k0)) !important;
  border-color: transparent !important; box-shadow: 0 0 0 1px #000 !important;
  color: var(--tmg-text) !important; text-shadow: 0 1px 2px #000;
}
${N} .premium-footer__chest { background-image: none !important; position: relative; }
${N} .premium-footer__chest::before {
  content: ""; position: absolute; left: 50%; top: 50%; width: 60px; height: 60px; margin: -30px 0 0 -30px;
  background: url("${IMG.premIcons}") 0 0 / 240px 180px no-repeat;
  pointer-events: none;
}

/* --- okno Premium: kafelki kategorii zamiast zielonych pól ze złotą obwódką – malowana rama tooltipa
   (kamień, lawa przebarwiona na złoto: --tmg-tip-premium), ciemne wnętrze; złote ikony gry zostają. --- */
${N} .premium-item {
  background-color: #080505 !important;
  border-color: transparent !important;
  border-style: solid !important;
  border-image: var(--tmg-tip-premium, url("${IMG.tip_premium}")) 40 / 14px / 3px stretch !important;
  box-shadow: inset 0 0 16px rgb(0 0 0 / .85), 0 2px 5px rgb(0 0 0 / .75) !important;
  transition: filter .2s ease, box-shadow .2s ease;
}
${N} .premium-item:hover { filter: brightness(1.15); box-shadow: inset 0 0 16px rgb(0 0 0 / .85), 0 0 12px rgb(214 170 70 / .45) !important; }
${N} .premium-item .premium-text { color: var(--tmg-text) !important; text-shadow: 0 1px 2px #000, 0 0 4px #000; }
/* ikony kategorii: własne malowane (premium-ikony.webp, 72 px w siatce 4×3, wyświetlane 60 px) zamiast złotych ikon gry */
${N} .premium-item { background-image: none !important; }
${N} .premium-item::before {
  content: ""; position: absolute; left: 50%; top: 4px; width: 60px; height: 60px; margin-left: -30px;
  background: url("${IMG.premIcons}") 0 0 / 240px 180px no-repeat;
  pointer-events: none;
}
${N} .premium-item.chest::before { background-position: 0px 0px; }
${N} .premium-item.sales::before { background-position: -60px 0px; }
${N} .premium-item.stamina::before { background-position: -120px 0px; }
${N} .premium-item.potions::before { background-position: -180px 0px; }
${N} .premium-item.upgrades::before { background-position: 0px -60px; }
${N} .premium-item.gold-shop::before { background-position: -60px -60px; }
${N} .premium-item.blessing::before { background-position: -120px -60px; }
${N} .premium-item.teleports::before { background-position: -180px -60px; }
${N} .premium-item.pets::before { background-position: 0px -120px; }
${N} .premium-item.outfits::before { background-position: -60px -120px; }
${N} .premium-item.bags::before { background-position: -120px -120px; }
${N} .premium-item.boots::before { background-position: -180px -120px; }

/* --- tryb okienkowy (body[data-res]): zamiast windowModeBorder.png gry – malowana rama okien (kamienie z lawą,
   kolce w narożnikach), wysunięta 9 px na zewnątrz; ramka gry ma 7 px, więc układ zostaje. Tło dookoła gry: oryginalne, czarne (bez zmian motywu). --- */
${N} body[data-res] .game-window-positioner > .interface-layer {
  border-color: transparent !important;
  border-image: url("${IMG.winFrame}") 32 / 16px / 9px round !important;
}

/* --- przyciski HUD (widżety): malowana rama – kute żelazo z żarem w środku i rombowym nitem (guzik-hud.webp,
   arkusz 4 obrotów). Kolejne guziki mają nit z innej strony, więc rząd nie jest monotonny. Ikony gry
   przygaszone do koloru starego papieru, przy najechaniu żarzą się. Kolory stanów gry – jako łuna we wnętrzu. --- */
${N} .widget-button {
  background: url("${IMG.hudBtn}") 0 0 / 400% 100% no-repeat, #040202 !important;
  border-radius: 2px !important;
  box-shadow: 0 1px 3px rgb(0 0 0 / .8) !important;
}
${N} .widget-button:nth-child(4n+2) { background-position: 33.333% 0 !important; }
${N} .widget-button:nth-child(4n+3) { background-position: 66.667% 0 !important; }
${N} .widget-button:nth-child(4n+4) { background-position: 100% 0 !important; }
${N} .widget-button::before { box-shadow: none !important; }
${N} .widget-button .icon {
  filter: grayscale(1) sepia(.35) brightness(.95) drop-shadow(0 1px 0 #000) !important;
  opacity: .92;
}
${N} .widget-button:not(.disabled):hover { filter: brightness(1.18); box-shadow: 0 1px 3px rgb(0 0 0 / .8), var(--tmg-ember) !important; }
${N} .widget-button:not(.disabled):hover .icon,
${N} .widget-button.window-is-open .icon {
  filter: grayscale(1) sepia(.6) brightness(1.15) drop-shadow(0 1px 0 #000) drop-shadow(0 0 3px rgb(196 42 42 / .6)) !important;
  opacity: 1;
}
${N} .widget-button.green.window-is-open { box-shadow: 0 1px 3px rgb(0 0 0 / .8), inset 0 0 10px 4px rgb(196 42 42 / .35) !important; }
${N} .widget-button.red { box-shadow: 0 1px 3px rgb(0 0 0 / .8), inset 0 0 10px 4px rgb(196 42 42 / .5) !important; }
${N} .widget-button.blue { box-shadow: 0 1px 3px rgb(0 0 0 / .8), inset 0 0 10px 4px rgb(80 130 210 / .45) !important; }
${N} .widget-button.violet, ${N} .widget-button.blink-violet { box-shadow: 0 1px 3px rgb(0 0 0 / .8), inset 0 0 10px 4px rgb(150 90 200 / .45) !important; }
${N} .widget-button.disabled { filter: grayscale(.8) brightness(.55); }
`;

  /* =====================================================================
   * === TOOLTIPY ===
   * Karta z czarnego lakieru (#0a0707 / 97%) – tekst washi ~15:1, przygaszony ~5,4:1 (WCAG AA).
   * Kolor rzadkości (--tmg-rar, „r g b”) z klasy ramki ikony w nagłówku (t-…): obwódka, górna linia,
   * łuna i oprawa ikony. Nazwy i statystyki zachowują kolory gry. Zwykłe przedmioty – stonowana czerwień.
   * ===================================================================== */
  const cssTooltips = `
/* ranga przedmiotu: kolor łuny, a lawa w ramie i pęknięcia w środku przebarwione na ten kolor; zwykłe
   przedmioty – szare, wystygłe pęknięcia; legenda w kolorze ramki legendy z ustawień gry (wersje robi skrypt –
   lavaImage z tintem; zanim powstaną, zostaje czerwona lawa). Tooltipy bez przedmiotu zostają czerwone. */
/* porównanie przedmiotów: etykieta „Wyposażony” to mały tooltip (.own) przypięty nad tooltipem porównania (.cmp-tip) –
   dostaje cieńszą ramę i siedzi nad ramą porównania zamiast na niej */
${N} .tip-wrapper.cmp-tip > .tip-wrapper.own {
  top: -21px !important;
  z-index: 1 !important;
  border-image-width: 12px !important;
  border-image-outset: 6px !important;
  filter: drop-shadow(0 2px 4px #000) !important;
}
/* wszystkie tooltipy bez rangi (postacie, NPC, przyciski, zwykłe przedmioty) – szara, wystygła lawa */
${N} .tip-wrapper { --tmg-rar: 120 116 110; --tmg-brush-dim: var(--tmg-ul-common, url("${IMG.ul_common}")); }
${N} .tip-wrapper:has(.item-head) { --tmg-name: var(--tmg-text); --tmg-rar: 120 116 110; border-image-source: var(--tmg-tip-common, url("${IMG.tip_common}")) !important; background-image: var(--tmg-bg-common, url("${IMG.bg_common}")) !important; --tmg-brush-dim: var(--tmg-ul-common, url("${IMG.ul_common}")); }
${N} .tip-wrapper:has(.item-head .highlight.t-uniupg) { --tmg-name: rgb(var(--tmg-rar)); --tmg-rk: rgb(var(--tmg-rar)); --tmg-rar: 255 251 0; border-image-source: var(--tmg-tip-uniupg, url("${IMG.tip_uniupg}")) !important; background-image: var(--tmg-bg-uniupg, url("${IMG.bg_uniupg}")) !important; --tmg-brush-dim: var(--tmg-ul-uniupg, url("${IMG.ul_uniupg}")); }
${N} .tip-wrapper:has(.item-head .highlight.t-her) { --tmg-name: rgb(var(--tmg-rar)); --tmg-rk: rgb(var(--tmg-rar)); --tmg-rar: 56 184 235; border-image-source: var(--tmg-tip-her, url("${IMG.tip_her}")) !important; background-image: var(--tmg-bg-her, url("${IMG.bg_her}")) !important; --tmg-brush-dim: var(--tmg-ul-her, url("${IMG.ul_her}")); }
${N} .tip-wrapper:has(.item-head .highlight.t-upgraded) { --tmg-name: rgb(var(--tmg-rar)); --tmg-rk: rgb(var(--tmg-rar)); --tmg-rar: 255 89 175; border-image-source: var(--tmg-tip-upgraded, url("${IMG.tip_upgraded}")) !important; background-image: var(--tmg-bg-upgraded, url("${IMG.bg_upgraded}")) !important; --tmg-brush-dim: var(--tmg-ul-upgraded, url("${IMG.ul_upgraded}")); }
${N} .tip-wrapper:has(.item-head .highlight.t-leg) { --tmg-name: rgb(var(--tmg-rar-leg, 255 132 0)); --tmg-rk: rgb(var(--tmg-rar-leg, 255 132 0)); --tmg-rar: var(--tmg-rar-leg, 255 132 0); border-image-source: var(--tmg-tip-leg, url("${IMG.tip_leg}")) !important; background-image: var(--tmg-bg-leg, url("${IMG.bg_leg}")) !important; --tmg-brush-dim: var(--tmg-ul-leg, url("${IMG.ul_leg}")); }
${N} .tip-wrapper:has(.item-head .highlight.t-art) { --tmg-name: rgb(var(--tmg-rar)); --tmg-rk: rgb(var(--tmg-rar)); --tmg-rar: 225 64 70; border-image-source: var(--tmg-tip-art, url("${IMG.tip_art}")) !important; background-image: var(--tmg-bg-art, url("${IMG.bg_art}")) !important; --tmg-brush-dim: var(--tmg-ul-art, url("${IMG.ul_art}")); }
/* malowana rama (tooltip-rama.webp, 9-slice 40 w skali 0,5, krawędzie rozciągane – nic się nie powtarza):
   kamienie i żelazo z lawą, kolce w narożnikach. Pod nią malowane tło (tooltip-tlo.webp) na cały tooltip. Rama wysunięta o 14 px (outset), więc wnętrze grafiki zaczyna się tuż przy treści,
   a układ tooltipa się nie zmienia. Cień i łuna rzadkości przez drop-shadow – idą po kształcie ramy. */
${N} .tip-wrapper {
  border-style: solid; border-width: 0;
  border-image: var(--tmg-tip-common, url("${IMG.tip_common}")) 40 / 20px / 14px stretch !important;
  background: var(--tmg-bg-common, url("${IMG.bg_common}")) center / cover no-repeat, #080505 !important;
  box-shadow: none !important;
  filter: drop-shadow(0 0 7px rgb(var(--tmg-rar) / .28)) drop-shadow(0 10px 14px rgb(0 0 0 / .85));
}
${N} .tip-wrapper .content {
  background: radial-gradient(120% 60px at 50% 0, rgb(var(--tmg-rar) / .12), transparent 100%) !important;
  box-shadow: none;
  color: var(--tmg-text) !important;
  text-shadow: 0 1px 2px #000;
}
/* górna linia w kolorze rzadkości */
${N} .tip-wrapper.normal-tip::before {
  content: "";
  position: absolute; left: 14%; right: 14%; top: -4px; height: 1px;
  background: linear-gradient(90deg, rgb(var(--tmg-rar) / 0), rgb(var(--tmg-rar) / .9) 50%, rgb(var(--tmg-rar) / 0));
  pointer-events: none; z-index: 2;
}
/* nagłówek: łuna rzadkości za ikoną, ikona w oprawie, pod spodem pęknięcie z magmą */
${N} .tip-wrapper .item-head {
  border-color: transparent !important;
  background:
    var(--tmg-brush-dim) center bottom / 94% 6px no-repeat,
    radial-gradient(70px 44px at 22px 50%, rgb(var(--tmg-rar) / .22), transparent 100%) !important;
  box-shadow: none !important;
  padding-bottom: 6px !important;
}
${N} .tip-wrapper .item-head .item {
  background: radial-gradient(circle, rgb(var(--tmg-rar) / .22), var(--tmg-k0) 72%) !important;
  box-shadow: 0 0 0 1px #000, 0 0 0 2px rgb(var(--tmg-rar) / .6), 0 0 0 3px #000, 0 0 10px rgb(var(--tmg-rar) / .4) !important;
}
${N} .tip-wrapper .item-name { font-weight: bold; text-shadow: 0 0 6px rgb(var(--tmg-rar) / .35), 0 1px 2px #000 !important; }
${N} .tip-wrapper .item-type,
${N} .tip-wrapper .item-builds { color: var(--tmg-dim) !important; letter-spacing: .03em; }
${N} .tip-wrapper .item-rarity { text-align: center !important; color: var(--tmg-dim) !important; letter-spacing: .1em; text-transform: uppercase; font-size: 10px !important; font-weight: bold; }
/* treść tooltipów przedmiotów wyśrodkowana (nagłówek z ikoną zostaje); wymagana profesja i poziom – z lewej */
${N} .tip-wrapper .item-tip-section,
${N} .tip-wrapper .item-tip-section * { text-align: center !important; }
${N} .tip-wrapper .item-tip-section .item-expired { float: none !important; }
${N} .tip-wrapper .item-tip-section :is(.tip-item-stat-reqp, .tip-item-stat-lvl),
${N} .tip-wrapper .item-tip-section :is(.tip-item-stat-reqp, .tip-item-stat-lvl) * { text-align: left !important; }
/* czas wygaśnięcia: gra stawia go absolutnie w rzędzie rangi (po prawej) – po wyśrodkowaniu rangi nachodził na nią;
   teraz osobny, wyśrodkowany rząd pod rangą */
${N} .tip-wrapper .tip-item-stat-expires { position: static !important; text-align: center !important; margin-top: 2px; }
${N} .tip-wrapper:has(.item-head .highlight:is(.t-uniupg, .t-her, .t-upgraded, .t-leg, .t-art)) .item-rarity { color: rgb(var(--tmg-rar)) !important; letter-spacing: .1em; text-transform: uppercase; font-size: 10px !important; font-weight: bold; }
/* stałe kolory rang (motyw, nie ustawienia gry): nazwa przedmiotu w kolorze rangi, zwykłe – kolor tekstu motywu.
   Kolory przychodzą zmiennymi (--tmg-name, --tmg-rk) ustawianymi wyżej na samym .tip-wrapper:has(…). Wydajność:
   NIE łączyć :has() z „*” po prawej (np. .tip-wrapper:has(…) .item-name *) – przeglądarka sprawdzała tak każdy
   z ~6 tys. elementów gry przy każdym przeliczeniu stylów (+25 ms na przeliczenie → minilagi). */
${N} .tip-wrapper .item-name,
${N} .tip-wrapper .item-name * { color: var(--tmg-name) !important; }
${N} .tip-wrapper .item-rarity * { color: var(--tmg-rk) !important; }
/* legenda: napis rangi (gra koloruje go klasą .color-legendary na samym napisie) – w kolorze legendy
   (własnym z okienka „Kolor legendy” albo domyślnym pomarańczu, --tmg-rar-leg) */
${N} .tip-wrapper .color-legendary { color: rgb(var(--tmg-rar-leg, 255 132 0)) !important; }
/* sekcje: pęknięcia z magmą zamiast cienkich linii gry (gra ustawia kolor linii inline) */
${N} .tip-wrapper .item-tip-section { border-bottom-color: transparent !important; position: relative; }
${N} .tip-wrapper .item-tip-section:not(.no-border):not(:last-child)::after {
  content: "";
  position: absolute; left: 4%; right: 4%; bottom: -1px; height: 5px;
  background: var(--tmg-brush-dim) center / 100% 100% no-repeat;
  opacity: .75;
  pointer-events: none;
}
/* proste tooltipy (np. nad przyciskami) – lakier z czerwoną krawędzią */
${N} .tip-wrapper:not(.normal-tip) .content { box-shadow: none; }
`;

  /* =====================================================================
   * === WALKA i DIALOGI Z NPC ===
   * Plansza walki (grafika gry, sprite'y) bez zmian – przebudowany jest tylko panel walki i dziennik.
   * Kolory stron walki (zielony/czerwony) i wpisy dziennika zostają z gry.
   * ===================================================================== */
  const cssBattle = `
/* --- panel walki (.battle-controller) --- */
${N} .battle-controller .battle-border {
  border-image: var(--tmg-frame) 32 / 10px / 0 round !important;
  box-shadow: 0 0 0 1px #000, 0 10px 26px rgb(0 0 0 / .85);
}
${N} .battle-controller .middle-graphic,
${N} .battle-controller .graphics {
  background: radial-gradient(ellipse 100% 60px at 50% 0, rgb(122 18 18 / .14), transparent), linear-gradient(rgb(15 11 11 / .96), rgb(5 4 4 / .96) 70px) !important;
}
/* pasek czasu tury jak ostrze: stalowa krawędź u góry, ciemnoczerwony lakier */
${N} .battle-controller .c-timer {
  background: var(--tmg-k0) !important;
  box-shadow: inset 0 1px 3px #000, 0 0 0 1px var(--tmg-edge) !important;
  border-color: transparent !important;
}
${N} .battle-controller .c-timer__progress-bar {
  background: linear-gradient(#cfc6bd 0 1px, #9e1b1b 1px, #7a1212 55%, #3a0808) !important;
}
${N} .battle-controller .c-timer__text { color: var(--tmg-text) !important; text-shadow: 0 1px 2px #000 !important; }
${N} .battle-controller .pool-timer-wrapper,
${N} .battle-controller .battle-watch { color: var(--tmg-dim) !important; text-shadow: 0 1px 2px #000; }
${N} .battle-controller .attach-icon,
${N} .battle-controller .toggle-battle { filter: grayscale(1) sepia(.3) brightness(.85); }
${N} .battle-controller .attach-icon:hover,
${N} .battle-controller .toggle-battle:hover { filter: grayscale(1) sepia(1) hue-rotate(-30deg) saturate(3) brightness(.95); }
${N} .battle-controller .battle-msg { color: var(--tmg-text); text-shadow: 0 1px 2px #000; }
/* komunikaty informacyjne – zamiast szarego paska delikatna czerwień z kreską pędzla z lewej */
${N} .battle-controller .battle-msg.txt {
  background-color: rgb(122 18 18 / .18) !important;
  box-shadow: inset 2px 0 0 var(--tmg-r3);
  color: var(--tmg-text) !important;
}
${N} .battle-controller .turn-prediction__item { border-color: var(--tmg-edge) !important; }

/* --- dialog z NPC: papier shoji w lakierowanej ramie (ciemny, czytelny), imię pędzlem,
   pęknięcie z magmą między wypowiedzią a odpowiedziami, odpowiedzi żarzą się przy najechaniu --- */
${N} .dialogue-window .border-image {
  background:
    linear-gradient(rgb(15 11 11 / .96), rgb(5 4 4 / .95) 80px) !important;
  border-style: solid !important;
  border-width: 0 !important;
  border-image: var(--tmg-frame) 32 / 10px / 0 round !important;
  box-shadow: 0 0 0 1px #000, 0 10px 26px rgb(0 0 0 / .85) !important;
}
${N} .dialogue-window .dialogue-background-color { background: rgb(5 4 4 / .7) !important; }
${N} .dialogue-window .content { color: var(--tmg-text); }
${N} .dialogue-window .content .npc-dialogue-wrapper .h_content {
  color: var(--tmg-text) !important;
  letter-spacing: .04em;
  text-shadow: 0 0 6px rgb(158 27 27 / .5), 0 1px 2px #000 !important;
}
${N} .dialogue-window .content .npc-message { color: var(--tmg-text) !important; text-shadow: 0 1px 2px #000; }
${N} .dialogue-window .content .answers-scroll::before {
  content: "";
  position: absolute; left: 0; right: 0; top: -7px; height: 6px;
  background: var(--tmg-brush) center / 100% 100% no-repeat;
  opacity: .8;
}
${N} .dialogue-window .content .answers li {
  border-bottom-color: rgb(29 22 20 / .8) !important;
}
/* bez przejść CSS w treści dialogu: gra nasłuchuje „transitionend” na całym oknie dialogu i przy każdym takim
   zdarzeniu przewija wypowiedź i odpowiedzi do góry – płynne podświetlenie odpowiedzi pod kursorem cofało długie
   kwestie na początek (ta sama poprawka co w Fioletowej Pustce 1.33.1) */
${N} .dialogue-window .content,
${N} .dialogue-window .content *,
${N} .dialogue-window .content *::before,
${N} .dialogue-window .content *::after { transition: none !important; }
${N} .dialogue-window .content .answers li .icon { filter: grayscale(1) sepia(.35) brightness(.85); }
${N} .dialogue-window .content .answers li:hover {
  background: linear-gradient(90deg, rgb(158 27 27 / .25), rgb(122 18 18 / .06) 60%, transparent) !important;
  box-shadow: inset 2px 0 0 var(--tmg-hi) !important;
}
${N} .dialogue-window .content .answers li:hover .icon { filter: grayscale(1) sepia(1) hue-rotate(-30deg) saturate(3) brightness(1); }
`;

  /* =====================================================================
   * === PASKI (belki, tabliczka HUD, kula HP, doświadczenie, paski postępu, minimapa) ===
   * HP jak czerwony lakier z połyskiem, paski jak ostrze (stalowa krawędź + ciemnoczerwona głownia).
   * ===================================================================== */
  // Style górnej ramki (wybór: Ctrl+Alt+R, menu Tampermonkey). Grafiki zapisane w 2× skali wyświetlania;
  // otwór ramy trafia dokładnie na pole tekstu (342 px × od `top` do 80 px), ozdoby wystają na boki, w górę i w dół.
  // Lakier tła jest w grafice (wnętrze w kształcie ramy, border-image fill) – bez prostokątnego tła tabliczki.
  const PLATES = {
    chmury:    { key: 'plateChmury', label: 'Chmury',    bi: '27 55 50 60 / 13.5px 27.5px 25px 30px / 0 27.5px 25px 30px', top: 13.5 },
    szpice:    { key: 'plateSzpice', label: 'Szpice',    bi: '62 166 61 170 / 31px 83px 30.5px 85px / 13px 83px 30.5px 85px', top: 18 },
    rogi:      { key: 'plateRogi',   label: 'Rogi',      bi: '85 40 37 40 / 42.5px 20px 18.5px 20px / 24.5px 20px 18.5px 20px', top: 18 },
    habaki:    { key: 'plateHabaki', label: 'Habaki',    bi: '75 103 73 92 / 37.5px 51.5px 36.5px 46px / 19.5px 51.5px 36.5px 46px', top: 18 },
    klasyczna: { key: 'plate',       label: 'Klasyczna', bi: null, top: 0 },
  };
  const PLATE_DEF = 'chmury';
  const plateName = () => (PLATES[get(KEY_PLATE, PLATE_DEF)] ? get(KEY_PLATE, PLATE_DEF) : PLATE_DEF);
  const cssPlates = Object.entries(PLATES).filter(([, v]) => v.bi).map(([n, v]) => `
html.${ON}.tmg-ni.tmg-pl-${n} .interface-layer .hud-container {
  border-image: url("${IMG[v.key]}") ${v.bi.replace(' /', ' fill /')} stretch !important;
  background: var(--tmg-brush-dim) center 42px / 60% 6px no-repeat !important;
}`).join('');

  const cssBars = `
/* --- GÓRA w tym samym stylu co dolny pasek ---
   belka: ten sam malowany lakier co dół (kafel bez szwów) */
${N} .interface-layer > .top.positioner > .bg {
  background: url("${IMG.bar}") 0 0 / auto 100% repeat-x, var(--tmg-k0) !important;
  box-shadow: 0 4px 10px rgb(0 0 0 / .6);
}

/* tabliczka z imieniem / lokacją / walutami (gra: 342×65 na górze ekranu).
   Rama: żelazo z pęknięciami pełnymi żaru, na obu końcach okrągłe gniazda z ogniem
   (rama-tabliczki.webp, 600×205; wnętrze 141/45 – 458/144 px). Tabliczka wydłużona do 80 px (długie nicki z poziomami
   mieszczą się nad mapą i walutami), rama w jednej skali 0,532 (80 + 29 px = 205 × 0,532, gniazda nie są ściśnięte):
   góra 24 px, boki 76 px i dół 32 px; boki i dół wysunięte na zewnątrz (outset 76/29 px). Środek ramy
   powtarzany (round), żeby kamienie belek nie były rozciągnięte. */
${N} .interface-layer .hud-container {
  background:
    var(--tmg-brush-dim) center 42px / 60% 6px no-repeat,
    radial-gradient(ellipse 45% 70% at 50% 100%, rgb(122 18 18 / .2), transparent 70%),
    url("${IMG.bar}") 0 50% / auto 140% repeat-x,
    var(--tmg-k0) !important;
  border-style: solid !important;
  border-width: 0 !important;
  height: 80px !important;
  border-image: url("${IMG.plate}") 45 142 60 141 / 24px 76px 32px 76px / 0 76px 29px 76px round stretch !important;
  box-shadow: none !important;
  color: var(--tmg-text) !important;
  overflow: visible !important;
}

${cssPlates}

/* ZWARTY UKŁAD (wnętrze ramy: 24–77 px): imię, pod nim mapa + koordynaty + świat w jednym rzędzie,
   niżej złoto i smocze łzy obok siebie, wszystko wyśrodkowane */
${N} .interface-layer .hud-container .heroname {
  transform: translateY(24px);
  /* oryginalna czcionka gry; kolor tej samej lawy co w pęknięciach ram (próbki z grafik: rdzeń 255/138/110,
     środek 232/84/70) – od jasnego rdzenia u góry do czerwieni u dołu (tekst wypełniony gradientem,
     cień przez drop-shadow – zwykły text-shadow przykryłby gradient; dół nie ciemniejszy niż #d0402f dla czytelności) */
  color: #f0604a !important;
  background: linear-gradient(#ffb09a 10%, #f0604a 55%, #d0402f 95%) !important;
  -webkit-background-clip: text !important; background-clip: text !important;
  -webkit-text-fill-color: transparent !important;
  text-shadow: none !important;
  filter: drop-shadow(0 1px 1px #000) drop-shadow(0 0 2px #000) drop-shadow(0 0 5px rgb(230 60 40 / .5));
}
${N} .interface-layer .hud-container .heroname * { -webkit-text-fill-color: transparent !important; text-shadow: none !important; }
/* nazwa świata jest przenoszona przez skrypt do .map-data (arrangeHud), więc cały rząd to jeden flex */
${N} .interface-layer .hud-container .map-data {
  position: absolute !important;
  left: 0 !important; right: 0 !important; top: 45px !important;
  margin: 0 !important;
  height: auto !important;
  display: flex !important;
  justify-content: center;
  align-items: baseline;
  gap: 5px;
  transform: none !important;
}
${N} .interface-layer .hud-container .map-data > .location,
${N} .interface-layer .hud-container .map-data > .coords,
${N} .interface-layer .hud-container .map-data > .world-name {
  position: static !important;
  left: auto !important; top: auto !important;
  width: auto !important; max-width: none !important;
  white-space: nowrap;
}
${N} .interface-layer .hud-container .location { color: var(--tmg-text) !important; text-shadow: 0 1px 2px #000; }
${N} .interface-layer .hud-container .coords,
${N} .interface-layer .hud-container .world-name { color: var(--tmg-dim) !important; text-shadow: 0 1px 2px #000; }
/* waluty: „+” usunięte, złoto i smocze łzy jako para wyśrodkowana pod mapą; na kwotę złota ok. 86 px (2 000 000 000 się mieści) */
${N} .interface-layer .hud-container .btn-min { display: none !important; }
${N} .interface-layer .hud-container .gold-tip,
${N} .interface-layer .hud-container .credits-tip { top: 59px !important; width: 18px !important; height: 18px !important; transform: none !important; }
${N} .interface-layer .hud-container .gold-tip { left: calc(50% - 86px) !important; background: url("${IMG.gold}") center / contain no-repeat !important; filter: drop-shadow(0 1px 2px #000); }
${N} .interface-layer .hud-container .credits-tip { left: calc(50% + 30px) !important; background: url("${IMG.tears}") center / contain no-repeat !important; filter: drop-shadow(0 1px 2px #000); }
${N} .interface-layer .hud-container .herogold,
${N} .interface-layer .hud-container .herocredits {
  top: 60px !important; width: auto !important;
  text-align: left !important;
  color: var(--tmg-text) !important; text-shadow: 0 1px 2px #000;
}
${N} .interface-layer .hud-container .herogold { left: calc(50% - 64px) !important; }
${N} .interface-layer .hud-container .herocredits { left: calc(50% + 52px) !important; }
${N} .interface-layer .hud-container .herogold-difference { left: calc(50% - 64px) !important; top: 112px !important; text-align: left !important; }
${N} .interface-layer .hud-container .herocredits-difference { left: calc(50% + 52px) !important; top: 112px !important; text-align: left !important; }

/* kulka trybu PvP mapy → medalion zwisający z dolnej krawędzi ramy: żelazny pierścień z mosiężną obwódką,
   w środku żarzący się kamień w kolorze mapy (gra nadal przełącza klasy green/yellow/orange/red).
   To ten sam element gry (.map_ball) – tylko przeniesiony i przemalowany, więc podpowiedź „PvP…”
   i kliknięcie (lista poszukiwanych) działają jak wcześniej. */
${N} .interface-layer .hud-container .map_ball {
  --tmg-pvp: 120 120 120;
  left: calc(50% - 13px) !important;
  top: 82px !important;
  width: 26px !important; height: 33px !important;
  z-index: 5;
  border-radius: 0;
  /* medalion 48×61 w skali 26/48: otwór w (12.7px, 19.5px), promień ≈ 7.4px */
  background:
    url("${IMG.medal}") 0 0 / 100% 100% no-repeat,
    radial-gradient(circle at 11.6px 18.2px, rgb(255 255 255 / .6) 0 1.2px, transparent 2.2px),
    radial-gradient(circle at 12.7px 19.5px, rgb(var(--tmg-pvp)) 0 3.8px, rgb(var(--tmg-pvp) / .6) 5.6px, #080505 7.6px, transparent 8px) !important;
  box-shadow: none;
  filter: drop-shadow(0 2px 2px #000) drop-shadow(0 0 4px rgb(var(--tmg-pvp) / .5));
  cursor: pointer;
}
${N} .interface-layer .hud-container .map_ball.green { --tmg-pvp: 60 170 80; }
${N} .interface-layer .hud-container .map_ball.yellow { --tmg-pvp: 220 180 50; }
${N} .interface-layer .hud-container .map_ball.orange { --tmg-pvp: 230 110 30; }
${N} .interface-layer .hud-container .map_ball.red { --tmg-pvp: 210 30 30; }
${N} .interface-layer .hud-container .map_ball:hover { filter: brightness(1.25) drop-shadow(0 2px 2px #000) drop-shadow(0 0 6px rgb(var(--tmg-pvp) / .7)); }


/* paski postępu w oknach (np. zadania, rzemiosło) */
${N} .interface-element-progress-bar-0,
${N} .interface-element-progress-bar-1 { background: var(--tmg-k0) !important; box-shadow: inset 0 0 0 1px var(--tmg-edge) !important; }
${N} .interface-element-progress-bar-0 .inner,
${N} .interface-element-progress-bar-1 .inner {
  background: linear-gradient(#cfc6bd 0 1px, #9e1b1b 1px, #7a1212 55%, #3a0808) !important;
  border-color: var(--tmg-r2) !important;
}
${N} .interface-element-progress-bar-0 .value,
${N} .interface-element-progress-bar-1 .value { color: var(--tmg-text) !important; text-shadow: 0 1px 2px #000; }

/* minimapa: sama mapa bez zmian; wokół cienka lakierowana krawędź i winieta nad mapą (bez przechwytywania kliknięć) */
${N} .mini-map { box-shadow: 0 0 0 1px #000, 0 0 0 2px var(--tmg-edge-hi) !important; }
${N} .handheld-mini-map { position: relative; }
${N} .handheld-mini-map::after {
  content: "";
  position: absolute; left: 0; top: 0; width: 100%; aspect-ratio: 1;
  pointer-events: none;
  box-shadow: inset 0 0 0 1px #000, inset 0 0 0 2px var(--tmg-r1), inset 0 0 16px rgb(0 0 0 / .7);
}
`;

  /* =====================================================================
   * === ANIMACJE (lekkie; wyłączane przy prefers-reduced-motion) ===
   * ===================================================================== */
  /* =====================================================================
   * === DOLNY PASEK (belka, panel ze slotami, orb HP w ramie tsuby, tabliczki ema) ===
   * Tylko wygląd: wszystkie ozdoby to pseudo-elementy z pointer-events: none, sloty i orb działają jak w grze.
   * Poziom cieczy w orbie wyznacza gra (wysokość .blood = HP) – motyw tylko ją maluje i animuje.
   * ===================================================================== */
  // Środek orba: x = środek panelu − 2 px, y = 55 px od góry szablonu (gra: wrapper 98×98 w (281, 6))
  const B = `${N} .bottom-panel-of-bottom-positioner`;
  const WAVE_MASK = svgUrl("<svg xmlns='http://www.w3.org/2000/svg' width='49' height='7'><path d='M0 3.5Q12.25 .5 24.5 3.5T49 3.5V7H0Z'/></svg>");
  const WAVE_LINE = svgUrl("<svg xmlns='http://www.w3.org/2000/svg' width='49' height='7'><path d='M0 3.5Q12.25 .5 24.5 3.5T49 3.5' fill='none' stroke='rgb(255,150,120)' stroke-opacity='.75' stroke-width='1.6'/></svg>");

  const cssBottomBar = `
/* --- belka na całą szerokość: malowany czarny lakier (pasek-tlo.webp, kafel bez szwów)
   z przygaszonymi czerwonymi liniami u góry i u dołu --- */
${N} .interface-layer > .bottom.positioner > .bg {
  background: url("${IMG.bar}") 0 0 / auto 100% repeat-x, var(--tmg-k0) !important;   /* malowany lakier, kafel bez szwów */
  box-shadow: 0 -4px 10px rgb(0 0 0 / .6);
}

/* --- panel ze slotami: grafika gry schowana, zamiast niej lakierowana płyta w ramie z płytek zbroi --- */
${B} .bottom-panel-graphic { opacity: 0 !important; }
${B}::before {
  content: "";
  position: absolute;
  left: 30px; right: 30px; top: 30px; bottom: -10px;
  z-index: 0;
  pointer-events: none;
  border-style: solid; border-width: 0;
  border-image: var(--tmg-frame) 32 / 10px / 0 round;
  background:
    radial-gradient(ellipse 30% 70% at 50% 0, rgb(122 18 18 / .16), transparent 70%),
    var(--tmg-urushi);
  box-shadow: 0 -2px 12px rgb(0 0 0 / .8);
}

/* sloty: czarne lakierowane kwadraty z cienką krawędzią; najechanie = żarzący się węgiel */
${B} .usable-slot {
  background: radial-gradient(circle at 50% 38%, #140f0d, #060404 70%) !important;
  border-color: #000 !important;
  outline: none !important;
  box-shadow: inset 0 0 0 1px var(--tmg-edge-hi), inset 0 -1px 0 rgb(122 18 18 / .55), inset 0 0 8px #000, 0 1px 2px #000 !important;
  transition: box-shadow .18s ease;
}
/* ramka slotu: poszarpane żelazo z żarzącym się wnętrzem (ramka-slotu.webp).
   Żeby 8 jednakowych ramek nie było monotonne: każdy slot dostaje inne ułożenie tej samej grafiki
   (8 kombinacji obrotu i odbicia – płomienie raz u dołu, raz z boku, raz u góry), lekko inną jasność
   i własny rytm „oddechu” żaru (różny czas i przesunięcie animacji, tylko opacity). */
${B} .usable-slot::after {
  content: "" !important;
  display: block !important;
  position: absolute;
  inset: -4px;
  z-index: 1;
  pointer-events: none;
  background: url("${IMG.slot}") center / 100% 100% no-repeat !important;
  transform: var(--tmg-st, none);
  filter: brightness(var(--tmg-sb, 1)) drop-shadow(0 1px 2px #000);
  animation: none;
}
${B} .usable-slot-1 { --tmg-st: none;                       --tmg-sb: 1;    --tmg-sd: 4.2s; --tmg-so: 0s; }
${B} .usable-slot-2 { --tmg-st: rotate(180deg);             --tmg-sb: .9;   --tmg-sd: 5.1s; --tmg-so: -1.3s; }
${B} .usable-slot-3 { --tmg-st: scaleX(-1);                 --tmg-sb: 1.08; --tmg-sd: 4.6s; --tmg-so: -2.7s; }
${B} .usable-slot-4 { --tmg-st: rotate(-90deg);             --tmg-sb: .95;  --tmg-sd: 5.6s; --tmg-so: -.8s; }
${B} .usable-slot-5 { --tmg-st: rotate(90deg);              --tmg-sb: .95;  --tmg-sd: 4.9s; --tmg-so: -3.1s; }
${B} .usable-slot-6 { --tmg-st: scaleY(-1);                 --tmg-sb: 1.05; --tmg-sd: 5.3s; --tmg-so: -1.9s; }
${B} .usable-slot-7 { --tmg-st: rotate(90deg) scaleX(-1);   --tmg-sb: .92;  --tmg-sd: 4.4s; --tmg-so: -3.6s; }
${B} .usable-slot-8 { --tmg-st: rotate(-90deg) scaleX(-1);  --tmg-sb: 1.02; --tmg-sd: 5.8s; --tmg-so: -2.2s; }
html.${ON}.${FX}.tmg-ni .bottom-panel-of-bottom-positioner .usable-slot::after {
  animation: tmg-coal var(--tmg-sd, 5s) ease-in-out var(--tmg-so, 0s) infinite alternate;
}
@keyframes tmg-coal { from { opacity: .78; } to { opacity: 1; } }
${B} .usable-slot:hover,
${B} .usable-slot:active,
${B} .usable-slot.active {   /* .active – TODO: zweryfikuj selektor (stan slotu po użyciu skrótu) */
  box-shadow: inset 0 0 0 1px var(--tmg-r3), inset 0 0 10px rgb(196 42 42 / .35), 0 0 8px rgb(196 42 42 / .5), 0 0 2px rgb(255 120 80 / .6) !important;
}
/* numery slotów: washi, pogrubione, z cieniem – czytelne na czerni */
${B} .usable-slot::before {
  color: rgb(230 220 207 / .85) !important;
  font-weight: bold;
  text-shadow: 0 0 3px #000, 0 1px 1px #000, 0 0 1px #000;
  z-index: 2;
}
/* pędzlowe separatory między slotami 4 | orbem i orbem | 5 */
${B} .slots.left::after,
${B} .slots.right::after {
  content: "";
  position: absolute; top: -4px; bottom: -4px; width: 14px;
  background: url("${IMG.separator}") center / 100% 100% no-repeat;
  pointer-events: none;
}
${B} .slots.left::after { right: -12px; }
${B} .slots.right::after { left: -12px; transform: scaleX(-1); }

/* --- orb HP: rama w kształcie tsuby (osobna warstwa, przezroczysty środek) --- */
/* rama orba: żelazny pierścień z chmurami, pęknięcia z żarem, rogi u góry (rama-orba.webp, 248×264,
   otwór: środek 127/134 px, promień 72 px). Skala 0,694 → otwór r 50 px (nieprzezroczysty brzeg r 51–55 px), kula powiększona do r 55.
   Gra stawia kulę 2 px w lewo od środka szablonu, a widoczny pierścień nie jest symetryczny względem otworu
   (lewa krawędź 2 px, prawa 170 px z 172) – kula i rama przesunięte do x = 50% + 3 px, żeby szczeliny
   między ramą a slotami 4 i 5 były równe (po 21 px). y = 55 px. */
${B} .hp-indicator-wrapper-template .hp-indicator-wrapper { translate: 5px 0; scale: 1.12; }   /* otwór ramy ma nierówny brzeg (r 51–55 px) – kula r 55 chowa się pod nim, bez czarnej szczeliny */
${B} .hp-indicator-wrapper-template::before {
  content: "";
  position: absolute;
  left: calc(50% + 3px - 88px); top: calc(55px - 93px);
  width: 172px; height: 183px;
  z-index: 2;
  pointer-events: none;
  background: url("${IMG.ring}") center / 100% 100% no-repeat;
  filter: drop-shadow(0 2px 5px #000);
}
/* tło kuli (pusta część): głęboka czerń wody z ledwie widoczną czerwienią */
${B} .hp-indicator-wrapper { background: radial-gradient(circle at 50% 40%, #120505, #040101 70%) !important; }
${B} .hp-indicator-wrapper .glass { opacity: .55; }
/* ciecz: płynny żar wirujący w czarnej wodzie (ciecz-orba.webp – kafel bez szwów).
   Wysokość .blood ustawia gra (HP), overflow: hidden przycina ciecz do aktualnego poziomu.
   Tekstury są zakotwiczone u dołu kuli, więc przy zmianie HP ciecz nie „skacze”.
   Warstwy: .blood – nieruchoma tekstura (kafel 150 px) na ciemnym dnie,
            ::before – ta sama tekstura (kafel 110 px) płynąca po skosie w górę (tylko transform, pętla o 1 kafel),
            ::after – powierzchnia (jasny menisk) i cień przy brzegach kuli (nieruchome). */
${B} .hp-indicator .blood {
  overflow: hidden !important;
  background:
    url("${IMG.liquid}") left bottom / 150px 150px repeat,
    linear-gradient(#5c0d0d, #2a0404) !important;
}
${B} .hp-indicator .blood::before,
${B} .hp-indicator .blood::after {
  content: "";
  position: absolute;
  pointer-events: none;
}
${B} .hp-indicator .blood::before {
  left: -110px; bottom: -110px; width: 330px; height: 330px;
  background: url("${IMG.liquid}") 0 0 / 110px 110px repeat;
  mix-blend-mode: screen;
  opacity: .7;
}
/* powierzchnia: delikatna fala (maska SVG, okres 49 px = pół kuli, amplituda 1,5 px) z jasnym meniskiem wzdłuż fali;
   przy efektach fala płynie w lewo (tylko pozycja maski i tła, 5 s na okres) */
${B} .hp-indicator .blood {
  -webkit-mask: ${WAVE_MASK} 0 0 / 49px 7px repeat-x, linear-gradient(#000, #000) 0 6px / 100% 100% no-repeat;
          mask: ${WAVE_MASK} 0 0 / 49px 7px repeat-x, linear-gradient(#000, #000) 0 6px / 100% 100% no-repeat;
}
${B} .hp-indicator .blood::after {
  inset: 0;
  background:
    ${WAVE_LINE} 0 0 / 49px 7px repeat-x,
    linear-gradient(rgb(0 0 0 / .35), transparent 8px),
    radial-gradient(ellipse 70% 120% at 50% 100%, transparent 55%, rgb(0 0 0 / .55) 100%);
}
html.${ON}.${FX}.tmg-ni .bottom-panel-of-bottom-positioner .hp-indicator .blood { animation: tmg-wave 5s linear infinite, tmg-beat 2.2s ease-in-out infinite; }
html.${ON}.${FX}.tmg-ni .bottom-panel-of-bottom-positioner .hp-indicator .blood::before { animation: tmg-liquid 38s linear infinite; }
html.${ON}.${FX}.tmg-ni .bottom-panel-of-bottom-positioner .hp-indicator .blood::after { animation: tmg-wave-line 5s linear infinite; }
@keyframes tmg-liquid { from { transform: translate(0, 0); } to { transform: translate(110px, -110px); } }
@keyframes tmg-wave { to { -webkit-mask-position: -49px 0, 0 6px; mask-position: -49px 0, 0 6px; } }
@keyframes tmg-wave-line { to { background-position: -49px 0, 0 0, 0 0; } }
/* puls: żar w kuli rozjaśnia się podwójnym uderzeniem jak bicie serca (co 2,2 s) */
@keyframes tmg-beat { 0%, 40%, 100% { filter: brightness(1); } 8% { filter: brightness(1.35) saturate(1.15); } 16% { filter: brightness(1.05); } 24% { filter: brightness(1.25) saturate(1.1); } }
/* napis na kuli: kute cyfry (Cinzel 900) w kolorze rozgrzanej stali – od kremowej bieli do pomarańczu i czerwieni,
   czarny obrys i lekka czerwona poświata (drop-shadow, bo tekst jest wypełniony gradientem) */
${B} .hp-indicator-wrapper .value {
  font-family: Cinzel, Georgia, serif !important;
  font-weight: 900 !important; font-size: 22px !important; letter-spacing: .5px;
  color: #ffe6c7 !important;
  background: linear-gradient(#fff4e0 20%, #ffb070 60%, #e2552a 95%);
  -webkit-background-clip: text; background-clip: text;
  -webkit-text-fill-color: transparent;
  text-shadow: none !important;
  filter: drop-shadow(0 0 1px #000) drop-shadow(0 1px 1px #000) drop-shadow(0 0 5px rgb(255 80 30 / .55));
}

/* --- ping (lagmeter) usunięty: psuł symetrię paska --- */
${B} .lagmeter { display: none !important; }

/* --- pasek doświadczenia: dwie połówki gry (lewa 0–50 %, prawa 50–100 %, każda 235×11 px) wchodzą pod ramę orba.
   Rowek z czarnego lakieru w cienkiej ramie z płytek (jak panel), wypełnienie z tej samej cieczy-żaru co orb HP,
   z jasną linią powierzchni u góry i rozżarzonym czołem po prawej. Grafika ramki gry (.overlay) schowana. --- */
${B} .exp-bar-wrapper .exp-progress .overlay {
  background: none !important;
  filter: none !important;
  border-style: solid !important;
  border-width: 0 !important;
  border-image: var(--tmg-frame-thin) 9 10 10 9 / 4px / 0 round !important;
  box-shadow: 0 1px 4px rgb(0 0 0 / .8);
  pointer-events: none;
}
${B} .exp-bar-wrapper .exp-progress .progress {
  background: linear-gradient(#020101, #0a0707 60%, #050404) !important;
  box-shadow: inset 0 1px 2px #000, inset 0 0 0 1px rgb(92 13 13 / .45);
  overflow: hidden;
}
${B} .exp-bar-wrapper .exp-progress .progress .inner {
  position: relative;
  background:
    linear-gradient(rgb(255 150 130 / .6), rgb(255 150 130 / 0) 2px),
    linear-gradient(transparent 55%, rgb(0 0 0 / .45)),
    url("${IMG.liquid}") 0 50% / 64px 64px repeat,
    #5c0d0d !important;
  border-color: transparent !important;
}
/* rozżarzone czoło paska (gdzie kończy się doświadczenie) */
${B} .exp-bar-wrapper .exp-progress .progress .inner::after {
  content: "";
  position: absolute; right: 0; top: 0; bottom: 0; width: 3px;
  background: linear-gradient(90deg, transparent, rgb(255 120 90 / .85));
  box-shadow: 0 0 5px rgb(196 42 42 / .9);
  pointer-events: none;
}
${B} .exp-bar-wrapper .exp-progress .progress.noexp .inner {
  background: linear-gradient(rgb(230 220 207 / .35), transparent 2px), linear-gradient(#292422, #0e0c0b) !important;
}
${B} .exp-bar-wrapper .exp-progress .progress.noexp .inner::after { display: none; }

/* --- procent doświadczenia i stamina: sam tekst na pasku expa (bez tabliczek).
   Procent na środku widocznej części lewej połówki (352–553 px, dalej rama orba), stamina na środku
   prawej (723–925 px). Przesunięcie tylko przez transform – podpowiedzi gry działają. --- */
${B} .bottom-panel-pointer-bg .pointer-exp-graphic,
${B} .bottom-panel-pointer-bg .pointer-ttl-graphic { visibility: hidden !important; }
${B} .bottom-panel-pointer-bg .pointer-exp { transform: translate(-114px, -16px); }
${B} .bottom-panel-pointer-bg .pointer-ttl { transform: translate(109px, -16px); }
${B} .bottom-panel-pointer-bg .pointer-exp,
${B} .bottom-panel-pointer-bg .pointer-ttl {
  z-index: 3;
  color: var(--tmg-text) !important;
  font-weight: bold;
  font-size: 10px !important;
  line-height: 12px !important;
  text-align: center;
  text-shadow: 0 0 2px #000, 0 0 3px #000, 0 1px 1px #000, 0 0 1px #000;
}
`;

  // Popiół i żar: kafel 180×260 z kilkunastoma drobinami (szary popiół, nieliczne czerwone węgielki),
  // dwie warstwy o różnej skali i prędkości unoszą się powoli w górę. Tylko w bocznych kolumnach –
  // nigdy nad mapą gry. Pod treścią kolumn (isolation + z-index -1), więc nie zasłania tekstu.
  const ASH = (() => {
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const dots = [];
    for (let i = 0; i < 16; i++) {
      const x = Math.round(rnd() * 180), y = Math.round(rnd() * 260), r = (0.6 + rnd() * 1.1).toFixed(1);
      const ember = i % 5 === 0;
      const c = ember ? `rgb(196 42 42 / ${(0.55 + rnd() * 0.35).toFixed(2)})` : `rgb(150 140 130 / ${(0.25 + rnd() * 0.3).toFixed(2)})`;
      dots.push(`radial-gradient(${r}px ${r}px at ${x}px ${y}px, ${c}, transparent)`);
    }
    return dots.join(',\n    ');
  })();
  const F = `html.${ON}.${FX}.tmg-ni`;

  const cssAnim = `
@keyframes tmg-shine { 0% { background-position: 100% 0; } 60%, 100% { background-position: 0 0; } }
@keyframes tmg-ember-pulse { 0%, 100% { opacity: .55; } 50% { opacity: .85; } }

/* popiół, żar i mgła w bocznych kolumnach: osobna warstwa .tmg-amb (dodawana przez skrypt), w niej gotowe pasy
   przesuwane transformacją – karta graficzna tylko je przesuwa, kolumny nie są przerysowywane w każdej klatce */
.tmg-amb { display: none; }
${F} .interface-layer > .main-column { isolation: isolate; }
${F} .tmg-amb {
  display: block;
  position: absolute; inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
  contain: strict;
}
${F} .tmg-amb > i { position: absolute; display: block; will-change: transform; }
${F} .tmg-amb > .tmg-ash-a {
  left: 0; right: 0; top: 0; height: calc(100% + 260px);
  background-image: ${ASH};
  background-size: 180px 260px;
  animation: tmg-rise-a 34s linear infinite, tmg-ember-pulse 7s ease-in-out infinite;
}
${F} .tmg-amb > .tmg-ash-b {
  left: 0; right: 0; top: 0; height: calc(100% + 780px);
  background-image: ${ASH};
  background-size: 270px 390px;
  background-position: 60px 0;
  animation: tmg-rise-b 34s linear infinite, tmg-ember-pulse 7s ease-in-out -3.5s infinite;
}
@keyframes tmg-rise-a { to { transform: translateY(-260px); } }
@keyframes tmg-rise-b { to { transform: translateY(-780px); } }
/* nocna mgła u dołu kolumn: dwie szerokie smugi przesuwające się w przeciwne strony */
${F} .tmg-amb > .tmg-mist-a,
${F} .tmg-amb > .tmg-mist-b { bottom: 0; height: 45%; background-repeat: repeat-x; }
${F} .tmg-amb > .tmg-mist-a {
  left: -400px; right: 0;
  background-image: radial-gradient(ellipse 60% 40% at 30% 100%, rgb(143 132 120 / .09), transparent 70%);
  background-size: 400px 100%;
  animation: tmg-drift-a 60s linear infinite;
}
${F} .tmg-amb > .tmg-mist-b {
  left: 0; right: -300px;
  background-image: radial-gradient(ellipse 50% 32% at 70% 100%, rgb(122 18 18 / .07), transparent 70%);
  background-size: 300px 100%;
  animation: tmg-drift-b 60s linear infinite;
}
@keyframes tmg-drift-a { to { transform: translateX(400px); } }
@keyframes tmg-drift-b { to { transform: translateX(-300px); } }
${N} .button, ${N} .border-window .card, ${N} .close-button, ${N} .widget-button { transition: box-shadow .2s ease, background-color .2s ease, filter .2s ease; }
@media (prefers-reduced-motion: reduce) {
  ${N} .button, ${N} .border-window .card, ${N} .close-button, ${N} .widget-button { transition: none !important; }
  ${N} *, ${N} *::before, ${N} *::after { animation: none !important; }
  #tmg-toggle, #tmg-toast { transition: none !important; }
}
`;

  /* =====================================================================
   * === PRZEŁĄCZNIK (tsuba w lewym dolnym rogu, skróty, menu Tampermonkey) ===
   * ===================================================================== */
  const cssToggle = `
#tmg-toggle {
  position: fixed; left: 8px; bottom: 8px; z-index: 2147483000;
  width: 28px; height: 28px; padding: 0; border: 0; border-radius: 50%;
  background: url("${IMG.toggle}") center / 100% 100% no-repeat;
  cursor: pointer;
  opacity: .55;
  box-shadow: 0 2px 4px rgb(0 0 0 / .7);
  transition: opacity .2s, box-shadow .2s, transform .3s;
}
#tmg-toggle:hover, #tmg-toggle:focus-visible { opacity: 1; outline: none; box-shadow: 0 0 10px rgb(196 42 42 / .55); transform: rotate(30deg); }
html:not(.${ON}) #tmg-toggle { filter: grayscale(1); opacity: .35; }
html.${ON}:not(.${FX}) #tmg-toggle { filter: saturate(.4); }
#tmg-toast {
  position: fixed; left: 40px; bottom: 10px; z-index: 2147483000;
  padding: 4px 10px;
  background: rgb(10 7 7 / .95); color: #e6dccf;
  font: 12px/1.4 Arial, sans-serif;
  border: 1px solid #5c0d0d; border-radius: 2px;
  box-shadow: 0 2px 8px rgb(0 0 0 / .8);
  opacity: 0; pointer-events: none; transition: opacity .25s;
}
#tmg-toast.show { opacity: 1; }
#tmg-legpick {
  position: fixed; left: 40px; bottom: 40px; z-index: 2147483001;
  display: none; gap: 8px; align-items: center; flex-wrap: wrap; width: 230px;
  padding: 10px 12px;
  background: rgb(10 7 7 / .97); color: #e6dccf;
  font: 12px/1.4 Arial, sans-serif;
  border: 1px solid #5c0d0d; border-radius: 2px;
  box-shadow: 0 0 0 1px #000, 0 4px 14px rgb(0 0 0 / .85);
}
#tmg-legpick.show { display: flex; }
#tmg-legpick .tmg-lp-title { width: 100%; font-weight: bold; color: #e6dccf; }
#tmg-legpick .tmg-lp-note { width: 100%; color: #8f8478; font-size: 11px; }
#tmg-legpick input[type=color] { width: 44px; height: 26px; padding: 0; border: 1px solid #000; background: #050404; cursor: pointer; }
#tmg-legpick button {
  height: 26px; padding: 0 10px; cursor: pointer;
  background: linear-gradient(#16100f, #0a0707); color: #e6dccf;
  border: 1px solid #5c0d0d; border-radius: 2px; font: 12px Arial, sans-serif;
}
#tmg-legpick button:hover, #tmg-legpick button:focus-visible { border-color: #9e1b1b; box-shadow: 0 0 6px rgb(196 42 42 / .5); outline: none; }
#tmg-legpick .tmg-lp-swatch { width: 18px; height: 18px; border-radius: 50%; border: 1px solid #000; box-shadow: 0 0 6px currentColor; background: currentColor; }
#tmg-platepick {
  position: fixed; left: 40px; bottom: 40px; z-index: 2147483001;
  display: none; gap: 8px; align-items: center; flex-wrap: wrap; width: 230px;
  padding: 10px 12px;
  background: rgb(10 7 7 / .97); color: #e6dccf;
  font: 12px/1.4 Arial, sans-serif;
  border: 1px solid #5c0d0d; border-radius: 2px;
  box-shadow: 0 0 0 1px #000, 0 4px 14px rgb(0 0 0 / .85);
}
#tmg-platepick.show { display: flex; }
#tmg-platepick .tmg-lp-title { width: 100%; font-weight: bold; color: #e6dccf; }
#tmg-platepick .tmg-lp-note { width: 100%; color: #8f8478; font-size: 11px; }
#tmg-platepick input[type=color] { width: 44px; height: 26px; padding: 0; border: 1px solid #000; background: #050404; cursor: pointer; }
#tmg-platepick button {
  height: 26px; padding: 0 10px; cursor: pointer;
  background: linear-gradient(#16100f, #0a0707); color: #e6dccf;
  border: 1px solid #5c0d0d; border-radius: 2px; font: 12px Arial, sans-serif;
}
#tmg-platepick button:hover, #tmg-platepick button:focus-visible { border-color: #9e1b1b; box-shadow: 0 0 6px rgb(196 42 42 / .5); outline: none; }
#tmg-platepick .tmg-lp-swatch { width: 18px; height: 18px; border-radius: 50%; border: 1px solid #000; box-shadow: 0 0 6px currentColor; background: currentColor; }
#tmg-platepick button.on { border-color: #e04a2a; box-shadow: 0 0 6px rgb(224 74 42 / .6); }
`;

  /* ─────────────────────────────────────────────────────────────────────────
   * PRZEMALOWANIE GRAFIK GRY W LOCIE (sprawdzone rozwiązanie z Dark Gothic)
   * Gra rysuje większość UI z plików /img/gui/*. Skrypt pobiera taki plik z serwera gry, przemalowuje
   * drewno/brąz/pergamin/szarości na czarny lakier (ciepła czerń), zostawia kolory znaczeniowe
   * (złoto, zieleń statusów, błękit, czerwone znaczniki, jasne ikony) i podmienia adres w regułach CSS
   * gry na wersję przemalowaną (blob:). Wyłączenie motywu przywraca oryginalne wartości.
   * ───────────────────────────────────────────────────────────────────────── */
  const GUI_URL = /url\(\s*["']?([^"')]*\/img\/gui\/[^"')]+\.(?:png|gif))(\?[^"')]*)?["']?\s*\)/gi;
  const KEEP = /\/img\/gui\/(?:cursor|item_frames|skills|map-icons|emo|buffs-in-fight|item-slot-anim|line-highlight|X-blackoutline|ok-blackoutline|triangle|search|zoom|battle-|outfit|krew|hpStateSprite|loader)/i;
  const IMG_PROPS = ['background-image', 'border-image-source', 'list-style-image'];
  const blobCache = new Map();
  const touched = new Map();

  async function recolorPixels(ctx, w, h) {
    const id = ctx.getImageData(0, 0, w, h), a = id.data;
    const CHUNK = 4 * 120000;                         // ~120 tys. pikseli na kawałek, potem przerwa dla gry
    for (let i = 0; i < a.length; i += 4) {
      if (i && i % CHUNK === 0) await new Promise((ok) => setTimeout(ok, 0));
      if (a[i + 3] === 0) continue;
      const r = a[i] / 255, g = a[i + 1] / 255, b = a[i + 2] / 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
      let s = 0, hue = 0;
      if (d > 0) {
        s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
        if (mx === r) hue = (g - b) / d + (g < b ? 6 : 0); else if (mx === g) hue = (b - r) / d + 2; else hue = (r - g) / d + 4;
        hue *= 60;
      }
      const vivid = s > 0.62 && l > 0.3 && l < 0.72;
      const green = hue > 70 && hue < 170 && s > 0.3;
      const blue = hue > 190 && hue < 260 && s > 0.3;
      const redMark = (hue < 8 || hue > 340) && s > 0.55 && l > 0.25;
      if (vivid || green || blue || redMark) continue;
      const warm = hue >= 8 && hue <= 58;
      if (s < 0.22 && l > 0.6) {                      // jasne ikony i glify – zostają czytelne, lekko ciepłe
        a[i] *= 0.9; a[i + 1] *= 0.86; a[i + 2] *= 0.81;
      } else if (warm || s < 0.22) {                  // drewno, brąz, pergamin, szarości → lakier
        const L = 0.015 + Math.pow(l, 1.45) * 0.29;   // przyciemnione (2.17.0)
        a[i] = Math.min(255, L * 1.12 * 255); a[i + 1] = L * 0.92 * 255; a[i + 2] = L * 0.88 * 255;
      }
    }
    ctx.putImageData(id, 0, 0);
  }

  // Przebarwione arkusze gry: najpierw pamięć podręczna (Cache API, klucz = wersja motywu + ścieżka), a gdy jej brak –
  // liczenie po jednym arkuszu naraz, z przerwami (kolejka), żeby gra nie zamierała przy wczytywaniu.
  let recolorQueue = Promise.resolve();
  function recolored(path) {
    if (!blobCache.has(path)) {
      blobCache.set(path, (async () => {
        const id = `${CACHE_ROOT}rc/${encodeURIComponent(path)}`;
        const cache = await lavaCacheOpen();
        if (cache) {
          const hit = await cache.match(id).catch(() => null);
          if (hit) return URL.createObjectURL(await hit.blob());
        }
        const job = async () => {
          const r = await fetch(path, { credentials: 'same-origin' });
          if (!r.ok) return null;
          const bm = await createImageBitmap(await r.blob());
          const c = document.createElement('canvas');
          c.width = bm.width; c.height = bm.height;
          const x = c.getContext('2d', { willReadFrequently: true });
          x.drawImage(bm, 0, 0);
          await recolorPixels(x, bm.width, bm.height);
          return new Promise((ok) => c.toBlob(ok, 'image/png'));
        };
        const run = recolorQueue.then(() => new Promise((ok) => setTimeout(ok, 16))).then(job);
        recolorQueue = run.catch(() => null);
        const blob = await run;
        if (!blob) return null;
        if (cache) cache.put(id, new Response(blob, { headers: { 'content-type': 'image/png' } })).catch(() => {});
        return URL.createObjectURL(blob);
      })().catch(() => null));
    }
    return blobCache.get(path);
  }

  function remember(rule, prop) {
    let m = touched.get(rule);
    if (!m) { m = {}; touched.set(rule, m); }
    if (!(prop in m)) m[prop] = [rule.style.getPropertyValue(prop), rule.style.getPropertyPriority(prop)];
  }
  function parseRgb(v) { const m = /rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)(?:[ ,/]+([\d.]+))?/.exec(v || ''); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; }
  function lum(v) { const c = parseRgb(v); if (!c || c[3] < 0.5) return -1; return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255; }
  function neutral(v) { const c = parseRgb(v); if (!c || c[3] < 0.5) return false; return Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]) < 24; }
  function soot(v, highlight) {
    const c = parseRgb(v); const L = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
    const k = Math.round((highlight ? 0.09 + L * 0.26 : 0.035 + L * 0.17) * 255);
    return `rgba(${k + 5}, ${Math.max(0, k - 1)}, ${Math.max(0, k - 2)}, ${c[3]})`;
  }

  // Podmiany grafik w regułach zbierane i wykonywane razem (jedno przeliczenie stylów gry zamiast setek):
  // gotowe arkusze spływają w różnych chwilach, więc czekamy 150 ms ciszy (najwyżej 1 s) i podmieniamy wszystko naraz.
  const pendingSets = [];
  let flushTimer = 0, flushFirst = 0;
  function flushSets() {
    flushFirst = 0;
    const list = pendingSets.splice(0);
    if (!root.classList.contains(ON)) return;
    for (const [rule, prop, v] of list) { remember(rule, prop); rule.style.setProperty(prop, v, rule.style.getPropertyPriority(prop)); }
  }
  function queueSet(rule, prop, v) {
    pendingSets.push([rule, prop, v]);
    const now = performance.now();
    if (!flushFirst) flushFirst = now;
    clearTimeout(flushTimer);
    flushTimer = setTimeout(flushSets, now - flushFirst > 1000 ? 0 : 150);
  }

  async function processRule(rule) {
    const st = rule.style;
    const hl = /:hover|\.active|\.selected|highlight|\.is-active|\.pressed/.test(rule.selectorText);
    for (const prop of IMG_PROPS) {
      const v = st.getPropertyValue(prop);
      if (!v || v.indexOf('/img/gui/') === -1 || v.indexOf('blob:') !== -1) continue;
      const jobs = [];
      v.replace(GUI_URL, (all, url, q) => { const path = url.replace(/^https?:\/\/[^/]+/, ''); if (!KEEP.test(path)) jobs.push([all, recolored(path + (q || ''))]); return all; });   // z ?wersją gry: nowa grafika gry = nowe liczenie
      if (!jobs.length) continue;
      let nv = v;
      for (const [token, p] of jobs) { const u = await p; if (u) nv = nv.split(token).join(`url("${u}")`); }
      if (nv !== v && root.classList.contains(ON)) queueSet(rule, prop, nv);
    }
    const bg = st.getPropertyValue('background-color');
    if (lum(bg) > 0.72) {
      remember(rule, 'background-color'); st.setProperty('background-color', 'rgba(10, 7, 7, .94)', st.getPropertyPriority('background-color'));
      const col = st.getPropertyValue('color');
      if (lum(col) >= 0 && lum(col) < 0.45) { remember(rule, 'color'); st.setProperty('color', '#e6dccf', st.getPropertyPriority('color')); }
    } else if (neutral(bg) && lum(bg) > 0.2) {
      remember(rule, 'background-color'); st.setProperty('background-color', soot(bg, hl), st.getPropertyPriority('background-color'));
    }
    const bi = st.getPropertyValue('background-image');
    if (bi && bi.indexOf('gradient') !== -1 && bi.indexOf('blob:') === -1) {
      const nb = bi.replace(/rgba?\([^)]*\)/g, (c) => (neutral(c) && lum(c) > 0.2 ? soot(c, hl) : c));
      if (nb !== bi) { remember(rule, 'background-image'); st.setProperty('background-image', nb, st.getPropertyPriority('background-image')); }
    }
  }

  const seen = new WeakSet();
  function walk(rules, out) {
    for (const r of rules) {
      if (r.cssRules && !r.selectorText) { walk(r.cssRules, out); continue; }
      if (!r.style || !r.selectorText || seen.has(r) || r.selectorText.indexOf('tmg-') !== -1) continue;
      seen.add(r); out.push(r);
    }
  }
  function scanSheets() {
    if (!root.classList.contains(ON) || !root.classList.contains('tmg-ni')) return;
    const rules = [];
    for (const sh of document.styleSheets) { let rr; try { rr = sh.cssRules; } catch (e) { continue; } if (rr) walk(rr, rules); }
    rules.forEach((r) => { processRule(r); });
  }
  function restoreSheets() {
    for (const [rule, props] of touched) for (const p in props) rule.style.setProperty(p, props[p][0], props[p][1]);
    touched.clear();
  }
  function reapplySheets() {
    for (const sh of document.styleSheets) {
      let rr; try { rr = sh.cssRules; } catch (e) { continue; }
      if (!rr) continue;
      (function w(list) { for (const r of list) { if (r.cssRules && !r.selectorText) w(r.cssRules); else if (r.style) seen.delete(r); } })(rr);
    }
    scanSheets();
  }

  /* ─────────────────────────────────────────────────────────────────────────
   * CZYTELNOŚĆ TEKSTU W OKNACH: ciemny tekst z dawnego pergaminu → jasny odpowiednik
   * (neutralny → washi, kolorowy → ten sam odcień, rozjaśniony). Klasa .tmg-lt + zmienna --tmg-c.
   * ───────────────────────────────────────────────────────────────────────── */
  const TEXT_SCOPE = '.border-window, .tip-wrapper, .dialogue-window, .battle-controller';
  const marked = new Set();
  function lighter([r, g, b]) {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx - mn < 28) return '#e6dccf';
    const k = 190 / Math.max(mx, 1);
    return `rgb(${Math.min(255, Math.round(r * k + 30))}, ${Math.min(255, Math.round(g * k + 30))}, ${Math.min(255, Math.round(b * k + 30))})`;
  }
  function fixText(scope) {
    if (!root.classList.contains(ON) || !scope.isConnected) return;
    const list = scope.querySelectorAll('*');
    for (const el of [scope, ...list]) {
      if (el === scope && !scope.closest(TEXT_SCOPE)) continue;
      if (el.classList.contains('tmg-lt') || el.closest('.item, canvas')) continue;
      if (el.closest('.tmg-amb')) continue;
      let hasText = false;
      for (const n of el.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) { hasText = true; break; }
      if (!hasText) continue;
      const c = parseRgb(getComputedStyle(el).color);
      if (!c || c[3] < 0.3) continue;
      if ((0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255 >= 0.36) continue;
      el.style.setProperty('--tmg-c', lighter(c));
      el.classList.add('tmg-lt');
      marked.add(el);
    }
  }
  function unfixText() {
    for (const el of marked) { el.classList.remove('tmg-lt'); el.style.removeProperty('--tmg-c'); }
    marked.clear();
  }
  const pending = new Set();
  let fixTimer = 0;
  function queueFix(node) {
    const el = node.nodeType === 1 ? node : node.parentElement;
    if (!el || !el.closest(TEXT_SCOPE)) return;
    pending.add(el);                       // sam dodany element (z potomkami), nie całe okno
    if (!fixTimer) fixTimer = setTimeout(() => { fixTimer = 0; const list = [...pending]; pending.clear(); list.forEach(fixText); }, 120);
  }

  /* ─────────────────────────────────────────────────────────────────────────
   * MIENIENIE LAWY – szczeliny z lawą w malowanych grafikach lekko pulsują światłem.
   * Grafika jest obrazkiem, więc CSS nie rozjaśni samych pęknięć. Skrypt wyznacza piksele lawy
   * (czerwień/pomarańcz wyraźnie silniejsza od zieleni i błękitu) i składa z nich animowany PNG (APNG):
   * fala blasku przesuwa się po szczelinach, reszta grafiki stoi. Gotowe obrazki podmieniają adresy
   * w arkuszu motywu; przy wyłączonych efektach albo prefers-reduced-motion wraca wersja statyczna.
   * ───────────────────────────────────────────────────────────────────────── */
  const LAVA_KEYS = ['winFrame', 'winTitle', 'tipFrame', 'hudBtn', 'awning', 'plate', 'ring', 'slot', 'frameThin', 'button', 'underline', 'medal', 'toggle'];
  const GLOW_FRAMES = 12;      // klatek w pętli
  const GLOW_DELAY = 250;      // ms na klatkę → pętla 3 s
  const GLOW_AMP = 0.3;        // siła mienienia (0,3 = ±30% jasności w szczelinach)

  const CRC_T = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  const crc32 = (u8) => { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC_T[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const pngChunk = (type, data) => {
    const out = new Uint8Array(12 + data.length), dv = new DataView(out.buffer);
    dv.setUint32(0, data.length);
    for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
    out.set(data, 8);
    dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
    return out;
  };
  const readChunks = (u8) => {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), list = [];
    for (let o = 8; o < u8.length;) {
      const len = dv.getUint32(o), type = String.fromCharCode(u8[o + 4], u8[o + 5], u8[o + 6], u8[o + 7]);
      list.push({ type, data: u8.subarray(o + 8, o + 8 + len) });
      o += 12 + len;
    }
    return list;
  };
  const u32 = (...v) => { const b = new Uint8Array(v.length * 4), d = new DataView(b.buffer); v.forEach((x, i) => d.setUint32(i * 4, x)); return b; };
  const joinU8 = (parts) => { const out = new Uint8Array(parts.reduce((a, p) => a + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out; };

  function buildApng(frames, w, h) {
    const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])];
    let seq = 0;
    frames.forEach((ch, i) => {
      if (i === 0) parts.push(pngChunk('IHDR', ch.find((c) => c.type === 'IHDR').data), pngChunk('acTL', u32(frames.length, 0)));
      const fc = new Uint8Array(26), d = new DataView(fc.buffer);
      d.setUint32(0, seq++); d.setUint32(4, w); d.setUint32(8, h); d.setUint32(12, 0); d.setUint32(16, 0);
      d.setUint16(20, GLOW_DELAY); d.setUint16(22, 1000); fc[24] = 0; fc[25] = 0;
      parts.push(pngChunk('fcTL', fc));
      const idat = joinU8(ch.filter((c) => c.type === 'IDAT').map((c) => c.data));
      parts.push(i === 0 ? pngChunk('IDAT', idat) : pngChunk('fdAT', joinU8([u32(seq++), idat])));
    });
    parts.push(pngChunk('IEND', new Uint8Array(0)));
    return new Blob(parts, { type: 'image/png' });
  }

  // Grafika z lawą: opcjonalnie przebarwiona (tint = [r, g, b] – kolor rangi przedmiotu; kamień zostaje)
  // i opcjonalnie animowana (fala blasku po szczelinach). Zwraca blob URL albo null (brak lawy).
  async function lavaImage(url, tint, animated) {
    const bm = await createImageBitmap(await (await fetch(url)).blob());
    const w = bm.width, h = bm.height;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(bm, 0, 0);
    const base = x.getImageData(0, 0, w, h), px = base.data;
    // piksele lawy: indeks, waga (0–1) i faza fali (gładki szum z sinusów, plamy ~60–120 px)
    const idx = [], wt = [], ph = [];
    for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
      const o = (y * w + i) * 4, r = px[o], g = px[o + 1], b = px[o + 2];
      if (!px[o + 3] || r < 90) continue;
      const k = Math.min(1, Math.max(0, (r - Math.max(g, b) * 1.35 - 30) / 60)) * Math.min(1, (r - 90) / 80);
      if (k <= 0.02) continue;
      idx.push(o); wt.push(k);
      ph.push(Math.sin(i * 0.052 + 1.3) + Math.sin(y * 0.071 + i * 0.023) + Math.sin((i - y) * 0.037 + 4.1));
    }
    if (idx.length < 40 && !tint) return null;
    if (tint) {
      // kolor rangi z zachowaną jasnością lawy; najgorętsze miejsca bieleją (żar w innym kolorze).
      // Przebarwiany jest cały czerwony żar – także ciemny dym we wnętrzu, nie tylko jasne pęknięcia.
      for (let o = 0; o < px.length; o += 4) {
        const r = px[o], g = px[o + 1], b = px[o + 2];
        if (!px[o + 3]) continue;
        const k = Math.min(1, Math.max(0, (r - Math.max(g, b) * 1.2 - 8) / 40));
        if (k <= 0) continue;
        const v = Math.max(r, g, b) / 255, hot = Math.max(0, (v - 0.75) / 0.25) * 0.45;
        for (let ch = 0; ch < 3; ch++) {
          const t = Math.min(255, tint[ch] * Math.min(1, v * 1.25));
          px[o + ch] = px[o + ch] * (1 - k) + (t + (255 - t) * hot) * k;
        }
      }
    }
    const encode = async () => { const blob = await new Promise((ok) => c.toBlob(ok, 'image/png')); return blob ? new Uint8Array(await blob.arrayBuffer()) : null; };
    if (!animated) {
      x.putImageData(base, 0, 0);
      const png = await encode();
      return png ? URL.createObjectURL(new Blob([png], { type: 'image/png' })) : null;
    }
    const frames = [];
    for (let f = 0; f < GLOW_FRAMES; f++) {
      const t = (f / GLOW_FRAMES) * Math.PI * 2, out = new ImageData(new Uint8ClampedArray(px), w, h), d = out.data;
      for (let j = 0; j < idx.length; j++) {
        const o = idx[j], sw = Math.sin(t + ph[j] * 1.6) * wt[j] * GLOW_AMP;
        // czerwona lawa w szczycie fali cieplej (więcej żółci); przebarwiona – równo we wszystkich kanałach
        d[o] = px[o] * (1 + sw);
        d[o + 1] = px[o + 1] * (1 + sw * (tint ? 1 : 1.6));
        d[o + 2] = px[o + 2] * (1 + sw * (tint ? 1 : 0.6));
      }
      x.putImageData(out, 0, 0);
      const png = await encode();
      if (!png) return null;
      frames.push(readChunks(png));
      await new Promise((ok) => setTimeout(ok, 12));  // przerwa między klatkami – gra ma czas na swoje klatki
    }
    return URL.createObjectURL(buildApng(frames, w, h));
  }
  // Pamięć podręczna gotowych obrazków (Cache API, klucz = wersja obliczeń + grafika z podpisem pliku + kolor + animacja).
  // Aktualizacja motywu jej NIE kasuje (wcześniej klucz zawierał wersję skryptu i po każdej aktualizacji wszystkie
  // przebarwione grafiki gry i lawa liczyły się od nowa – okna, np. łupów, czekały w kolejce na swoje grafiki).
  // CACHE_REV podbić tylko przy zmianie samego algorytmu przebarwiania lub mienienia.
  const LAVA_CACHE = 'tmg-lava';
  const CACHE_REV = 1;
  const CACHE_ROOT = `https://tmg.cache/r${CACHE_REV}/`;
  const lavaCacheOpen = (() => {
    let p = null;
    return () => p || (p = (async () => {
      if (typeof caches === 'undefined') return null;
      const c = await caches.open(LAVA_CACHE);
      for (const req of await c.keys()) if (!req.url.startsWith(CACHE_ROOT)) c.delete(req);
      return c;
    })().catch(() => null));
  })();
  async function cachedLava(name, tint, animated) {
    const id = `${CACHE_ROOT}${name}-${SIG.get(IMG[name]) || 'v' + VERSION}/${tint ? tint.join('-') : 'base'}/${animated ? 'a' : 's'}`;
    const c = await lavaCacheOpen();
    if (c) {
      const hit = await c.match(id).catch(() => null);
      if (hit) return hit.headers.get('x-tmg-none') ? null : URL.createObjectURL(await hit.blob());
    }
    const url = await lavaImage(IMG[name], tint, animated);
    if (c) {
      try {
        const res = url ? new Response(await (await fetch(url)).blob(), { headers: { 'content-type': 'image/png' } })
                        : new Response('', { headers: { 'x-tmg-none': '1' } });
        await c.put(id, res);
      } catch (e) { /* brak miejsca – trudno, następnym razem policzy się znowu */ }
    }
    return url;
  }
  const shimmer = (name) => cachedLava(name, null, true);

  // Tooltipy: lawa w ramie i pęknięcia-podkreślenia w kolorze rangi przedmiotu; zwykłe przedmioty – szare,
  // wystygłe pęknięcia. Kolory rang są stałe (RARITY), niezależne od ustawień gry; do wyboru jest tylko kolor
  // legendy (okienko „Kolor legendy”, bez wyboru – pomarańcz).
  // Wersje trafiają do zmiennych CSS na <html> (--tmg-tip-<ranga>, --tmg-ul-<ranga>), czytanych w cssTooltips.
  const RARITY = { premium: [214, 170, 70], common: [138, 134, 128], uniupg: [255, 251, 0], her: [56, 184, 235], upgraded: [255, 89, 175], leg: [255, 132, 0], art: [225, 64, 70] };
  const TINTED = { tip: 'tipFrame', ul: 'underline', bg: 'tipBg' };
  const STILL = new Set(['tipBg', 'underline']);   // tło i podkreślenia: tylko przebarwione, bez mienienia (mieni się rama)
  const tintCache = new Map();
  const tintUrl = (key, rgb, animated) => {
    const k = `${key}|${animated ? 1 : 0}|${rgb.join(',')}`;
    if (!tintCache.has(k)) tintCache.set(k, cachedLava(key, rgb, animated).catch(() => null));
    return tintCache.get(k);
  };
  const colorCtx = document.createElement('canvas').getContext('2d');
  const parseColor = (v) => {
    if (!v) return null;
    colorCtx.fillStyle = '#000'; colorCtx.fillStyle = v.trim();
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(colorCtx.fillStyle);
    return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : null;
  };
  const rarityColors = () => {
    const c = { ...RARITY };
    const own = parseColor(get(KEY_LEG, ''));
    if (own) c.leg = own;
    return c;
  };
  // Liczone leniwie: tylko dla rang, których tooltipy właśnie są na ekranie (i dla okna Premium, gdy otwarte).
  // Gotowe wersje trafiają do pamięci podręcznej, więc każda ranga liczy się raz na wersję motywu.
  const RANKS = ['uniupg', 'her', 'upgraded', 'leg', 'art'];
  const rarityOf = (tip) => {
    const h = tip.querySelector('.item-head .highlight');
    if (h) for (const rk of RANKS) if (h.classList.contains('t-' + rk)) return rk;
    return 'common';
  };
  const neededRanks = () => {
    const need = new Set();
    need.add('common');   // szare tooltipy (postacie, NPC, przyciski, zwykłe przedmioty) – gotowe od startu
    if (get(KEY_LEG, '')) need.add('leg');   // własny kolor legendy liczony od razu, nie dopiero przy najechaniu
    for (const t of document.querySelectorAll('.tip-wrapper')) need.add(t.querySelector('.item-head') ? rarityOf(t) : 'common');
    if (document.querySelector('.premium-item')) need.add('premium');
    return need;
  };
  const tintDone = new Map(), tintVars = {};
  let tintBusy = false, tintAgain = false, legSet = '';
  const applyTints = async (animated) => {
    if (tintBusy) { tintAgain = true; return; }
    const need = neededRanks();
    if (!need.size && legSet) return;
    tintBusy = true;
    try {
      const cols = rarityColors();
      let changed = legSet !== cols.leg.join(' ');
      legSet = cols.leg.join(' ');
      for (const rk of need) {
        const state = `${animated ? 1 : 0}|${cols[rk].join(',')}`;
        if (tintDone.get(rk) === state) continue;
        tintDone.set(rk, state);
        const baked = !(rk === 'leg' && get(KEY_LEG, ''));   // ranga z gotowymi plikami (IMG.tip_<ranga> itd.)
        for (const [pre, key] of Object.entries(TINTED)) {
          const anim = animated && !STILL.has(key);
          const v = `--tmg-${pre}-${rk}`;
          if (baked && !anim) { if (v in tintVars) { delete tintVars[v]; changed = true; } continue; }
          const u = await tintUrl(key, cols[rk], anim);
          if (u) { tintVars[v] = u; changed = true; }
        }
      }
      if (changed) {
        let tv = document.getElementById('tmg-tints');
        if (!tv) { tv = document.createElement('style'); tv.id = 'tmg-tints'; (document.head || root).appendChild(tv); }
        tv.textContent = `:root { ${Object.entries(tintVars).map(([k, u]) => `${k}: url("${u}");`).join(' ')} --tmg-rar-leg: ${legSet}; }`;
      }
    } finally {
      tintBusy = false;
      if (tintAgain) { tintAgain = false; setTimeout(() => applyTints(glowOn), 50); }
    }
  };

  let glowMap = null, glowOn = false;
  const reducedMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const buildGlow = () => glowMap || (glowMap = (async () => {
    const m = new Map();
    for (const k of LAVA_KEYS.map((x) => (x === 'plate' ? PLATES[plateName()].key : x))) {
      try { const u = await shimmer(k); if (u) m.set(IMG[k], u); } catch (e) { /* zostaje statyczna */ }
    }
    return m;
  })());

  /* ─────────────────────────────────────────────────────────────────────────
   * STAN, PRZEŁĄCZNIK, WYKRYWANIE NI
   * ───────────────────────────────────────────────────────────────────────── */
  const addStyle = (text) => {
    if (typeof GM_addStyle === 'function') return GM_addStyle(text);
    const s = document.createElement('style');
    s.textContent = text;
    (document.head || root).appendChild(s);
    return s;
  };
  const baseCss = [cssVars, cssBase, cssWindows, cssChat, cssInventory, cssTooltips, cssBattle, cssBars, cssBottomBar, cssAnim, cssToggle].join('\n');
  const style = addStyle(baseCss);
  if (style && 'id' in style) style.id = 'tmg-theme';
  // krój Cinzel (Google Fonts) – tylko dla napisu na kuli HP; bez niego zostaje Georgia
  if (!document.getElementById('tmg-font')) {
    const fl = document.createElement('link');
    fl.id = 'tmg-font'; fl.rel = 'stylesheet';
    fl.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@900&display=swap';
    (document.head || root).appendChild(fl);
  }


  const enabled = () => get(KEY_ON, true);
  const effects = () => get(KEY_FX, true);
  const apply = () => {
    const pn = plateName();
    for (const n of Object.keys(PLATES)) root.classList.toggle('tmg-pl-' + n, n === pn);
    root.classList.toggle(ON, enabled());
    root.classList.toggle(FX, enabled() && effects());
  };
  // mienienie lawy: animowane wersje grafik tylko przy włączonym motywie i efektach, bez reduced-motion
  const glowWanted = () => enabled() && effects() && !(reducedMotion && reducedMotion.matches);
  const glowCss = (m) => { let t = baseCss; for (const [from, to] of m) t = t.split(from).join(to); return t; };
  const syncGlow = async () => {
    if (!style || !root.classList.contains('tmg-ni')) return;
    if (glowWanted()) {
      const m = await buildGlow();
      if (!glowWanted()) return;
      await applyTints(true);
      if (glowOn || !m.size || !glowWanted()) return;
      style.textContent = glowCss(m);
      glowOn = true;
    } else {
      await applyTints(false);
      if (glowOn && !glowWanted()) { style.textContent = baseCss; glowOn = false; }
    }
  };

  let toastTimer = 0;
  const toast = (msg) => {
    const t = document.getElementById('tmg-toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 1600);
  };
  const syncGraphics = () => {
    if (!root.classList.contains('tmg-ni')) return;
    if (enabled()) { reapplySheets(); document.querySelectorAll(TEXT_SCOPE).forEach(fixText); } else { restoreSheets(); unfixText(); }
  };
  const toggle = () => {
    set(KEY_ON, !enabled());
    apply();
    syncGraphics();
    arrangeHud();
    syncGlow();
    toast(enabled() ? 'Tamahagane: włączony' : 'Tamahagane: wyłączony');
  };
  const toggleFx = () => {
    set(KEY_FX, !effects());
    apply();
    syncGlow();
    toast(effects() ? 'Efekty (żar, popiół, mgła): włączone' : 'Efekty (żar, popiół, mgła): wyłączone');
  };

  // Przycisk-tsubę zastąpiło wspólne okno „Dodatki” (przycisk-widżet na pasku gry); zostaje tylko dymek z komunikatami.
  const addToggleButton = () => {
    if (document.getElementById('tmg-toast') || !document.body) return;
    const t = document.createElement('div');
    t.id = 'tmg-toast';
    t.setAttribute('role', 'status');
    document.body.append(t);
  };
  const HUBW = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  (HUBW.MargonemDodatki = HUBW.MargonemDodatki || { queue: [], register(d) { this.queue.push(d); } }).register({
    id: 'tamahagane', group: 'Motywy wyglądu', exclusive: 'theme', order: 53, icon: '⚔',
    name: 'Tamahagane',
    description: 'Hartowana stal: żelazo z żarzącymi się pęknięciami, czarny lakier, płynny żar w kuli HP.',
    isEnabled: () => enabled(),
    setEnabled: (on) => { if (!!on !== enabled()) toggle(); },
    renderSettings(box) {
      const ui = HUBW.MargonemDodatki.ui;
      box.append(
        ui.check('Efekty żaru, popiołu i mgły', () => effects(), (v) => { if (v !== effects()) toggleFx(); }),
        ui.select('Górna ramka', Object.entries(PLATES).map(([value, p]) => ({ value, label: p.label })), () => plateName(), (v) => setPlate(v)),
        ui.color('Kolor legendy', () => hex(rarityColors().leg),
          (v) => { set(KEY_LEG, v); refreshLeg(); toast('Kolor legendy: ' + v); },
          'Domyślny', () => { set(KEY_LEG, ''); refreshLeg(); toast('Kolor legendy: domyślny'); }),
        ui.note('Skróty: Ctrl+Alt+H – motyw, Ctrl+Alt+P – efekty, Ctrl+Alt+L – kolor legendy, Ctrl+Alt+R – górna ramka.'));
    }
  });

  // Wybór koloru legendarnych tooltipów: próbnik koloru + „Domyślny” (wraca do pomarańczu). Ustawienia gry nie zmieniają
  // kolorów rang. Zmiana od razu przelicza legendarne przebarwienia (z pamięci podręcznej, jeśli już były).
  const hex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
  const refreshLeg = () => { tintDone.delete('leg'); for (const pre of Object.keys(TINTED)) delete tintVars[`--tmg-${pre}-leg`]; legSet = ''; applyTints(glowOn); };
  const openLegPicker = () => {
    let p = document.getElementById('tmg-legpick');
    if (!p) {
      p = document.createElement('div');
      p.id = 'tmg-legpick';
      p.setAttribute('role', 'dialog');
      p.setAttribute('aria-label', 'Kolor legendy');
      p.innerHTML = '<div class="tmg-lp-title">Kolor legendy</div>'
        + '<span class="tmg-lp-swatch"></span><input type="color" aria-label="Wybierz kolor legendy">'
        + '<button type="button" data-a="game">Domyślny</button><button type="button" data-a="close">Zamknij</button>'
        + '<div class="tmg-lp-note"></div>';
      const input = p.querySelector('input'), sw = p.querySelector('.tmg-lp-swatch'), note = p.querySelector('.tmg-lp-note');
      p.tmgSync = () => {
        const own = get(KEY_LEG, '');
        const c = rarityColors().leg;
        input.value = hex(c); sw.style.color = hex(c);
        note.textContent = own ? 'Własny kolor legend w tooltipach.' : 'Domyślny pomarańcz legend.';
      };
      input.addEventListener('input', () => { sw.style.color = input.value; });
      input.addEventListener('change', () => { set(KEY_LEG, input.value); p.tmgSync(); refreshLeg(); toast('Kolor legendy: ' + input.value); });
      p.addEventListener('click', (e) => {
        const a = e.target.closest('button') && e.target.closest('button').dataset.a;
        if (a === 'game') { set(KEY_LEG, ''); p.tmgSync(); refreshLeg(); toast('Kolor legendy: domyślny'); }
        if (a === 'close') p.classList.remove('show');
      });
      p.addEventListener('keydown', (e) => { if (e.key === 'Escape') p.classList.remove('show'); });
      document.body.appendChild(p);
    }
    p.tmgSync();
    p.classList.toggle('show');
    if (p.classList.contains('show')) p.querySelector('input').focus();
  };

  // Wybór stylu górnej ramki: przyciski w panelu (jak kolor legendy). Zmiana działa od razu; przy mieniącej się
  // lawie dociągana jest animowana wersja nowej ramki (z pamięci podręcznej, jeśli już była liczona).
  const setPlate = async (n) => {
    if (!PLATES[n]) return;
    set(KEY_PLATE, n);
    apply();
    toast('Górna ramka: ' + PLATES[n].label);
    const pp = document.getElementById('tmg-platepick');
    if (pp) pp.tmgSync();
    if (glowOn && glowMap) {
      const m = await glowMap, k = PLATES[n].key;
      if (!m.has(IMG[k])) { try { const u = await shimmer(k); if (u) m.set(IMG[k], u); } catch (e) { /* statyczna */ } }
      if (glowOn) style.textContent = glowCss(m);
    }
  };
  const openPlatePicker = () => {
    let p = document.getElementById('tmg-platepick');
    if (!p) {
      p = document.createElement('div');
      p.id = 'tmg-platepick';
      p.setAttribute('role', 'dialog');
      p.setAttribute('aria-label', 'Górna ramka');
      p.innerHTML = '<div class="tmg-lp-title">Górna ramka</div>'
        + Object.entries(PLATES).map(([n, v]) => `<button type="button" data-p="${n}">${v.label}</button>`).join('')
        + '<button type="button" data-a="close">Zamknij</button>';
      p.tmgSync = () => p.querySelectorAll('[data-p]').forEach((b) => b.classList.toggle('on', b.dataset.p === plateName()));
      p.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.p) setPlate(b.dataset.p);
        if (b.dataset.a === 'close') p.classList.remove('show');
      });
      p.addEventListener('keydown', (e) => { if (e.key === 'Escape') p.classList.remove('show'); });
      document.body.appendChild(p);
    }
    p.tmgSync();
    p.classList.toggle('show');
    if (p.classList.contains('show')) p.querySelector('button.on, button').focus();
  };

  // Warstwa popiołu i mgły w bocznych kolumnach (CSS: .tmg-amb) – dodawana raz do każdej kolumny.
  const addAmbient = () => {
    for (const col of document.querySelectorAll('.interface-layer > .main-column')) {
      if (col.querySelector(':scope > .tmg-amb')) continue;
      const a = document.createElement('div');
      a.className = 'tmg-amb';
      a.setAttribute('aria-hidden', 'true');
      a.innerHTML = '<i class="tmg-ash-a"></i><i class="tmg-ash-b"></i><i class="tmg-mist-a"></i><i class="tmg-mist-b"></i>';
      col.prepend(a);
    }
  };

  // Górna tabliczka: nazwa świata trafia do rzędu z mapą i koordynatami (.map-data – flex w CSS),
  // żeby stała zaraz za nimi niezależnie od długości nazwy mapy. Wyłączenie motywu odkłada ją na miejsce.
  const arrangeHud = () => {
    const h = document.querySelector('.interface-layer .hud-container');
    if (!h) return;
    const md = h.querySelector('.map-data'), wn = h.querySelector('.world-name');
    if (!md || !wn) return;
    if (enabled()) { if (wn.parentElement !== md) md.appendChild(wn); }
    else if (wn.parentElement === md) md.after(wn);
  };
  let hudTimer = 0;
  const queueHud = () => { clearTimeout(hudTimer); hudTimer = setTimeout(() => { arrangeHud(); addAmbient(); }, 300); };

  // obserwator stylów i nowych elementów (debounce) – startuje dopiero po wykryciu NI
  let sheetTimer = 0;
  let tintTimer = 0;
  const queueTints = () => { clearTimeout(tintTimer); tintTimer = setTimeout(() => { if (root.classList.contains('tmg-ni')) applyTints(glowOn); }, 400); };
  const gfxObs = new MutationObserver((muts) => {
    if (!enabled()) return;
    let sheets = false;
    for (const m of muts) for (const n of m.addedNodes) {
      if (n.nodeName === 'STYLE' || n.nodeName === 'LINK') sheets = true;
      else queueFix(n);
    }
    queueHud();
    queueTints();
    if (sheets) { clearTimeout(sheetTimer); sheetTimer = setTimeout(scanSheets, 80); }
  });

  // Wykrywanie NI po DOM (.game-window-positioner / .interface-layer). Bez tego klasa tmg-ni nie powstaje
  // i żadna reguła motywu nie działa (strona logowania, forum, SI).
  const DETECT_NI = '.game-window-positioner, .interface-layer';
  let started = false;
  const onGameFound = () => {
    if (started) return;
    started = true;
    root.classList.add('tmg-ni');
    addToggleButton();
    arrangeHud();
    addAmbient();
    scanSheets();
    document.querySelectorAll(TEXT_SCOPE).forEach(fixText);
    gfxObs.observe(root, { childList: true, subtree: true });
    const idle = window.requestIdleCallback ? (fn) => requestIdleCallback(fn, { timeout: 8000 }) : (fn) => setTimeout(fn, 1500);
    setTimeout(() => idle(syncGlow), 3000);
    if (reducedMotion && reducedMotion.addEventListener) reducedMotion.addEventListener('change', syncGlow);
    let ticks = 0;
    const iv = setInterval(() => { scanSheets(); if (++ticks >= 40) clearInterval(iv); }, 3000);
  };
  let debounce = 0;
  const check = () => { if (document.body && document.querySelector(DETECT_NI)) { onGameFound(); detectObs.disconnect(); } };
  const detectObs = new MutationObserver(() => { clearTimeout(debounce); debounce = setTimeout(check, 150); });
  detectObs.observe(root, { childList: true, subtree: true });
  setTimeout(() => detectObs.disconnect(), 60000);
  apply();     // najpierw klasy motywu – inaczej pierwsze przeszukanie arkuszy gry (w onGameFound) nic nie robiło
  check();

  if (typeof GM_registerMenuCommand === 'function') {
    GM_registerMenuCommand('Tamahagane: włącz / wyłącz (Ctrl+Alt+H)', toggle);
    GM_registerMenuCommand('Tamahagane: efekty żaru, popiołu i mgły (Ctrl+Alt+P)', toggleFx);
    GM_registerMenuCommand('Tamahagane: kolor legendy (Ctrl+Alt+L)', () => openLegPicker());
    GM_registerMenuCommand('Tamahagane: górna ramka (Ctrl+Alt+R)', () => openPlatePicker());
  }
  window.addEventListener('keydown', (e) => {
    if (!e.ctrlKey || !e.altKey || e.shiftKey || e.metaKey) return;
    if (e.code === 'KeyH') { e.preventDefault(); toggle(); }
    else if (e.code === 'KeyP') { e.preventDefault(); toggleFx(); }
    else if (e.code === 'KeyL') { e.preventDefault(); openLegPicker(); }
    else if (e.code === 'KeyR') { e.preventDefault(); openPlatePicker(); }
  }, true);

  console.info(`[Tamahagane] v${VERSION} ${enabled() ? 'włączony' : 'wyłączony'}`);
})();
