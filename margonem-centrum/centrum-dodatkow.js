/*
 * Centrum dodatków Margonem – wspólne UI dla dodatków z repozytorium Harkryn/Dodatki.
 *
 * Dołączane do każdego dodatku przez @require, np.:
 *   // @require https://raw.githubusercontent.com/Harkryn/Dodatki/main/margonem-centrum/centrum-dodatkow.js?v=4
 * Niezależnie od liczby dodatków centrum powstaje tylko raz (pierwszy wczytany dodatek je tworzy, kolejne się rejestrują).
 * Stan centrum leży na prawdziwym oknie strony (unsafeWindow), więc dodatki z uprawnieniami GM_* (piaskownica
 * Tampermonkeya, np. motywy) i bez nich (@grant none) trafiają do tego samego okna „Dodatki”.
 * Nowsza wersja centrum przejmuje starszą (np. z pamięci podręcznej Tampermonkeya innego dodatku).
 *
 * Przycisk „Dodatki” jest prawdziwym widżetem gry (Engine.widgetManager.addKeyToDefaultWidgetSet – ścieżka gry
 * dla dodatków): można go przeciągnąć w dowolne miejsce na paskach widżetów jak każdy inny przycisk, a gra
 * zapamiętuje jego pozycję tak samo jak pozostałych przycisków.
 *
 * Rejestracja dodatku (działa w dowolnej kolejności ładowania):
 *   (window.MargonemDodatki = window.MargonemDodatki || { queue: [], register(d) { this.queue.push(d); } }).register({
 *     id, name, icon, description,
 *     isEnabled: () => bool, setEnabled: (bool) => void,
 *     renderSettings: (container) => void,   // ustawienia rysowane w panelu centrum (opcjonalnie)
 *     openSettings: () => void,              // albo: własne okno ustawień dodatku (opcjonalnie)
 *     order: number,                         // kolejność na liście (opcjonalnie)
 *     group: 'Motywy wyglądu',               // sekcja w oknie (domyślnie „Dodatki”); decyduje też o zakładce
 *     inline: true,                          // bez karty: treść renderSettings(box, { tab }) na dole każdej zakładki
 *     exclusive: 'theme',                    // w obrębie tej samej wartości może być włączony tylko jeden dodatek
 *     expanded: true                         // ustawienia rozwinięte przy pierwszym pokazaniu (opcjonalnie)
 *   });
 * Kontrolki do renderSettings: MargonemDodatki.ui.check / select / color / button / note (wyglądają jak reszta okna).
 */
(function () {
  'use strict';

  // prawdziwe okno strony – wspólne dla wszystkich dodatków, także tych z piaskownicy Tampermonkeya
  const W = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
  const HUB_VERSION = 4;
  const KEY = 'mg-dodatki';                     // nazwa widżetu w grze
  const prev = W.MargonemDodatki;
  if (prev && prev.hubVersion >= HUB_VERSION) return;          // centrum (ta albo nowsza wersja) już działa
  // przejęcie: kolejka z rejestracji przed startem centrum albo lista dodatków starszej wersji
  let queued = [];
  if (prev && Array.isArray(prev.queue)) queued = prev.queue.slice();
  else if (prev && typeof prev.list === 'function') { try { queued = prev.list(); } catch (e) { queued = []; } }
  if (prev && typeof prev.dispose === 'function') { try { prev.dispose(); } catch (e) { /* ignore */ } }
  ['mgd-panel', 'mgd-style', 'mgd-fallback'].forEach((id) => { const n = document.getElementById(id); if (n) n.remove(); });
  const timers = [];

  const ICON = "data:image/svg+xml," + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 30 30'>" +
    "<path d='M15 2.5 18.2 11.8 27.5 15 18.2 18.2 15 27.5 11.8 18.2 2.5 15 11.8 11.8Z' fill='#ffe3a0' stroke='#4a2c0a' stroke-width='1.3' stroke-linejoin='round'/>" +
    "<path d='M23 4.5 24 7 26.5 8 24 9 23 11.5 22 9 19.5 8 22 7Z' fill='#fff6d8'/>" +
    "<circle cx='15' cy='15' r='2.6' fill='#fffaf0'/></svg>");

  const CSS = `
.widget-button .icon.${KEY}{background:url("${ICON}") center/26px 26px no-repeat!important}
#mgd-fallback{position:fixed;left:10px;bottom:120px;z-index:2147482990;width:40px;height:40px;border:1px solid #c9a35a;border-radius:6px;
  background:linear-gradient(180deg,#5b3e86,#2a1c42) center/26px 26px;cursor:pointer;box-shadow:0 2px 8px #000a}
#mgd-fallback::after{content:"";position:absolute;inset:0;background:url("${ICON}") center/26px 26px no-repeat}
#mgd-panel{position:fixed;z-index:2147482995;width:330px;max-height:calc(100vh - 24px);overflow:auto;display:none;
  font:12px/1.4 Arial,Helvetica,sans-serif;color:#e8dfcf;background:linear-gradient(180deg,#1d1812f6,#110e0bf8);
  border:1px solid #7a5f36;border-radius:4px;box-shadow:0 0 0 1px #000,0 8px 28px #000c,inset 0 1px #ffffff10;
  scrollbar-width:thin;scrollbar-color:#6a5432 #15110d;user-select:none}
#mgd-panel.mgd-open{display:block}
#mgd-panel *{box-sizing:border-box}
#mgd-panel .mgd-head{display:flex;align-items:center;gap:8px;padding:7px 9px;border-bottom:1px solid #4a3a22;cursor:move;
  background:linear-gradient(180deg,#2c2217,#1a140e)}
#mgd-panel .mgd-head i{width:20px;height:20px;background:url("${ICON}") center/20px 20px no-repeat;flex:none}
#mgd-panel .mgd-title{flex:1;font-weight:bold;letter-spacing:.05em;color:#f0d9a6;text-shadow:0 1px 0 #000}
#mgd-panel .mgd-x{width:20px;height:20px;padding:0;border:1px solid #5a4528;border-radius:3px;background:#1b140d;color:#d8c4a0;cursor:pointer;font:bold 13px/17px Arial}
#mgd-panel .mgd-x:hover{border-color:#c9a35a;color:#fff}
#mgd-panel .mgd-tabs{display:flex;gap:3px;padding:6px 6px 0;border-bottom:1px solid #4a3a22}
#mgd-panel .mgd-tab{flex:1;height:25px;padding:0 6px;border:1px solid #4a3a22;border-bottom:0;border-radius:3px 3px 0 0;background:#17110b;color:#a8977c;cursor:pointer;font:bold 11.5px Arial}
#mgd-panel .mgd-tab:hover{color:#f0d9a6}
#mgd-panel .mgd-tab[aria-selected=true]{background:#33271a;border-color:#8a6a38;color:#f7e3b4;box-shadow:inset 0 2px #c9a35a}
#mgd-panel .mgd-list{padding:6px}
#mgd-panel .mgd-item{border:1px solid #3a2e1e;border-radius:3px;background:#ffffff06;margin-bottom:6px}
#mgd-panel .mgd-row{display:flex;align-items:center;gap:8px;padding:7px 8px}
#mgd-panel .mgd-ico{width:26px;height:26px;flex:none;display:grid;place-items:center;border:1px solid #5a4528;border-radius:3px;
  background:radial-gradient(circle at 40% 30%,#3a2c1c,#140f0a);font-size:15px;color:#ffe3a0}
#mgd-panel .mgd-txt{flex:1;min-width:0}
#mgd-panel .mgd-name{font-weight:bold;color:#f2e6cc}
#mgd-panel .mgd-desc{font-size:10.5px;color:#a8977c;margin-top:1px}
#mgd-panel .mgd-sw{position:relative;width:34px;height:18px;flex:none;border:1px solid #5a4528;border-radius:10px;background:#2a2118;cursor:pointer;padding:0}
#mgd-panel .mgd-sw::after{content:"";position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:#8a7a62;transition:left .15s,background .15s}
#mgd-panel .mgd-sw[aria-checked=true]{background:#3b5a22;border-color:#7aa850}
#mgd-panel .mgd-sw[aria-checked=true]::after{left:18px;background:#d8ff9a}
#mgd-panel .mgd-gear{flex:none;height:20px;padding:0 7px;border:1px solid #5a4528;border-radius:3px;background:#1b140d;color:#d8c4a0;cursor:pointer;font:11px Arial}
#mgd-panel .mgd-gear:hover,#mgd-panel .mgd-gear[aria-expanded=true]{border-color:#c9a35a;color:#fff}
#mgd-panel .mgd-set{display:none;padding:6px 9px 9px;border-top:1px solid #3a2e1e}
#mgd-panel .mgd-item.mgd-expanded .mgd-set{display:block}
#mgd-panel .mgd-off .mgd-name,#mgd-panel .mgd-off .mgd-ico{opacity:.55}
#mgd-panel .mgd-inline{padding:0 3px 3px}
#mgd-panel .mgd-empty{padding:12px;color:#a8977c;text-align:center}
#mgd-panel .mgd-sec{margin:6px 2px 5px;padding-bottom:3px;border-bottom:1px solid #4a3a22;color:#d8b26a;font-size:10.5px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase}
#mgd-panel .mgd-sec span{float:right;color:#8a7b64;font-weight:normal;letter-spacing:0;text-transform:none}
#mgd-panel input[type=color]{width:34px;height:22px;padding:1px;border:1px solid #5a4528;border-radius:3px;background:#0f0c09}
#mgd-panel .mgd-btns{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
#mgd-panel .mgd-foot{padding:6px 9px 8px;border-top:1px solid #3a2e1e;font-size:10.5px;color:#8a7b64}
/* Kontrolki dla ustawień rysowanych przez dodatki */
#mgd-panel .mgd-field{display:flex;align-items:center;gap:7px;margin:5px 0}
#mgd-panel .mgd-field>span:first-child{width:86px;flex:none;color:#c8b896}
#mgd-panel select,#mgd-panel input[type=text]{flex:1;min-width:0;background:#0f0c09;color:#eee;border:1px solid #5a4528;border-radius:3px;padding:2px;font:12px Arial}
#mgd-panel input[type=range]{flex:1;min-width:0;accent-color:#d8a54a}
#mgd-panel input[type=checkbox]{accent-color:#d8a54a;margin:0}
#mgd-panel .mgd-check{display:flex;align-items:center;gap:7px;margin:5px 0;cursor:pointer;color:#ddd0b8}
#mgd-panel .mgd-val{width:34px;text-align:right;color:#c8b896}
#mgd-panel .mgd-note{font-size:10.5px;color:#8a7b64;margin-top:4px}
#mgd-panel .mgd-btn{height:22px;padding:0 9px;border:1px solid #5a4528;border-radius:3px;background:#241b12;color:#e8d8b8;cursor:pointer;font:11px Arial}
#mgd-panel .mgd-btn:hover{border-color:#c9a35a;color:#fff}`;

  const addons = [];
  let panel = null, list = null, widgetReady = false, fallbackBtn = null, disposed = false;
  const expanded = new Set(), seenExpanded = new Set();

  /* ---------- Zakładki ---------- */
  const TABS = ['Dodatki', 'Motywy', 'Forum'];
  /** Zakładka dla grupy dodatku (nieznane grupy trafiają do „Dodatki”). */
  const tabOf = (group) => (/^motyw/i.test(group || '') ? 'Motywy' : /^forum/i.test(group || '') ? 'Forum' : 'Dodatki');
  let tab = TABS[0], tabsEl = null;
  try { const t = localStorage.getItem('mgd-tab'); if (TABS.includes(t)) tab = t; } catch (e) { /* ignore */ }
  function setTab(t) {
    tab = t;
    try { localStorage.setItem('mgd-tab', t); } catch (e) { /* ignore */ }
    render();
    const r = panel.getBoundingClientRect();
    place(r.left, r.top);                        // wyższa zakładka nie może wyjść poza ekran
  }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function safe(fn, where, fallback) {
    try { return fn(); } catch (e) { console.warn('[Dodatki]', where, e); return fallback; }
  }

  /* ---------- Panel ---------- */
  function buildPanel() {
    if (panel || !document.body) return;
    const st = el('style'); st.id = 'mgd-style'; st.textContent = CSS; document.head.appendChild(st);
    panel = el('div'); panel.id = 'mgd-panel';
    const head = el('div', 'mgd-head');
    head.appendChild(el('i'));
    head.appendChild(el('span', 'mgd-title', 'Dodatki'));
    const x = el('button', 'mgd-x', '×'); x.type = 'button'; x.title = 'Zamknij (Esc)';
    x.addEventListener('click', () => hub.close());
    head.appendChild(x);
    tabsEl = el('div', 'mgd-tabs'); tabsEl.setAttribute('role', 'tablist');
    TABS.forEach((t) => {
      const b = el('button', 'mgd-tab', t); b.type = 'button'; b.dataset.tab = t; b.setAttribute('role', 'tab');
      b.addEventListener('click', () => setTab(t));
      tabsEl.appendChild(b);
    });
    list = el('div', 'mgd-list');
    const foot = el('div', 'mgd-foot', 'Przypinanie: prawy przycisk myszy na przycisku „Dodatki” → Edit, potem przeciągnij go w dowolne miejsce na paskach widżetów – tak jak inne przyciski gry.');
    panel.append(head, tabsEl, list, foot);
    // zdarzenia z panelu nie trafiają do gry (klawisze, kółko myszy = zoom mapy, kliknięcia)
    ['keydown', 'keyup', 'keypress', 'mousedown', 'mouseup', 'click', 'dblclick', 'wheel', 'contextmenu', 'touchstart', 'pointerdown']
      .forEach((t) => panel.addEventListener(t, (e) => e.stopPropagation()));
    // przeciąganie za nagłówek
    let drag = null;
    head.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('button')) return;
      const r = panel.getBoundingClientRect();
      drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      try { head.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      e.preventDefault();
    });
    head.addEventListener('pointermove', (e) => { if (drag) place(e.clientX - drag.dx, e.clientY - drag.dy); });
    const end = () => { drag = null; };
    head.addEventListener('pointerup', end); head.addEventListener('pointercancel', end);
    document.body.appendChild(panel);
    W.addEventListener('keydown', (e) => { if (e.key === 'Escape' && hub.isOpen()) hub.close(); }, true);
    W.addEventListener('resize', () => { if (hub.isOpen()) positionNearAnchor(); });
  }

  function place(x, y) {
    const w = panel.offsetWidth || 330, h = panel.offsetHeight || 200;
    panel.style.left = Math.max(4, Math.min(W.innerWidth - w - 4, x)) + 'px';
    panel.style.top = Math.max(4, Math.min(W.innerHeight - h - 4, y)) + 'px';
  }

  function anchorEl() {
    return document.querySelector(`.widget-button.widget-${KEY}`) || fallbackBtn;
  }

  /** Pozycja przycisku centrum (dodatki mogą otwierać swoje okna obok). */
  function anchorRect() {
    const a = anchorEl();
    return a ? a.getBoundingClientRect() : null;
  }

  function positionNearAnchor() {
    const r = anchorRect(), w = panel.offsetWidth || 330, h = panel.offsetHeight || 200;
    if (!r) { place((W.innerWidth - w) / 2, 80); return; }
    const below = r.top < W.innerHeight / 2;                        // przycisk w górnej części ekranu → panel pod nim
    const x = r.left + r.width / 2 - w / 2;
    const y = below ? r.bottom + 6 : r.top - h - 6;
    place(x, y);
  }

  function render() {
    if (!list) return;
    list.textContent = '';
    for (const b of tabsEl.children) b.setAttribute('aria-selected', String(b.dataset.tab === tab));
    if (safe(isRemoved, 'isRemoved', false)) {                 // przycisk usunięty z paska – możliwość przywrócenia
      const box = el('div', 'mgd-item');
      const row = el('div', 'mgd-row');
      row.appendChild(el('div', 'mgd-txt', 'Przycisk „Dodatki” jest usunięty z paska widżetów.'));
      const b = el('button', 'mgd-btn', 'Przywróć na pasek'); b.type = 'button';
      b.addEventListener('click', () => { safe(restoreWidget, 'restore'); hub.close(); });
      row.appendChild(b); box.appendChild(row); list.appendChild(box);
    }
    const cards = addons.filter((a) => !a.inline && tabOf(a.group) === tab), inline = addons.filter((a) => a.inline);
    if (!cards.length && !inline.length) { list.appendChild(el('div', 'mgd-empty', 'Brak dodatków w tej zakładce.')); return; }
    const groups = [];                                         // sekcje w kolejności: Dodatki, potem pozostałe (np. Motywy wyglądu)
    for (const a of cards) { const g = a.group || 'Dodatki'; if (!groups.includes(g)) groups.push(g); }
    groups.sort((x, y) => (x === 'Dodatki' ? -1 : y === 'Dodatki' ? 1 : 0));
    for (const g of groups) {
      const members = cards.filter((a) => (a.group || 'Dodatki') === g);
      if (groups.length > 1 || members.some((a) => a.exclusive)) {
        const sec = el('div', 'mgd-sec', g);
        if (members.some((a) => a.exclusive)) sec.appendChild(el('span', null, 'aktywny jeden naraz'));
        list.appendChild(sec);
      }
      members.forEach(renderItem);
    }
    for (const a of inline) {
      list.appendChild(el('div', 'mgd-sec', a.name || a.id));
      const box = el('div', 'mgd-inline');
      safe(() => a.renderSettings(box, { tab }), a.id + '.renderSettings');
      list.appendChild(box);
    }
  }

  function renderItem(a) {
    {
      const item = el('div', 'mgd-item');
      const on = !!safe(() => a.isEnabled ? a.isEnabled() : true, a.id + '.isEnabled', true);
      if (!on) item.classList.add('mgd-off');
      const row = el('div', 'mgd-row');
      row.appendChild(el('div', 'mgd-ico', a.icon || '✦'));
      const txt = el('div', 'mgd-txt');
      txt.appendChild(el('div', 'mgd-name', a.name || a.id));
      if (a.description) txt.appendChild(el('div', 'mgd-desc', a.description));
      row.appendChild(txt);
      if (a.renderSettings || a.openSettings) {
        const g = el('button', 'mgd-gear', a.renderSettings ? 'Ustawienia ▾' : 'Ustawienia');
        g.type = 'button';
        g.setAttribute('aria-expanded', String(expanded.has(a.id)));
        g.addEventListener('click', () => {
          if (a.renderSettings) { if (expanded.has(a.id)) expanded.delete(a.id); else expanded.add(a.id); render(); }
          else { hub.close(); safe(() => a.openSettings(), a.id + '.openSettings'); }
        });
        row.appendChild(g);
      }
      if (a.setEnabled) {
        const sw = el('button', 'mgd-sw'); sw.type = 'button';
        sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', String(on));
        sw.title = on ? 'Wyłącz dodatek' : 'Włącz dodatek';
        sw.addEventListener('click', () => {
          if (!on && a.exclusive) {                            // włączenie motywu wyłącza pozostałe z tej grupy
            for (const b of addons) {
              if (b !== a && b.exclusive === a.exclusive && b.setEnabled && safe(() => b.isEnabled(), b.id + '.isEnabled', false)) {
                safe(() => b.setEnabled(false), b.id + '.setEnabled');
              }
            }
          }
          safe(() => a.setEnabled(!on), a.id + '.setEnabled');
          render();
        });
        row.appendChild(sw);
      }
      item.appendChild(row);
      if (a.renderSettings && expanded.has(a.id)) {
        item.classList.add('mgd-expanded');
        const set = el('div', 'mgd-set');
        safe(() => a.renderSettings(set), a.id + '.renderSettings');
        item.appendChild(set);
      }
      list.appendChild(item);
    }
  }

  /* ---------- Przycisk-widżet w grze ---------- */
  const WMgr = () => { const E = W.Engine; return E && E.widgetManager; };
  const widgetEl = () => document.querySelector(`.widget-button.widget-${KEY}`);

  /** Zapisane przez grę pozycje przycisków (ustawienia pasków gracza). */
  function savedPositions() {
    const E = W.Engine, WM = WMgr();
    try { return E.serverStorage.get(WM.getPathToHotWidgetVersion()) || null; } catch (e) { return null; }
  }
  /** Gracz usunął przycisk z paska („Delete” w menu przycisku) – gra zapisuje wtedy false (albo 0). */
  function isRemoved() { const s = savedPositions(); return !!s && Object.prototype.hasOwnProperty.call(s, KEY) && !s[KEY]; }

  function installWidget() {
    const WM = WMgr();
    if (!WM || typeof WM.addKeyToDefaultWidgetSet !== 'function' || typeof WM.getDefaultWidgetSet !== 'function') return false;
    if (!document.querySelector('.main-buttons-container .widget-button')) return false;   // paski jeszcze nie gotowe
    const set = WM.getDefaultWidgetSet();
    if (!set[KEY]) {
      const free = (typeof WM.getFirstEmptyWidgetSlot === 'function' && WM.getFirstEmptyWidgetSlot()) || { slot: 6, container: 'top-left' };
      WM.addKeyToDefaultWidgetSet(KEY, free.slot, free.container, 'Dodatki', 'violet', () => hub.toggle());
      set[KEY].default = true;                     // bez zapisanej pozycji gra stawia go w pierwszym wolnym miejscu
    }
    set[KEY].clb = () => hub.toggle();             // po przejęciu starszej wersji kliknięcie trafia do tej
    if (isRemoved()) return true;                  // usunięty przez gracza – nie odtwarzamy na siłę
    if (!widgetEl()) WM.rebuildWidgetButtons();
    return !!widgetEl();
  }

  /** Przywraca przycisk na pasek tym samym zapisem, którego używa gra przy przesuwaniu przycisków. */
  function restoreWidget() {
    const WM = WMgr();
    if (!WM || typeof WM.saveNewPosWidgetsToServerStorage !== 'function') return;
    const pos = Object.assign({}, savedPositions() || {});
    const free = (typeof WM.getFirstEmptyWidgetSlot === 'function' && WM.getFirstEmptyWidgetSlot()) || { slot: 6, container: 'top-left' };
    pos[KEY] = [free.slot, free.container];
    WM.saveNewPosWidgetsToServerStorage(pos, true);
  }

  /** Stan przycisku: widżet na pasku albo (gdy usunięty / brak pasków) mały przycisk zapasowy. */
  function syncButtons() {
    if (widgetEl()) { if (fallbackBtn) { fallbackBtn.remove(); fallbackBtn = null; } return; }
    if (isRemoved()) installFallback();
    else if (WMgr()) installWidget();
  }

  function installFallback() {
    if (fallbackBtn || !document.body) return;
    fallbackBtn = el('button'); fallbackBtn.id = 'mgd-fallback'; fallbackBtn.type = 'button'; fallbackBtn.title = 'Dodatki';
    fallbackBtn.addEventListener('click', (e) => { e.stopPropagation(); hub.toggle(); });
    document.body.appendChild(fallbackBtn);
  }

  function boot() {
    const t0 = Date.now();
    const iv = setInterval(() => {
      if (disposed) { clearInterval(iv); return; }
      safe(() => {
        buildPanel();
        if (!widgetReady) widgetReady = installWidget();
        if (widgetReady) {
          clearInterval(iv);
          syncButtons();
          // gra przebudowuje paski (zmiana rozdzielczości, reset, Edit/Delete) – rejestr ma nasz widżet, więc wraca sam;
          // co 2 s pilnujemy tylko stanu: widżet albo przycisk zapasowy
          timers.push(setInterval(() => safe(syncButtons, 'widget-watch'), 2000));
        } else if (Date.now() - t0 > 20000 && W.Engine) {
          installFallback();                         // brak pasków widżetów – pływający przycisk awaryjny (dalej próbujemy widżet)
          if (Date.now() - t0 > 180000) clearInterval(iv);
        } else if (Date.now() - t0 > 180000) {
          clearInterval(iv);                         // to nie jest strona świata gry
        }
      }, 'boot');
    }, 500);
  }

  /* ---------- API ---------- */
  const hub = {
    hubVersion: HUB_VERSION,
    register(def) {
      if (!def || !def.id) return;
      if (def.expanded && !seenExpanded.has(def.id)) { seenExpanded.add(def.id); expanded.add(def.id); }
      const i = addons.findIndex((a) => a.id === def.id);
      if (i >= 0) addons[i] = def; else addons.push(def);
      addons.sort((a, b) => (a.order || 0) - (b.order || 0));
      render();
    },
    unregister(id) {
      const i = addons.findIndex((a) => a.id === id);
      if (i >= 0) { addons.splice(i, 1); render(); }
    },
    /** Odśwież listę/ustawienia (np. po zmianie stanu dodatku skrótem klawiszowym). */
    refresh() { if (hub.isOpen()) render(); },
    open() { buildPanel(); if (!panel) return; render(); panel.classList.add('mgd-open'); positionNearAnchor(); },
    close() { if (panel) panel.classList.remove('mgd-open'); },
    toggle() { if (hub.isOpen()) hub.close(); else hub.open(); },
    isOpen() { return !!(panel && panel.classList.contains('mgd-open')); },
    anchorRect,
    tabOf,
    list: () => addons.slice(),
    /** Wyłączenie tej wersji centrum (używane, gdy przejmuje ją nowsza). */
    dispose() {
      disposed = true;
      timers.forEach(clearInterval);
      ['mgd-panel', 'mgd-style', 'mgd-fallback'].forEach((id) => { const n = document.getElementById(id); if (n) n.remove(); });
      panel = null; list = null; tabsEl = null; fallbackBtn = null;
    },
    /** Kontrolki do renderSettings – wyglądają jak reszta okna „Dodatki”. Każda zwraca element do dodania. */
    ui: {
      check(label, get, setv) {
        const c = el('label', 'mgd-check'), cb = el('input'); cb.type = 'checkbox';
        cb.checked = !!safe(get, 'ui.check', false);
        cb.addEventListener('change', () => safe(() => setv(cb.checked), 'ui.check'));
        c.append(cb, document.createTextNode(label));
        return c;
      },
      select(label, options, get, setv) {
        const f = el('label', 'mgd-field'); f.appendChild(el('span', null, label));
        const s = el('select');
        options.forEach((o) => { const op = el('option', null, o.label); op.value = o.value; s.appendChild(op); });
        s.value = safe(get, 'ui.select', '');
        s.addEventListener('change', () => safe(() => setv(s.value), 'ui.select'));
        f.appendChild(s);
        return f;
      },
      color(label, get, setv, resetLabel, reset) {
        const f = el('label', 'mgd-field'); f.appendChild(el('span', null, label));
        const inp = el('input'); inp.type = 'color'; inp.value = safe(get, 'ui.color', '#ffffff');
        inp.addEventListener('change', () => safe(() => setv(inp.value), 'ui.color'));
        f.appendChild(inp);
        if (reset) {
          const b = el('button', 'mgd-btn', resetLabel || 'Domyślny'); b.type = 'button';
          b.addEventListener('click', (e) => { e.preventDefault(); safe(reset, 'ui.color.reset'); inp.value = safe(get, 'ui.color', inp.value); });
          f.appendChild(b);
        }
        return f;
      },
      button(label, fn) {
        const b = el('button', 'mgd-btn', label); b.type = 'button';
        b.addEventListener('click', () => safe(fn, 'ui.button'));
        return b;
      },
      note(text) { return el('div', 'mgd-note', text); }
    }
  };
  W.MargonemDodatki = hub;
  queued.forEach((d) => hub.register(d));
  boot();
})();
